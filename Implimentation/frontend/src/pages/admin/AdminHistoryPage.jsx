import { useCallback, useEffect, useState } from 'react';
import { History, Eye } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { extractErrorMessage } from '../../services/api.js';
import { Card } from '../../components/common/Card.jsx';
import { Select } from '../../components/common/Input.jsx';
import { Button } from '../../components/common/Button.jsx';
import { SeverityBadge } from '../../components/common/Badge.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { AdvisoryResultCard } from '../../components/dashboard/AdvisoryResultCard.jsx';
import { formatDateTime } from '../../utils/formatters.js';

export function AdminHistoryPage() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [severity, setSeverity] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  const load = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError('');
      try {
        const res = await adminService.getHistory({
          page,
          limit: 15,
          severity: severity || undefined,
        });
        setItems(res.items || []);
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
      } catch (err) {
        setError(extractErrorMessage(err, 'Failed to load advisory history.'));
      } finally {
        setLoading(false);
      }
    },
    [severity]
  );

  useEffect(() => {
    load(1);
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink">All Advisory History</h1>
          <p className="text-sm text-ink-muted mt-0.5">
            Audit generated crop advisories across all registered farmers.
          </p>
        </div>
        <div className="w-full sm:w-48">
          <Select
            label="Severity"
            name="adminSeverityFilter"
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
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
          <Spinner label="Loading system advisory logs..." />
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={History}
              title="No advisory history recorded"
              description="Generated advisories from farmer accounts will appear here."
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-ink-muted uppercase tracking-wider bg-subtle/60 border-b border-border">
                  <tr>
                    <th className="px-5 py-3.5">Farmer</th>
                    <th className="px-5 py-3.5">Crop &amp; Stage</th>
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5">Triggered Rules</th>
                    <th className="px-5 py-3.5">Severity</th>
                    <th className="px-5 py-3.5">Date</th>
                    <th className="px-5 py-3.5 text-right">View</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-xs">
                  {items.map((item) => (
                    <tr key={item._id} className="hover:bg-subtle/40">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-ink">{item.userId?.name || 'Farmer'}</p>
                        <p className="text-ink-soft">{item.userId?.email || '—'}</p>
                      </td>
                      <td className="px-5 py-3.5 text-ink">
                        {item.cropName} <span className="text-ink-soft">· {item.cropStage}</span>
                      </td>
                      <td className="px-5 py-3.5 text-ink-muted">{item.location?.name}</td>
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
                        <Button variant="ghost" size="sm" onClick={() => setSelected(item)}>
                          <Eye className="w-3.5 h-3.5" />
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
                  Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={pagination.page <= 1}
                    onClick={() => load(pagination.page - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => load(pagination.page + 1)}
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
        title="Advisory Audit Record"
        maxWidth="max-w-3xl"
      >
        {selected && <AdvisoryResultCard advisory={selected} />}
      </Modal>
    </div>
  );
}
