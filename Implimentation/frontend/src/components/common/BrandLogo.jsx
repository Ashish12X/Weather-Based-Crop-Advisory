import { Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';

export function BrandLogo({ to = '/', size = 'md', subtitle = false }) {
  const iconWrap = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';
  const icon = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
  const text = size === 'sm' ? 'text-sm' : 'text-base';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group shrink-0">
      <span
        className={`${iconWrap} rounded-lg bg-brand-600 text-white flex items-center justify-center shadow-sm group-hover:bg-brand-700 transition-colors`}
      >
        <Sprout className={icon} />
      </span>
      <span className="flex flex-col leading-none">
        <span className={`${text} font-display font-bold text-ink tracking-tight`}>
          AgroWeather
        </span>
        {subtitle && (
          <span className="text-[11px] font-medium text-ink-soft mt-0.5">
            Crop Advisory System
          </span>
        )}
      </span>
    </Link>
  );
}
