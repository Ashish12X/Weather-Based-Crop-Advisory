import dotenv from 'dotenv';

dotenv.config();

const parseOrigins = (raw) =>
  (raw || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/weather_crop_advisory',
  mongoTestUri: process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/weather_crop_advisory_test',
  jwtSecret: process.env.JWT_SECRET || 'dev_insecure_secret_change_in_env',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrls: parseOrigins(process.env.CLIENT_URL),
  openMeteoGeocodingUrl:
    process.env.OPEN_METEO_GEOCODING_URL || 'https://geocoding-api.open-meteo.com/v1/search',
  openMeteoForecastUrl:
    process.env.OPEN_METEO_FORECAST_URL || 'https://api.open-meteo.com/v1/forecast',
  weatherCacheTtlMs: Number(process.env.WEATHER_CACHE_TTL_MS) || 300000,
  weatherTimeoutMs: Number(process.env.WEATHER_TIMEOUT_MS) || 8000,
  adminName: process.env.ADMIN_NAME || 'System Administrator',
  adminEmail: process.env.ADMIN_EMAIL || '',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  seedDemoFarmer: process.env.SEED_DEMO_FARMER === 'true',
  demoFarmerName: process.env.DEMO_FARMER_NAME || 'Demo Farmer',
  demoFarmerEmail: process.env.DEMO_FARMER_EMAIL || '',
  demoFarmerPassword: process.env.DEMO_FARMER_PASSWORD || '',
};

export const isProduction = env.nodeEnv === 'production';
