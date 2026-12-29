export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-6 rounded-xl border border-dashed border-border bg-subtle/40">
      {Icon && (
        <div className="w-11 h-11 rounded-full bg-surface border border-border flex items-center justify-center text-brand-600 mb-3">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <h4 className="text-sm font-semibold text-ink">{title}</h4>
      {description && <p className="text-xs text-ink-muted mt-1 max-w-sm leading-relaxed">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
