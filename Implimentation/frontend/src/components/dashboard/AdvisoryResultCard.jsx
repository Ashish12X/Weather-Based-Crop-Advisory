import { AlertTriangle, CheckCircle2, CloudOff, Clock, MapPin, Sprout } from 'lucide-react';
import { Badge, SeverityBadge } from '../common/Badge.jsx';
import { DisclaimerBanner } from '../common/DisclaimerBanner.jsx';
import { formatDateTime, formatLocationLabel, getSeverityStyle } from '../../utils/formatters.js';

export function AdvisoryResultCard({ advisory, compact = false }) {
  if (!advisory) return null;

  const isUnavailable = advisory.weatherAvailable === false;
  const triggered = Array.isArray(advisory.triggeredRules) ? advisory.triggeredRules : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <Badge tone="brand">
            <Sprout className="w-3.5 h-3.5" />
            {advisory.cropName} · {advisory.cropStage}
          </Badge>
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-ink-soft" />
            {formatLocationLabel(advisory.location)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-ink-soft" />
            {formatDateTime(advisory.generatedAt)}
          </span>
        </div>
        <SeverityBadge severity={advisory.overallSeverity} />
      </div>

      <p className="text-sm text-ink leading-relaxed font-medium">{advisory.summary}</p>

      {isUnavailable && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <CloudOff className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
          <div>
            <p className="font-semibold">Weather Data Unavailable (R05)</p>
            <p className="text-xs mt-0.5 text-red-700 leading-relaxed">
              Live weather conditions could not be retrieved or validated. No weather-based farming recommendations were produced.
            </p>
          </div>
        </div>
      )}

      {!isUnavailable && triggered.length === 0 && (
        <div className="flex items-start gap-3 rounded-lg border border-brand-200 bg-brand-50/70 px-4 py-3.5">
          <CheckCircle2 className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-brand-900">Conditions look steady</p>
            <p className="text-xs text-brand-800 mt-0.5 leading-relaxed">
              No active weather advisory rules were triggered for {advisory.cropName} during the {advisory.cropStage} stage. Continue regular monitoring.
            </p>
          </div>
        </div>
      )}

      {triggered.length > 0 && (
        <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
          {triggered.map((item, idx) => {
            const style = getSeverityStyle(item.severity);
            return (
              <div
                key={`${item.ruleId}-${idx}`}
                className={`rounded-xl border p-4 ${style.soft}`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex items-center rounded bg-surface border border-border px-2 py-0.5 text-[11px] font-bold text-ink tabular-nums">
                      {item.ruleId}
                    </span>
                    <h4 className="text-sm font-semibold text-ink truncate">{item.title}</h4>
                  </div>
                  <SeverityBadge severity={item.severity} />
                </div>

                <div className="space-y-2 text-xs leading-relaxed">
                  <div>
                    <span className="font-semibold text-ink-muted uppercase tracking-wide text-[10px]">
                      Condition Detected
                    </span>
                    <p className="text-ink mt-0.5">{item.conditionDetected}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-ink-muted uppercase tracking-wide text-[10px]">
                      Recommended Action
                    </span>
                    <p className="text-ink font-medium mt-0.5 flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-ink-muted" />
                      <span>{item.recommendedAction}</span>
                    </p>
                  </div>
                  <div>
                    <span className="font-semibold text-ink-muted uppercase tracking-wide text-[10px]">
                      Reason
                    </span>
                    <p className="text-ink-muted mt-0.5">{item.reason}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <DisclaimerBanner text={advisory.disclaimer} />
    </div>
  );
}
