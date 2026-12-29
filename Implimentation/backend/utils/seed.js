import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { Crop } from '../models/Crop.js';
import { AdvisoryRule } from '../models/AdvisoryRule.js';
import { User } from '../models/User.js';

export const SEED_CROPS = [
  {
    name: 'Wheat',
    category: 'Cereal',
    season: 'Rabi (Winter)',
    description:
      'Cool-season staple cereal crop sensitive to heat stress during grain filling and excess moisture near harvest.',
    growthStages: ['Sowing', 'Germination', 'Vegetative', 'Flowering', 'Maturity', 'Harvesting'],
    suitableWeatherInformation: {
      tempMin: 12,
      tempMax: 25,
      humidityMin: 40,
      humidityMax: 70,
      windMax: 18,
      rainfallNote: 'Moderate moisture required; avoid waterlogging.',
    },
  },
  {
    name: 'Rice',
    category: 'Cereal',
    season: 'Kharif (Monsoon)',
    description:
      'Warm-season cereal requiring abundant water availability during vegetative and reproductive phases.',
    growthStages: ['Sowing', 'Germination', 'Vegetative', 'Flowering', 'Maturity', 'Harvesting'],
    suitableWeatherInformation: {
      tempMin: 20,
      tempMax: 35,
      humidityMin: 60,
      humidityMax: 85,
      windMax: 20,
      rainfallNote: 'Thrives under steady moisture; high humidity raises fungal risk.',
    },
  },
  {
    name: 'Maize',
    category: 'Cereal',
    season: 'Kharif / Rabi',
    description:
      'Versatile warm-weather grain crop sensitive to drought stress during tasseling and silking.',
    growthStages: ['Sowing', 'Germination', 'Vegetative', 'Flowering', 'Maturity', 'Harvesting'],
    suitableWeatherInformation: {
      tempMin: 18,
      tempMax: 32,
      humidityMin: 45,
      humidityMax: 75,
      windMax: 20,
      rainfallNote: 'Needs balanced irrigation and good drainage.',
    },
  },
  {
    name: 'Cotton',
    category: 'Cash Crop',
    season: 'Kharif (Monsoon)',
    description:
      'Fiber crop preferring warm, sunny weather and dry conditions during boll opening and harvesting.',
    growthStages: ['Sowing', 'Germination', 'Vegetative', 'Flowering', 'Maturity', 'Harvesting'],
    suitableWeatherInformation: {
      tempMin: 21,
      tempMax: 34,
      humidityMin: 40,
      humidityMax: 70,
      windMax: 18,
      rainfallNote: 'Excess rain and humidity near boll maturity can damage lint quality.',
    },
  },
  {
    name: 'Sugarcane',
    category: 'Cash Crop',
    season: 'Annual',
    description:
      'Long-duration tropical crop requiring warm temperatures, ample soil moisture, and careful spray timing.',
    growthStages: ['Sowing', 'Germination', 'Vegetative', 'Flowering', 'Maturity', 'Harvesting'],
    suitableWeatherInformation: {
      tempMin: 20,
      tempMax: 35,
      humidityMin: 50,
      humidityMax: 80,
      windMax: 20,
      rainfallNote: 'High water requirement during active cane growth.',
    },
  },
  {
    name: 'Tomato',
    category: 'Vegetable',
    season: 'All Season',
    description:
      'High-value horticultural crop vulnerable to blight under prolonged high humidity and wet foliage.',
    growthStages: ['Sowing', 'Germination', 'Vegetative', 'Flowering', 'Maturity', 'Harvesting'],
    suitableWeatherInformation: {
      tempMin: 18,
      tempMax: 29,
      humidityMin: 50,
      humidityMax: 75,
      windMax: 15,
      rainfallNote: 'Avoid overhead wetness and monitor closely in humid periods.',
    },
  },
  {
    name: 'Potato',
    category: 'Vegetable',
    season: 'Rabi (Cool)',
    description:
      'Cool-climate tuber crop highly attentive to soil moisture balance and late-blight weather conditions.',
    growthStages: ['Sowing', 'Germination', 'Vegetative', 'Flowering', 'Maturity', 'Harvesting'],
    suitableWeatherInformation: {
      tempMin: 15,
      tempMax: 24,
      humidityMin: 55,
      humidityMax: 78,
      windMax: 18,
      rainfallNote: 'Prolonged damp foliage increases weather-related disease risk.',
    },
  },
  {
    name: 'Mustard',
    category: 'Oilseed',
    season: 'Rabi (Winter)',
    description:
      'Cool-season oilseed crop that performs best with mild temperatures and low humidity near maturity.',
    growthStages: ['Sowing', 'Germination', 'Vegetative', 'Flowering', 'Maturity', 'Harvesting'],
    suitableWeatherInformation: {
      tempMin: 10,
      tempMax: 25,
      humidityMin: 35,
      humidityMax: 65,
      windMax: 18,
      rainfallNote: 'Requires limited water; sensitive to heavy rainfall at flowering.',
    },
  },
];

