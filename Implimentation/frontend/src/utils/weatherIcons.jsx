import {
  Sun,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudLightning,
  Snowflake,
  HelpCircle,
} from 'lucide-react';

export function WeatherIcon({ category = 'unknown', className = 'w-6 h-6' }) {
  switch (category) {
    case 'clear':
      return <Sun className={`${className} text-amber-500`} />;
    case 'partly-cloudy':
      return <CloudSun className={`${className} text-amber-500`} />;
    case 'cloudy':
      return <Cloud className={`${className} text-slate-500`} />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-400`} />;
    case 'drizzle':
      return <CloudDrizzle className={`${className} text-sky-500`} />;
    case 'rain':
    case 'heavy-rain':
      return <CloudRain className={`${className} text-sky-600`} />;
    case 'storm':
      return <CloudLightning className={`${className} text-indigo-600`} />;
    case 'snow':
      return <Snowflake className={`${className} text-sky-400`} />;
    default:
      return <HelpCircle className={`${className} text-ink-soft`} />;
  }
}
