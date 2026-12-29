import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { extractErrorMessage } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Input, Select, Textarea } from '../../components/common/Input.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';

const DEFAULT_STAGES = 'Sowing, Germination, Vegetative, Flowering, Maturity, Harvesting';

const EMPTY_FORM = {
  name: '',
  category: 'Cereal',
  season: 'All Season',
  description: '',
  growthStagesText: DEFAULT_STAGES,
  tempMin: 15,
  tempMax: 32,
  humidityMin: 40,
  humidityMax: 75,
  windMax: 20,
  rainfallNote: '',
  isActive: true,
};

export function AdminCropsPage() {
  const toast = useToast();
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadCrops = async () => {
    setLoading(true);
    try {
      const list = await adminService.getCrops();
      setCrops(list);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load crops.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCrops();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (crop) => {
    setEditingId(crop._id);
    setForm({
      name: crop.name,
      category: crop.category,
      season: crop.season || '',
      description: crop.description,
      growthStagesText: (crop.growthStages || []).join(', '),
      tempMin: crop.suitableWeatherInformation?.tempMin ?? 15,
      tempMax: crop.suitableWeatherInformation?.tempMax ?? 32,
      humidityMin: crop.suitableWeatherInformation?.humidityMin ?? 40,
      humidityMax: crop.suitableWeatherInformation?.humidityMax ?? 75,
      windMax: crop.suitableWeatherInformation?.windMax ?? 20,
      rainfallNote: crop.suitableWeatherInformation?.rainfallNote || '',
      isActive: Boolean(crop.isActive),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const growthStages = form.growthStagesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      category: form.category,
      season: form.season.trim(),
      description: form.description.trim(),
      growthStages,
      suitableWeatherInformation: {
        tempMin: Number(form.tempMin),
        tempMax: Number(form.tempMax),
        humidityMin: Number(form.humidityMin),
        humidityMax: Number(form.humidityMax),
        windMax: Number(form.windMax),
        rainfallNote: form.rainfallNote.trim(),
      },
      isActive: form.isActive,
    };

    setSaving(true);
    try {
      if (editingId) {
        await adminService.updateCrop(editingId, payload);
        toast.success(`Updated crop: ${payload.name}`);
      } else {
        await adminService.createCrop(payload);
        toast.success(`Added crop: ${payload.name}`);
      }
      setModalOpen(false);
      await loadCrops();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save crop.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (crop) => {
    const confirmed = window.confirm(
      `Remove "${crop.name}"? If historical advisories reference this crop, it will be safely deactivated instead of deleted.`
    );
    if (!confirmed) return;

    try {
      const res = await adminService.deleteCrop(crop._id);
      toast.success(res.message);
      await loadCrops();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete crop.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink">Crop Catalog</h1>
          <p className="text-sm text-ink-muted mt-0.5">
            Add, edit, or safely remove supported crops and their growth stages.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" />
          Add Crop
        </Button>
      </div>

      <Card padding="p-0">
        {loading ? (
          <Spinner label="Loading crops..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-ink-muted uppercase tracking-wider bg-subtle/60 border-b border-border">
                <tr>
                  <th className="px-5 py-3.5">Crop</th>
                  <th className="px-5 py-3.5">Season</th>
                  <th className="px-5 py-3.5">Stages</th>
                  <th className="px-5 py-3.5">Suitable Temp</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {crops.map((crop) => (
                  <tr key={crop._id} className="hover:bg-subtle/40">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-ink">{crop.name}</p>
                      <p className="text-ink-soft">{crop.category}</p>
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted">{crop.season || '—'}</td>
                    <td className="px-5 py-3.5 text-ink-muted max-w-xs truncate">
                      {(crop.growthStages || []).join(', ')}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-ink">
                      {crop.suitableWeatherInformation?.tempMin}°–
                      {crop.suitableWeatherInformation?.tempMax}°C
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={crop.isActive ? 'brand' : 'neutral'}>
                        {crop.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(crop)}>
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => handleDelete(crop)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Crop Information' : 'Add New Crop'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <Input
              label="Crop Name"
              name="name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Select
              label="Category"
              name="category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option value="Cereal">Cereal</option>
              <option value="Cash Crop">Cash Crop</option>
              <option value="Vegetable">Vegetable</option>
              <option value="Oilseed">Oilseed</option>
              <option value="Pulse">Pulse</option>
              <option value="Fruit">Fruit</option>
              <option value="Other">Other</option>
            </Select>
          </div>

          <Input
            label="Typical Season"
            name="season"
            placeholder="e.g. Rabi (Winter)"
            value={form.season}
            onChange={(e) => setForm({ ...form, season: e.target.value })}
          />

          <Textarea
            label="Description"
            name="description"
            required
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <Input
            label="Growth Stages (comma-separated)"
            name="growthStagesText"
            required
            value={form.growthStagesText}
            onChange={(e) => setForm({ ...form, growthStagesText: e.target.value })}
          />

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <Input
              label="Temp Min"
              name="tempMin"
              type="number"
              value={form.tempMin}
              onChange={(e) => setForm({ ...form, tempMin: e.target.value })}
            />
            <Input
              label="Temp Max"
              name="tempMax"
              type="number"
              value={form.tempMax}
              onChange={(e) => setForm({ ...form, tempMax: e.target.value })}
            />
            <Input
              label="RH Min"
              name="humidityMin"
              type="number"
              value={form.humidityMin}
              onChange={(e) => setForm({ ...form, humidityMin: e.target.value })}
            />
            <Input
              label="RH Max"
              name="humidityMax"
              type="number"
              value={form.humidityMax}
              onChange={(e) => setForm({ ...form, humidityMax: e.target.value })}
            />
            <Input
              label="Wind Max"
              name="windMax"
              type="number"
              value={form.windMax}
              onChange={(e) => setForm({ ...form, windMax: e.target.value })}
            />
          </div>

          <Input
            label="Rainfall Note"
            name="rainfallNote"
            value={form.rainfallNote}
            onChange={(e) => setForm({ ...form, rainfallNote: e.target.value })}
          />

          <label className="inline-flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="rounded border-border text-brand-600 focus:ring-brand-500"
            />
            Active in farmer crop selector
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingId ? 'Save Changes' : 'Create Crop'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
