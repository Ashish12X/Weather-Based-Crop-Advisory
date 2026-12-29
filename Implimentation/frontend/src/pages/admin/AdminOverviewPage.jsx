import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Sprout, ShieldAlert, CheckCircle2, History } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { extractErrorMessage } from '../../services/api.js';
import { Card, CardHeader } from '../../components/common/Card.jsx';
import { SeverityBadge } from '../../components/common/Badge.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { formatDateTime } from '../../utils/formatters.js';

export function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminService
      .getDashboard()
      .then(setData)
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load admin overview.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading admin console..." />;
  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const stats = data?.stats || {};
  const cards = [
    { label: 'Registered Farmers', value: stats.totalFarmers ?? 0, icon: Users, tone: 'brand', to: '/admin/farmers' },
    { label: 'Total Crops', value: stats.totalCrops ?? 0, hint: `${stats.activeCrops ?? 0} active`, icon: Sprout, tone: 'earth', to: '/admin/crops' },
    { label: 'Advisory Rules', value: stats.totalRules ?? 0, icon: ShieldAlert, tone: 'amber', to: '/admin/rules' },
    { label: 'Active Rules', value: stats.activeRules ?? 0, icon: CheckCircle2, tone: 'brand', to: '/admin/rules' },
    { label: 'Total Advisories', value: stats.totalAdvisories ?? 0, icon: History, tone: 'sky', to: '/admin/history' },
  ];

  const toneMap = {
    brand: 'bg-brand-50 text-brand-700',
    earth: 'bg-earth-50 text-earth-600',
    amber: 'bg-amber-50 text-amber-700',
    sky: 'bg-sky-50 text-sky-700',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-ink">Admin Overview</h1>
        <p className="text-sm text-ink-muted mt-0.5">
          System summary across registered farmers, managed crops, and advisory rules.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.label} to={item.to} className="card-surface p-4 hover:border-brand-300 transition-colors">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-medium text-ink-muted">{item.label}</span>
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${toneMap[item.tone]}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <p className="text-2xl font-display font-bold text-ink tabular-nums">{item.value}</p>
              {item.hint && <p className="text-[11px] text-ink-soft mt-0.5">{item.hint}</p>}
            </Link>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader
            title="Recent Farmer Registrations"
            action={
              <Link to="/admin/farmers" className="text-xs font-semibold text-brand-700 hover:underline">
                View All →
              </Link>
            }
          />
          {data?.recentUsers?.length ? (
            <div className="divide-y divide-border text-xs">
              {data.recentUsers.map((u) => (
                <div key={u.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink truncate">{u.name}</p>
                    <p className="text-ink-muted truncate">{u.email}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-ink">{u.location}</p>
                    <p className="text-[11px] text-ink-soft">{formatDateTime(u.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-ink-muted">No registered farmers yet.</p>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Recent Advisory Activity"
            action={
              <Link to="/admin/history" className="text-xs font-semibold text-brand-700 hover:underline">
                View All →
              </Link>
            }
          />
          {data?.recentAdvisories?.length ? (
            <div className="divide-y divide-border text-xs">
              {data.recentAdvisories.map((adv) => (
                <div key={adv._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink truncate">
                      {adv.cropName} · {adv.cropStage}
                    </p>
                    <p className="text-ink-muted truncate">
                      {adv.userId?.name || 'Farmer'} · {adv.location?.name}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <SeverityBadge severity={adv.overallSeverity} />
                    <span className="text-[11px] text-ink-soft">
                      {formatDateTime(adv.generatedAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-ink-muted">No advisories generated yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
