const WMO_MAP = {
  0: { label: 'Clear Sky', category: 'clear', isWet: false },
  1: { label: 'Mainly Clear', category: 'clear', isWet: false },
  2: { label: 'Partly Cloudy', category: 'partly-cloudy', isWet: false },
  3: { label: 'Overcast', category: 'cloudy', isWet: false },
  45: { label: 'Foggy', category: 'fog', isWet: true },
  48: { label: 'Depositing Rime Fog', category: 'fog', isWet: true },
  51: { label: 'Light Drizzle', category: 'drizzle', isWet: true },
  53: { label: 'Moderate Drizzle', category: 'drizzle', isWet: true },
  55: { label: 'Dense Drizzle', category: 'drizzle', isWet: true },
  56: { label: 'Light Freezing Drizzle', category: 'drizzle', isWet: true },
  57: { label: 'Dense Freezing Drizzle', category: 'drizzle', isWet: true },
  61: { label: 'Slight Rain', category: 'rain', isWet: true },
  63: { label: 'Moderate Rain', category: 'rain', isWet: true },
  65: { label: 'Heavy Rain', category: 'heavy-rain', isWet: true },
  66: { label: 'Light Freezing Rain', category: 'rain', isWet: true },
  67: { label: 'Heavy Freezing Rain', category: 'heavy-rain', isWet: true },
  71: { label: 'Slight Snowfall', category: 'snow', isWet: true },
  73: { label: 'Moderate Snowfall', category: 'snow', isWet: true },
  75: { label: 'Heavy Snowfall', category: 'snow', isWet: true },
  77: { label: 'Snow Grains', category: 'snow', isWet: true },
  80: { label: 'Slight Rain Showers', category: 'rain', isWet: true },
  81: { label: 'Moderate Rain Showers', category: 'rain', isWet: true },
  82: { label: 'Violent Rain Showers', category: 'heavy-rain', isWet: true },
  85: { label: 'Slight Snow Showers', category: 'snow', isWet: true },
  86: { label: 'Heavy Snow Showers', category: 'snow', isWet: true },
  95: { label: 'Thunderstorm', category: 'storm', isWet: true },
  96: { label: 'Thunderstorm With Slight Hail', category: 'storm', isWet: true },
  99: { label: 'Thunderstorm With Heavy Hail', category: 'storm', isWet: true },
};

export const describeWeatherCode = (code) => {
  if (typeof code !== 'number' || !Number.isFinite(code)) {
    return { label: 'Unknown Condition', category: 'unknown', isWet: false };
  }
  return WMO_MAP[code] || { label: `Weather Code ${code}`, category: 'cloudy', isWet: false };
};
