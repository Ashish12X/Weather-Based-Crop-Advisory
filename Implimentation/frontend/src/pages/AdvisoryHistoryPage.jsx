import { useCallback, useEffect, useState } from 'react';
import { History, Eye } from 'lucide-react';
import { advisoryService } from '../services/advisoryService.js';
import { extractErrorMessage } from '../services/api.js';
import { Card } from '../components/common/Card.jsx';
import { Select } from '../components/common/Input.jsx';
import { Button } from '../components/common/Button.jsx';
import { SeverityBadge } from '../components/common/Badge.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { Spinner } from '../components/common/Spinner.jsx';
import { Modal } from '../components/common/Modal.jsx';
import { AdvisoryResultCard } from '../components/dashboard/AdvisoryResultCard.jsx';
import { formatDateTime } from '../utils/formatters.js';

export function AdvisoryHistoryPage() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [severityFilter, setSeverityFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  const loadHistory = useCallback(async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await advisoryService.getHistory({
        page,
        limit: 12,
        severity: severityFilter || undefined,
      });
      setItems(res.items || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load advisory history.'));
    } finally {
      setLoading(false);
    }
  }, [severityFilter]);

  useEffect(() => {
    loadHistory(1);
  }, [loadHistory]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink">Advisory History</h1>
          <p className="text-sm text-ink-muted mt-0.5">
            Review previous weather snapshots, triggered rules, and crop recommendations.
          </p>
        </div>
        <div className="w-full sm:w-48">
          <Select
            label="Filter by Severity"
            name="severityFilter"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
          >
            <option value="">All Severities</option>
            <option value="High">High</option>
            <option value="Moderate">Moderate</option>
            <option value="Low">Low</option>
          </Select>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <Card padding="p-0">
        {loading ? (
          <Spinner label="Loading advisory records..." />
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={History}
              title="No advisory records found"
              description="Generate a crop advisory to start building your farm decision log."
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-ink-muted uppercase tracking-wider bg-subtle/60 border-b border-border">
                  <tr>
                    <th className="px-5 py-3.5">Crop &amp; Stage</th>
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5">Weather</th>
                    <th className="px-5 py-3.5">Rules</th>
                    <th className="px-5 py-3.5">Severity</th>
                    <th className="px-5 py-3.5">Generated At</th>
                    <th className="px-5 py-3.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-xs">
                  {items.map((item) => (
                    <tr key={item._id} className="hover:bg-subtle/40 transition-colors">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-ink">{item.cropName}</p>
                        <p className="text-ink-soft">{item.cropStage}</p>
                      </td>
                      <td className="px-5 py-3.5 text-ink-muted">{item.location?.name}</td>
                      <td className="px-5 py-3.5 tabular-nums text-ink-muted">
                        {item.weatherAvailable && item.weatherSnapshot ? (
                          <span>
                            {item.weatherSnapshot.temperature?.toFixed(1)}°C ·{' '}
                            {item.weatherSnapshot.humidity}% RH
                          </span>
                        ) : (
                          <span className="text-red-600 font-medium">Unavailable</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-ink">
                        {item.triggeredRules?.length
                          ? item.triggeredRules.map((r) => r.ruleId).join(', ')
                          : 'None'}
                      </td>
                      <td className="px-5 py-3.5">
                        <SeverityBadge severity={item.overallSeverity} />
                      </td>
                      <td className="px-5 py-3.5 text-ink-soft whitespace-nowrap">
                        {formatDateTime(item.generatedAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelected(item)}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination.totalPages > 1 && (
              <div className="px-5 py-3 border-t border-border flex items-center justify-between text-xs text-ink-muted">
                <span>
                  Page {pagination.page} of {pagination.totalPages} ({pagination.total} records)
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={pagination.page <= 1}
                    onClick={() => loadHistory(pagination.page - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => loadHistory(pagination.page + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Advisory Record Details"
        subtitle={selected ? `${selected.cropName} · ${selected.cropStage}` : ''}
        maxWidth="max-w-3xl"
      >
        {selected && <AdvisoryResultCard advisory={selected} />}
      </Modal>
    </div>
  );
}
