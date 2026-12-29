export const formatDateTime = (iso) => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatShortDate = (iso) => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
};

export const formatHour = (iso) => {
  if (!iso) return '';
  const timePart = String(iso).split('T')[1];
  if (!timePart) return iso;
  return timePart.slice(0, 5);
};

export const formatLocationLabel = (location) => {
  if (!location) return 'Not selected';
  return [location.name, location.admin1, location.country].filter(Boolean).join(', ');
};

export const getSeverityStyle = (severity) => {
  switch (severity) {
    case 'High':
      return {
        badge: 'bg-red-50 text-red-700 border-red-200',
        dot: 'bg-red-500',
        bar: 'bg-red-500',
        soft: 'bg-red-50/70 border-red-200',
      };
    case 'Moderate':
      return {
        badge: 'bg-amber-50 text-amber-800 border-amber-200',
        dot: 'bg-amber-500',
        bar: 'bg-amber-500',
        soft: 'bg-amber-50/70 border-amber-200',
      };
    default:
      return {
        badge: 'bg-brand-50 text-brand-700 border-brand-200',
        dot: 'bg-brand-500',
        bar: 'bg-brand-600',
        soft: 'bg-brand-50/60 border-brand-200',
      };
  }
};

export const OPERATOR_LABELS = {
  gte: '≥',
  gt: '>',
  lte: '≤',
  lt: '<',
  eq: '=',
  neq: '≠',
};

export const FIELD_LABELS = {
  temperature: 'Temperature',
  feelsLike: 'Feels-like Temp',
  humidity: 'Humidity',
  windSpeed: 'Wind Speed',
  rainProbability: 'Rain Probability',
  precipitation: 'Precipitation',
  weatherCode: 'Weather Code',
  isWet: 'Wet Condition',
};
