import axios from 'axios';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';
import { describeWeatherCode } from '../utils/wmoCodes.js';
import { validateWeatherData } from '../utils/validators.js';

const weatherCache = new Map();

const getCacheKey = (lat, lon) => `${Number(lat).toFixed(3)},${Number(lon).toFixed(3)}`;

export const clearWeatherCache = () => {
  weatherCache.clear();
};

export const weatherHttpClient = axios.create({
  timeout: env.weatherTimeoutMs,
});

export const searchLocations = async (query, limit = 8) => {
  const trimmed = typeof query === 'string' ? query.trim() : '';
  if (trimmed.length < 2) {
    throw new AppError('Search query must be at least 2 characters long.', 400, 'INVALID_QUERY');
  }

  try {
    const response = await weatherHttpClient.get(env.openMeteoGeocodingUrl, {
      params: {
        name: trimmed,
        count: Math.min(Math.max(Number(limit) || 8, 1), 15),
        language: 'en',
        format: 'json',
      },
    });

    const results = Array.isArray(response.data?.results) ? response.data.results : [];
    return results.map((item) => ({
      id: item.id,
      name: item.name,
      admin1: item.admin1 || '',
      country: item.country || '',
      countryCode: item.country_code || '',
      latitude: item.latitude,
      longitude: item.longitude,
      timezone: item.timezone || 'auto',
      elevation: item.elevation ?? null,
      displayName: [item.name, item.admin1, item.country].filter(Boolean).join(', '),
    }));
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(
      'Location search service is currently unavailable. Please try again later.',
      503,
      'WEATHER_PROVIDER_UNAVAILABLE'
    );
  }
};

const normalizeOpenMeteoPayload = (raw, latitude, longitude) => {
  if (!raw || !raw.current) {
    return null;
  }

  const current = raw.current;
  const hourly = raw.hourly || {};
  const daily = raw.daily || {};

  // Match current hour or next few hours for rain probability from hourly forecast
  let currentRainProb = null;
  if (Array.isArray(hourly.time) && Array.isArray(hourly.precipitation_probability)) {
    const currentTimePrefix = typeof current.time === 'string' ? current.time.slice(0, 13) : '';
    const idx = hourly.time.findIndex((t) => typeof t === 'string' && t.startsWith(currentTimePrefix));
    if (idx !== -1 && typeof hourly.precipitation_probability[idx] === 'number') {
      currentRainProb = hourly.precipitation_probability[idx];
    } else if (typeof hourly.precipitation_probability[0] === 'number') {
      currentRainProb = hourly.precipitation_probability[0];
    }
  }

  // Fallback to today's max rain probability if hourly match is unavailable
  if (
    currentRainProb === null &&
    Array.isArray(daily.precipitation_probability_max) &&
    typeof daily.precipitation_probability_max[0] === 'number'
  ) {
    currentRainProb = daily.precipitation_probability_max[0];
  }

  const weatherCode =
    typeof current.weather_code === 'number' ? current.weather_code : null;
  const conditionInfo = describeWeatherCode(weatherCode);
  const precipitation =
    typeof current.precipitation === 'number' ? current.precipitation : 0;

  const normalizedCurrent = {
    temperature: typeof current.temperature_2m === 'number' ? current.temperature_2m : null,
    feelsLike:
      typeof current.apparent_temperature === 'number' ? current.apparent_temperature : null,
    humidity:
      typeof current.relative_humidity_2m === 'number' ? current.relative_humidity_2m : null,
    windSpeed: typeof current.wind_speed_10m === 'number' ? current.wind_speed_10m : null,
    rainProbability: currentRainProb,
    precipitation,
    weatherCode,
    condition: conditionInfo.label,
    conditionCategory: conditionInfo.category,
    isWet: conditionInfo.isWet || precipitation > 0,
    observedAt: current.time || new Date().toISOString(),
  };

  const dailyForecast = [];
  if (Array.isArray(daily.time)) {
    for (let i = 0; i < daily.time.length; i += 1) {
      const code = daily.weather_code?.[i];
      const info = describeWeatherCode(typeof code === 'number' ? code : null);
      dailyForecast.push({
        date: daily.time[i],
        tempMax: daily.temperature_2m_max?.[i] ?? null,
        tempMin: daily.temperature_2m_min?.[i] ?? null,
        rainProbability: daily.precipitation_probability_max?.[i] ?? null,
        precipitationSum: daily.precipitation_sum?.[i] ?? null,
        windSpeedMax: daily.wind_speed_10m_max?.[i] ?? null,
        humidityMean: daily.relative_humidity_2m_mean?.[i] ?? null,
        weatherCode: code ?? null,
        condition: info.label,
        conditionCategory: info.category,
      });
    }
  }

  // Next 24 hours snapshot starting from current hour index
  const hourlyForecast = [];
  if (Array.isArray(hourly.time)) {
    const currentPrefix = typeof current.time === 'string' ? current.time.slice(0, 13) : '';
    let startIdx = hourly.time.findIndex((t) => typeof t === 'string' && t.startsWith(currentPrefix));
    if (startIdx < 0) startIdx = 0;
    const endIdx = Math.min(startIdx + 24, hourly.time.length);
    for (let i = startIdx; i < endIdx; i += 1) {
      hourlyForecast.push({
        time: hourly.time[i],
        temperature: hourly.temperature_2m?.[i] ?? null,
        humidity: hourly.relative_humidity_2m?.[i] ?? null,
        rainProbability: hourly.precipitation_probability?.[i] ?? null,
        precipitation: hourly.precipitation?.[i] ?? null,
        windSpeed: hourly.wind_speed_10m?.[i] ?? null,
      });
    }
  }

  return {
    available: true,
    provider: 'Open-Meteo',
    coordinates: {
      latitude: raw.latitude ?? latitude,
      longitude: raw.longitude ?? longitude,
    },
    timezone: raw.timezone || 'UTC',
    current: normalizedCurrent,
    hourly: hourlyForecast,
    daily: dailyForecast,
    fetchedAt: new Date().toISOString(),
  };
};

