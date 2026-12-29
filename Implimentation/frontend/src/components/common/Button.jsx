import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 border-brand-600 shadow-sm',
  secondary: 'bg-surface text-ink border-border hover:bg-subtle',
  subtle: 'bg-brand-50 text-brand-700 border-brand-100 hover:bg-brand-100',
  danger: 'bg-red-600 text-white border-red-600 hover:bg-red-700',
  ghost: 'bg-transparent text-ink-muted border-transparent hover:bg-subtle hover:text-ink',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2.5 text-sm rounded-lg gap-2',
  lg: 'px-5 py-3 text-sm rounded-lg gap-2',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium border transition-colors duration-150 focus-ring disabled:opacity-60 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}
