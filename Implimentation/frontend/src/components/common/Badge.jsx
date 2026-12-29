import { getSeverityStyle } from '../../utils/formatters.js';

export function Badge({ children, tone = 'neutral', className = '' }) {
  const tones = {
    neutral: 'bg-subtle text-ink-muted border-border',
    brand: 'bg-brand-50 text-brand-700 border-brand-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    red: 'bg-red-50 text-red-700 border-red-200',
    sky: 'bg-sky-50 text-sky-700 border-sky-200',
    earth: 'bg-earth-50 text-earth-600 border-earth-200',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${tones[tone] || tones.neutral} ${className}`}
    >
      {children}
    </span>
  );
}

export function SeverityBadge({ severity = 'Low', className = '' }) {
  const style = getSeverityStyle(severity);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${style.badge} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {severity}
    </span>
  );
}
