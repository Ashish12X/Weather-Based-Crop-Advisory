import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, ShieldAlert } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { extractErrorMessage } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Input, Select, Textarea } from '../../components/common/Input.jsx';
import { Badge, SeverityBadge } from '../../components/common/Badge.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { FIELD_LABELS, OPERATOR_LABELS } from '../../utils/formatters.js';

const EMPTY_RULE = {
  ruleId: '',
  title: '',
  description: '',
  conditionType: 'threshold',
  field: 'temperature',
  operator: 'gte',
  thresholdValue: 30,
  thresholdUnit: '°C',
  secondaryField: '',
  secondaryOperator: 'gte',
  secondaryValue: '',
  secondaryUnit: '%',
  combinator: 'AND',
  recommendation: '',
  severity: 'Moderate',
  applicableCropsText: '',
  applicableStagesText: '',
  isActive: true,
};

export function AdminRulesPage() {
  const toast = useToast();
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [form, setForm] = useState(EMPTY_RULE);
  const [saving, setSaving] = useState(false);

  const loadRules = async () => {
    setLoading(true);
    try {
      const list = await adminService.getRules();
      setRules(list);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load advisory rules.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRules();
  }, []);

  const openCreate = () => {
    setEditingRule(null);
    setForm(EMPTY_RULE);
    setModalOpen(true);
  };

  const openEdit = (rule) => {
    setEditingRule(rule);
    setForm({
      ruleId: rule.ruleId,
      title: rule.title,
      description: rule.description,
      conditionType: rule.condition?.type || 'threshold',
      field: rule.condition?.field || 'temperature',
      operator: rule.condition?.operator || 'gte',
      thresholdValue: rule.threshold?.value ?? '',
      thresholdUnit: rule.threshold?.unit || '',
      secondaryField: rule.condition?.secondaryField || '',
      secondaryOperator: rule.condition?.secondaryOperator || 'gte',
      secondaryValue: rule.threshold?.secondaryValue ?? '',
      secondaryUnit: rule.threshold?.secondaryUnit || '',
      combinator: rule.condition?.combinator || 'AND',
      recommendation: rule.recommendation,
      severity: rule.severity,
      applicableCropsText: (rule.applicableCrops || []).join(', '),
      applicableStagesText: (rule.applicableStages || []).join(', '),
      isActive: Boolean(rule.isActive),
    });
    setModalOpen(true);
  };

  const toggleActive = async (rule) => {
    try {
      await adminService.updateRule(rule._id, { isActive: !rule.isActive });
      toast.success(
        `${rule.ruleId} ${!rule.isActive ? 'activated' : 'deactivated'}.`
      );
      await loadRules();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update rule status.'));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isDataUnavailable = form.conditionType === 'data_unavailable';

    const payload = {
      ruleId: form.ruleId.trim().toUpperCase(),
      title: form.title.trim(),
      description: form.description.trim(),
      condition: isDataUnavailable
        ? { type: 'data_unavailable', field: '', operator: '' }
        : {
            type: 'threshold',
            field: form.field,
            operator: form.operator,
            secondaryField: form.secondaryField || '',
            secondaryOperator: form.secondaryField ? form.secondaryOperator : '',
            combinator: form.combinator,
          },
      threshold: isDataUnavailable
        ? { value: null, unit: '' }
        : {
            value: form.thresholdValue === '' ? null : Number(form.thresholdValue),
            unit: form.thresholdUnit,
            secondaryValue:
              form.secondaryField && form.secondaryValue !== ''
                ? Number(form.secondaryValue)
                : null,
            secondaryUnit: form.secondaryField ? form.secondaryUnit : '',
          },
      recommendation: form.recommendation.trim(),
      severity: form.severity,
      applicableCrops: form.applicableCropsText
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
      applicableStages: form.applicableStagesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      isActive: form.isActive,
    };

    setSaving(true);
    try {
      if (editingRule) {
        await adminService.updateRule(editingRule._id, payload);
        toast.success(`Updated rule ${payload.ruleId}.`);
      } else {
        await adminService.createRule(payload);
        toast.success(`Created rule ${payload.ruleId}.`);
      }
      setModalOpen(false);
      await loadRules();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save advisory rule.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (rule) => {
    if (!window.confirm(`Delete custom rule ${rule.ruleId}?`)) return;
    try {
      const res = await adminService.deleteRule(rule._id);
      toast.success(res.message);
      await loadRules();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not delete rule.'));
    }
  };

  const formatRuleCondition = (rule) => {
    if (rule.condition?.type === 'data_unavailable') {
      return 'Weather data missing or invalid';
    }
    const primary = `${FIELD_LABELS[rule.condition?.field] || rule.condition?.field} ${
      OPERATOR_LABELS[rule.condition?.operator] || rule.condition?.operator
    } ${rule.threshold?.value ?? '—'} ${rule.threshold?.unit || ''}`;

    if (rule.condition?.secondaryField) {
      return `${primary} ${rule.condition.combinator || 'AND'} ${
        FIELD_LABELS[rule.condition.secondaryField] || rule.condition.secondaryField
      } ${OPERATOR_LABELS[rule.condition.secondaryOperator] || '≥'} ${
        rule.threshold?.secondaryValue ?? '—'
      } ${rule.threshold?.secondaryUnit || ''}`;
    }
    return primary;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink">Advisory Rules</h1>
          <p className="text-sm text-ink-muted mt-0.5">
            Configure weather thresholds, recommendations, severities, and rule activation status.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" />
          Add Rule
        </Button>
      </div>

      {loading ? (
        <Spinner label="Loading advisory rules..." />
      ) : (
        <div className="grid gap-4">
          {rules.map((rule) => (
            <Card key={rule._id} className={!rule.isActive ? 'opacity-75 bg-subtle/40' : ''}>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded bg-subtle border border-border px-2 py-0.5 text-xs font-bold text-ink tabular-nums">
                      <ShieldAlert className="w-3.5 h-3.5 text-brand-600" />
                      {rule.ruleId}
                    </span>
                    <h3 className="text-base font-semibold text-ink">{rule.title}</h3>
                    <SeverityBadge severity={rule.severity} />
                    <Badge tone={rule.isActive ? 'brand' : 'neutral'}>
                      {rule.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    {rule.isSystemRule && <Badge tone="earth">Core Rule</Badge>}
                  </div>
                  <p className="text-xs text-ink-muted">{rule.description}</p>
                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs pt-1">
                    <span>
                      <strong className="text-ink">Condition:</strong>{' '}
                      <span className="text-ink-muted">{formatRuleCondition(rule)}</span>
                    </span>
                    <span>
                      <strong className="text-ink">Scope:</strong>{' '}
                      <span className="text-ink-muted">
                        {rule.applicableCrops?.length ? rule.applicableCrops.join(', ') : 'All crops'}
                        {rule.applicableStages?.length ? ` (${rule.applicableStages.join(', ')})` : ''}
                      </span>
                    </span>
                  </div>
                  <p className="text-xs text-ink bg-subtle/70 border border-border rounded-lg px-3 py-2 mt-1">
                    <strong>Advisory:</strong> {rule.recommendation}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant={rule.isActive ? 'secondary' : 'subtle'}
                    size="sm"
                    onClick={() => toggleActive(rule)}
                  >
                    {rule.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => openEdit(rule)}>
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </Button>
                  {!rule.isSystemRule && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:bg-red-50"
                      onClick={() => handleDelete(rule)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingRule ? `Edit Rule ${editingRule.ruleId}` : 'Add Advisory Rule'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <Input
              label="Rule ID"
              name="ruleId"
              placeholder="R06"
              required
              disabled={Boolean(editingRule)}
              value={form.ruleId}
              onChange={(e) => setForm({ ...form, ruleId: e.target.value.toUpperCase() })}
            />
            <div className="sm:col-span-2">
              <Input
                label="Title"
                name="title"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
          </div>

          <Textarea
            label="Description"
            name="description"
            required
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          {form.conditionType !== 'data_unavailable' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <Select
                  label="Weather Field"
                  name="field"
                  value={form.field}
                  onChange={(e) => setForm({ ...form, field: e.target.value })}
                >
                  <option value="temperature">Temperature</option>
                  <option value="humidity">Humidity</option>
                  <option value="windSpeed">Wind Speed</option>
                  <option value="rainProbability">Rain Prob.</option>
                  <option value="precipitation">Precipitation</option>
                  <option value="feelsLike">Feels-like</option>
                </Select>
                <Select
                  label="Operator"
                  name="operator"
                  value={form.operator}
                  onChange={(e) => setForm({ ...form, operator: e.target.value })}
                >
                  <option value="gte">≥ (gte)</option>
                  <option value="gt">&gt; (gt)</option>
                  <option value="lte">≤ (lte)</option>
                  <option value="lt">&lt; (lt)</option>
                  <option value="eq">= (eq)</option>
                </Select>
                <Input
                  label="Threshold"
                  name="thresholdValue"
                  type="number"
                  step="any"
                  value={form.thresholdValue}
                  onChange={(e) => setForm({ ...form, thresholdValue: e.target.value })}
                />
                <Input
                  label="Unit"
                  name="thresholdUnit"
                  value={form.thresholdUnit}
                  onChange={(e) => setForm({ ...form, thresholdUnit: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <Select
                  label="2nd Field (opt.)"
                  name="secondaryField"
                  value={form.secondaryField}
                  onChange={(e) => setForm({ ...form, secondaryField: e.target.value })}
                >
                  <option value="">None</option>
                  <option value="temperature">Temperature</option>
                  <option value="humidity">Humidity</option>
                  <option value="windSpeed">Wind Speed</option>
                  <option value="rainProbability">Rain Prob.</option>
                  <option value="precipitation">Precipitation</option>
                </Select>
                <Select
                  label="Operator"
                  name="secondaryOperator"
                  value={form.secondaryOperator}
                  disabled={!form.secondaryField}
                  onChange={(e) => setForm({ ...form, secondaryOperator: e.target.value })}
                >
                  <option value="gte">≥</option>
                  <option value="gt">&gt;</option>
                  <option value="lte">≤</option>
                  <option value="lt">&lt;</option>
                </Select>
                <Input
                  label="2nd Threshold"
                  name="secondaryValue"
                  type="number"
                  step="any"
                  disabled={!form.secondaryField}
                  value={form.secondaryValue}
                  onChange={(e) => setForm({ ...form, secondaryValue: e.target.value })}
                />
                <Input
                  label="2nd Unit"
                  name="secondaryUnit"
                  disabled={!form.secondaryField}
                  value={form.secondaryUnit}
                  onChange={(e) => setForm({ ...form, secondaryUnit: e.target.value })}
                />
              </div>
            </>
          )}

          <Textarea
            label="Recommended Action"
            name="recommendation"
            required
            rows={2}
            value={form.recommendation}
            onChange={(e) => setForm({ ...form, recommendation: e.target.value })}
          />

          <div className="grid sm:grid-cols-3 gap-3">
            <Select
              label="Severity"
              name="severity"
              value={form.severity}
              onChange={(e) => setForm({ ...form, severity: e.target.value })}
            >
              <option value="Low">Low</option>
              <option value="Moderate">Moderate</option>
              <option value="High">High</option>
            </Select>
            <Input
              label="Crops (blank = all)"
              name="applicableCropsText"
              placeholder="Wheat, Rice"
              value={form.applicableCropsText}
              onChange={(e) => setForm({ ...form, applicableCropsText: e.target.value })}
            />
            <Input
              label="Stages (blank = all)"
              name="applicableStagesText"
              placeholder="Flowering"
              value={form.applicableStagesText}
              onChange={(e) => setForm({ ...form, applicableStagesText: e.target.value })}
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="rounded border-border text-brand-600 focus:ring-brand-500"
            />
            Rule is active and evaluated by the advisory engine
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingRule ? 'Save Changes' : 'Create Rule'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