export const fetchWeatherBundle = async (latitude, longitude, { forceRefresh = false } = {}) => {
  const lat = Number(latitude);
  const lon = Number(longitude);

  if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) {
    throw new AppError('Valid latitude and longitude coordinates are required.', 400, 'INVALID_COORDINATES');
  }

  const key = getCacheKey(lat, lon);
  const cached = weatherCache.get(key);
  if (!forceRefresh && cached && Date.now() - cached.cachedAt < env.weatherCacheTtlMs) {
    return { ...cached.data, fromCache: true };
  }

  try {
    const response = await weatherHttpClient.get(env.openMeteoForecastUrl, {
      params: {
        latitude: lat,
        longitude: lon,
        current: [
          'temperature_2m',
          'relative_humidity_2m',
          'apparent_temperature',
          'precipitation',
          'weather_code',
          'wind_speed_10m',
        ].join(','),
        hourly: [
          'temperature_2m',
          'relative_humidity_2m',
          'precipitation_probability',
          'precipitation',
          'wind_speed_10m',
        ].join(','),
        daily: [
          'weather_code',
          'temperature_2m_max',
          'temperature_2m_min',
          'precipitation_sum',
          'precipitation_probability_max',
          'wind_speed_10m_max',
        ].join(','),
        timezone: 'auto',
        forecast_days: 7,
      },
    });

    const normalized = normalizeOpenMeteoPayload(response.data, lat, lon);
    if (!normalized) {
      return {
        available: false,
        provider: 'Open-Meteo',
        reason: 'Weather provider returned an incomplete response.',
        current: null,
        hourly: [],
        daily: [],
        fetchedAt: new Date().toISOString(),
      };
    }

    const validation = validateWeatherData(normalized.current);
    if (!validation.valid) {
      return {
        available: false,
        provider: 'Open-Meteo',
        reason: validation.errors.join(' '),
        current: null,
        hourly: [],
        daily: [],
        fetchedAt: new Date().toISOString(),
      };
    }

    weatherCache.set(key, { cachedAt: Date.now(), data: normalized });
    return { ...normalized, fromCache: false };
  } catch (error) {
    return {
      available: false,
      provider: 'Open-Meteo',
      reason: 'Unable to retrieve live weather data from Open-Meteo right now.',
      errorDetail: error?.code || error?.message || 'NETWORK_ERROR',
      current: null,
      hourly: [],
      daily: [],
      fetchedAt: new Date().toISOString(),
    };
  }
};