export const SEED_RULES = [
  {
    ruleId: 'R01',
    title: 'High Probability of Rain',
    description: 'Rain probability meets or exceeds the configured high-probability threshold.',
    condition: {
      type: 'threshold',
      field: 'rainProbability',
      operator: 'gte',
      label: 'High probability of rain detected',
    },
    threshold: {
      value: 70,
      unit: '%',
    },
    recommendation:
      'Consider postponing irrigation when immediate watering is not required.',
    severity: 'High',
    applicableCrops: [],
    applicableStages: [],
    isActive: true,
    isSystemRule: true,
  },
  {
    ruleId: 'R02',
    title: 'Strong or Unsuitable Wind',
    description: 'Wind speed exceeds the configured safe limit for foliar spraying.',
    condition: {
      type: 'threshold',
      field: 'windSpeed',
      operator: 'gte',
      label: 'Strong or unsuitable wind detected',
    },
    threshold: {
      value: 20,
      unit: 'km/h',
    },
    recommendation:
      'Avoid pesticide or fertilizer spraying during unsuitable wind conditions.',
    severity: 'High',
    applicableCrops: [],
    applicableStages: [],
    isActive: true,
    isSystemRule: true,
  },
  {
    ruleId: 'R03',
    title: 'Very High Temperature',
    description: 'Air temperature exceeds the configured heat-monitoring threshold.',
    condition: {
      type: 'threshold',
      field: 'temperature',
      operator: 'gte',
      label: 'Very high temperature detected',
    },
    threshold: {
      value: 35,
      unit: '°C',
    },
    recommendation:
      'Check soil moisture and irrigation requirements more frequently.',
    severity: 'Moderate',
    applicableCrops: [],
    applicableStages: [],
    isActive: true,
    isSystemRule: true,
  },
  {
    ruleId: 'R04',
    title: 'High Humidity With Wet Conditions',
    description:
      'High relative humidity combined with elevated rain probability, precipitation, or wet weather.',
    condition: {
      type: 'threshold',
      field: 'humidity',
      operator: 'gte',
      secondaryField: 'rainProbability',
      secondaryOperator: 'gte',
      combinator: 'AND',
      label: 'High humidity with wet conditions detected',
    },
    threshold: {
      value: 80,
      unit: '%',
      secondaryValue: 50,
      secondaryUnit: '%',
    },
    recommendation:
      'Increase attention to weather-related crop risks.',
    severity: 'Moderate',
    applicableCrops: [],
    applicableStages: [],
    isActive: true,
    isSystemRule: true,
  },
  {
    ruleId: 'R05',
    title: 'Weather Data Unavailable',
    description: 'Weather information cannot be retrieved or fails data validation.',
    condition: {
      type: 'data_unavailable',
      field: '',
      operator: '',
      label: 'Weather data unavailable',
    },
    threshold: {
      value: null,
      unit: '',
    },
    recommendation:
      'Weather data is currently unavailable. Do not rely on weather-based recommendations until valid data is restored.',
    severity: 'High',
    applicableCrops: [],
    applicableStages: [],
    isActive: true,
    isSystemRule: true,
  },
];

export const seedDatabase = async ({ quiet = false } = {}) => {
  const log = (...args) => {
    if (!quiet) console.log(...args);
  };

  let cropsUpserted = 0;
  for (const crop of SEED_CROPS) {
    await Crop.findOneAndUpdate(
      { name: crop.name },
      { $setOnInsert: crop },
      { upsert: true, new: true }
    );
    cropsUpserted += 1;
  }
  log(`Seeded/verified ${cropsUpserted} crops.`);

  let rulesUpserted = 0;
  for (const rule of SEED_RULES) {
    await AdvisoryRule.findOneAndUpdate(
      { ruleId: rule.ruleId },
      { $setOnInsert: rule },
      { upsert: true, new: true }
    );
    rulesUpserted += 1;
  }
  log(`Seeded/verified ${rulesUpserted} advisory rules.`);

  if (env.adminEmail && env.adminPassword) {
    const email = env.adminEmail.trim().toLowerCase();
    const existingAdmin = await User.findOne({ email });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(env.adminPassword, 10);
      await User.create({
        name: env.adminName,
        email,
        passwordHash,
        role: 'admin',
      });
      log(`Created admin account from environment: ${email}`);
    } else {
      log(`Admin account already exists: ${email}`);
    }
  } else {
    log('Skipped admin account creation (ADMIN_EMAIL / ADMIN_PASSWORD not set).');
  }

  if (env.seedDemoFarmer && env.demoFarmerEmail && env.demoFarmerPassword) {
    const email = env.demoFarmerEmail.trim().toLowerCase();
    const existingFarmer = await User.findOne({ email });
    if (!existingFarmer) {
      const wheat = await Crop.findOne({ name: 'Wheat' });
      const passwordHash = await bcrypt.hash(env.demoFarmerPassword, 10);
      await User.create({
        name: env.demoFarmerName,
        email,
        passwordHash,
        role: 'farmer',
        location: {
          name: 'Nashik',
          admin1: 'Maharashtra',
          country: 'India',
          latitude: 19.9975,
          longitude: 73.7898,
        },
        preferredCropId: wheat?._id || null,
        preferredCropStage: 'Vegetative',
      });
      log(`Created demo farmer account from environment: ${email}`);
    } else {
      log(`Demo farmer account already exists: ${email}`);
    }
  }
};

// Run directly via `node utils/seed.js`
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  connectDB()
    .then(async () => {
      await seedDatabase();
      await disconnectDB();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('Seed error:', err);
      await disconnectDB();
      process.exit(1);
    });
}
