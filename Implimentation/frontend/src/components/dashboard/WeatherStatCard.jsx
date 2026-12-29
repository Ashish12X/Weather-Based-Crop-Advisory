export function WeatherStatCard({ icon: Icon, label, value, unit = '', hint, tone = 'brand' }) {
  const iconStyles = {
    brand: 'bg-brand-50 text-brand-700',
    sky: 'bg-sky-50 text-sky-700',
    amber: 'bg-amber-50 text-amber-700',
    earth: 'bg-earth-50 text-earth-600',
  };

  return (
    <div className="card-surface p-4 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-ink-muted">{label}</span>
        {Icon && (
          <span
            className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconStyles[tone] || iconStyles.brand}`}
          >
            <Icon className="w-4 h-4" />
          </span>
        )}
      </div>
      <div>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-display font-bold text-ink tabular-nums">
            {value ?? '—'}
          </span>
          {unit && value !== null && value !== undefined && (
            <span className="text-sm font-medium text-ink-muted">{unit}</span>
          )}
        </div>
        {hint && <p className="text-xs text-ink-soft mt-1">{hint}</p>}
      </div>
    </div>
  );
}
