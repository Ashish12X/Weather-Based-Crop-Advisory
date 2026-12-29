import { useCallback, useEffect, useState } from 'react';
import { Search, Eye, Users } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { extractErrorMessage } from '../../services/api.js';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Input } from '../../components/common/Input.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { SeverityBadge } from '../../components/common/Badge.jsx';
import { formatDateTime, formatLocationLabel } from '../../utils/formatters.js';

export function AdminFarmersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadUsers = useCallback(async (query = '') => {
    setLoading(true);
    setError('');
    try {
      const list = await adminService.getUsers({ search: query || undefined });
      setUsers(list);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load registered farmers.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers('');
  }, [loadUsers]);

  const handleOpenDetail = async (id) => {
    setDetailLoading(true);
    try {
      const res = await adminService.getUserById(id);
      setSelectedDetail(res);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not load farmer details.'));
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink">Registered Farmers</h1>
          <p className="text-sm text-ink-muted mt-0.5">
            Inspect farmer profiles, saved locations, preferred crops, and advisory logs.
          </p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadUsers(search.trim());
          }}
          className="flex gap-2 w-full sm:w-80"
        >
          <Input
            name="searchFarmer"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button type="submit" variant="secondary">
            <Search className="w-4 h-4" />
          </Button>
        </form>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <Card padding="p-0">
        {loading ? (
          <Spinner label="Loading farmers..." />
        ) : users.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Users}
              title="No farmers found"
              description="No farmer accounts match the current filter."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-ink-muted uppercase tracking-wider bg-subtle/60 border-b border-border">
                <tr>
                  <th className="px-5 py-3.5">Farmer</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">Preferred Crop</th>
                  <th className="px-5 py-3.5">Advisories</th>
                  <th className="px-5 py-3.5">Registered</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-subtle/40">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-ink">{u.name}</p>
                      <p className="text-ink-soft">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted">{formatLocationLabel(u.location)}</td>
                    <td className="px-5 py-3.5 text-ink">
                      {u.preferredCropName ? `${u.preferredCropName} (${u.preferredCropStage || '—'})` : '—'}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-ink tabular-nums">
                      {u.advisoryCount}
                    </td>
                    <td className="px-5 py-3.5 text-ink-soft whitespace-nowrap">
                      {formatDateTime(u.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleOpenDetail(u.id)}>
                        <Eye className="w-3.5 h-3.5" />
                        Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={Boolean(selectedDetail) || detailLoading}
        onClose={() => setSelectedDetail(null)}
        title={selectedDetail?.user?.name || 'Farmer Details'}
        subtitle={selectedDetail?.user?.email}
        maxWidth="max-w-2xl"
      >
        {detailLoading ? (
          <Spinner size="sm" label="Loading farmer details..." />
        ) : (
          selectedDetail && (
            <div className="space-y-4 text-sm">
              <div className="grid sm:grid-cols-2 gap-3 bg-subtle/60 border border-border rounded-lg p-3.5 text-xs">
                <div>
                  <span className="text-ink-soft">Location</span>
                  <p className="font-medium text-ink mt-0.5">
                    {formatLocationLabel(selectedDetail.user.location)}
                  </p>
                </div>
                <div>
                  <span className="text-ink-soft">Preferred Crop</span>
                  <p className="font-medium text-ink mt-0.5">
                    {selectedDetail.user.preferredCropName
                      ? `${selectedDetail.user.preferredCropName} · ${selectedDetail.user.preferredCropStage || '—'}`
                      : 'Not selected'}
                  </p>
                </div>
                <div>
                  <span className="text-ink-soft">Member Since</span>
                  <p className="font-medium text-ink mt-0.5">
                    {formatDateTime(selectedDetail.user.createdAt)}
                  </p>
                </div>
                <div>
                  <span className="text-ink-soft">Recent Advisories Loaded</span>
                  <p className="font-medium text-ink mt-0.5">{selectedDetail.advisories.length}</p>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
                  Recent Advisories
                </h4>
                {selectedDetail.advisories.length === 0 ? (
                  <p className="text-xs text-ink-muted">No advisories generated yet.</p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {selectedDetail.advisories.map((adv) => (
                      <div
                        key={adv._id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-ink">
                            {adv.cropName} · {adv.cropStage}
                          </p>
                          <p className="text-ink-muted mt-0.5">
                            {adv.location?.name} · Rules:{' '}
                            {adv.triggeredRules?.map((r) => r.ruleId).join(', ') || 'None'}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <SeverityBadge severity={adv.overallSeverity} />
                          <p className="text-[11px] text-ink-soft mt-1">
                            {formatDateTime(adv.generatedAt)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </Modal>
    </div>
  );
}
