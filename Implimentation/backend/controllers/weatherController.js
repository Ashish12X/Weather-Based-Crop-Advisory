import { searchLocations, fetchWeatherBundle } from '../services/weatherService.js';
import { AppError, asyncHandler } from '../utils/errors.js';

const parseCoordinates = (query) => {
  const lat = Number(query.lat ?? query.latitude);
  const lon = Number(query.lon ?? query.longitude);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) {
    throw new AppError(
      'Valid lat (-90 to 90) and lon (-180 to 180) query parameters are required.',
      400,
      'INVALID_COORDINATES'
    );
  }
  return { lat, lon };
};

export const search = asyncHandler(async (req, res) => {
  const q = req.query.q || req.query.query || '';
  const limit = req.query.limit || 8;
  const locations = await searchLocations(q, limit);

  res.json({
    success: true,
    data: {
      query: String(q).trim(),
      count: locations.length,
      locations,
    },
  });
});

export const getCurrent = asyncHandler(async (req, res) => {
  const { lat, lon } = parseCoordinates(req.query);
  const forceRefresh = req.query.refresh === 'true';
  const bundle = await fetchWeatherBundle(lat, lon, { forceRefresh });

  if (!bundle.available) {
    return res.status(503).json({
      success: false,
      code: 'WEATHER_DATA_UNAVAILABLE',
      message: bundle.reason || 'Weather data is currently unavailable.',
      data: {
        available: false,
        provider: bundle.provider,
        current: null,
        fetchedAt: bundle.fetchedAt,
      },
    });
  }

  return res.json({
    success: true,
    data: {
      available: true,
      provider: bundle.provider,
      coordinates: bundle.coordinates,
      timezone: bundle.timezone,
      current: bundle.current,
      fromCache: Boolean(bundle.fromCache),
      fetchedAt: bundle.fetchedAt,
    },
  });
});

export const getForecast = asyncHandler(async (req, res) => {
  const { lat, lon } = parseCoordinates(req.query);
  const forceRefresh = req.query.refresh === 'true';
  const bundle = await fetchWeatherBundle(lat, lon, { forceRefresh });

  if (!bundle.available) {
    return res.status(503).json({
      success: false,
      code: 'WEATHER_DATA_UNAVAILABLE',
      message: bundle.reason || 'Weather forecast data is currently unavailable.',
      data: {
        available: false,
        provider: bundle.provider,
        current: null,
        hourly: [],
        daily: [],
        fetchedAt: bundle.fetchedAt,
      },
    });
  }

  return res.json({
    success: true,
    data: {
      available: true,
      provider: bundle.provider,
      coordinates: bundle.coordinates,
      timezone: bundle.timezone,
      current: bundle.current,
      hourly: bundle.hourly,
      daily: bundle.daily,
      fromCache: Boolean(bundle.fromCache),
      fetchedAt: bundle.fetchedAt,
    },
  });
});
