import { Loader2 } from 'lucide-react';

export function Spinner({ label = 'Loading...', size = 'md', fullPage = false }) {
  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-8 h-8' : 'w-6 h-6';
  const content = (
    <div className="flex flex-col items-center justify-center gap-2.5 text-ink-muted py-8">
      <Loader2 className={`${iconSize} animate-spin text-brand-600`} />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );

  if (fullPage) {
    return <div className="min-h-screen flex items-center justify-center bg-canvas">{content}</div>;
  }
  return content;
}
