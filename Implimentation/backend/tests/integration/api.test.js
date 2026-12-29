import request from 'supertest';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { jest } from '@jest/globals';
import app from '../../app.js';
import { connectDB, disconnectDB } from '../../config/db.js';
import { env } from '../../config/env.js';
import { User } from '../../models/User.js';
import { Crop } from '../../models/Crop.js';
import { AdvisoryRule } from '../../models/AdvisoryRule.js';
import { AdvisoryHistory } from '../../models/AdvisoryHistory.js';
import { clearWeatherCache, weatherHttpClient } from '../../services/weatherService.js';
import { seedDatabase } from '../../utils/seed.js';

const MOCK_OPEN_METEO_HIGH_RISK = {
  data: {
    latitude: 19.9975,
    longitude: 73.7898,
    timezone: 'Asia/Kolkata',
    current: {
      time: '2026-12-30T10:00',
      temperature_2m: 32,
      apparent_temperature: 34,
      relative_humidity_2m: 84,
      precipitation: 1.5,
      weather_code: 61,
      wind_speed_10m: 24,
    },
    hourly: {
      time: ['2026-12-30T10:00'],
      temperature_2m: [32],
      relative_humidity_2m: [84],
      precipitation_probability: [82],
      precipitation: [1.5],
      wind_speed_10m: [24],
    },
    daily: {
      time: ['2026-12-30'],
      weather_code: [61],
      temperature_2m_max: [33],
      temperature_2m_min: [22],
      precipitation_sum: [5.2],
      precipitation_probability_max: [82],
      wind_speed_10m_max: [25],
    },
  },
};

describe('Integration & Functional Tests: REST API + MongoDB + Advisory Engine', () => {
  let farmerToken;
  let adminToken;
  let wheatCrop;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDB(env.mongoTestUri);
    await mongoose.connection.dropDatabase();
    await seedDatabase({ quiet: true });

    const adminHash = await bcrypt.hash('AdminTest@123', 10);
    await User.findOneAndUpdate(
      { email: 'admin.test@example.com' },
      { name: 'Test Admin', email: 'admin.test@example.com', passwordHash: adminHash, role: 'admin' },
      { upsert: true, new: true }
    );

    wheatCrop = await Crop.findOne({ name: 'Wheat' });
  });

  afterAll(async () => {
    jest.restoreAllMocks();
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  });

  beforeEach(() => {
    clearWeatherCache();
  });

  test('health endpoint returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('ok');
  });

  test('farmer registration, duplicate rejection, and login flow', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Rohan Farmer',
      email: 'rohan@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    expect(reg.statusCode).toBe(201);
    expect(reg.body.data.token).toBeDefined();
    expect(reg.body.data.user.role).toBe('farmer');
    farmerToken = reg.body.data.token;

    // Duplicate email rejected
    const dup = await request(app).post('/api/auth/register').send({
      name: 'Rohan Duplicate',
      email: 'rohan@example.com',
      password: 'Password123',
    });
    expect(dup.statusCode).toBe(409);

    // Invalid login rejected
    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'rohan@example.com',
      password: 'WrongPassword1',
    });
    expect(badLogin.statusCode).toBe(401);

    // Valid login succeeds
    const goodLogin = await request(app).post('/api/auth/login').send({
      email: 'rohan@example.com',
      password: 'Password123',
    });
    expect(goodLogin.statusCode).toBe(200);
    farmerToken = goodLogin.body.data.token;

    // /api/auth/me requires valid JWT
    const unauth = await request(app).get('/api/auth/me');
    expect(unauth.statusCode).toBe(401);

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(me.statusCode).toBe(200);
    expect(me.body.data.user.email).toBe('rohan@example.com');
  });

  test('FR-03: repeated failed logins lock account temporarily', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Lock Test User',
      email: 'locktest@example.com',
      password: 'Password123',
    });

    for (let i = 0; i < 5; i += 1) {
      const attempt = await request(app).post('/api/auth/login').send({
        email: 'locktest@example.com',
        password: 'WrongPassword9',
      });
      expect(attempt.statusCode).toBe(401);
    }

    const locked = await request(app).post('/api/auth/login').send({
      email: 'locktest@example.com',
      password: 'Password123',
    });
    expect(locked.statusCode).toBe(423);
    expect(locked.body.code).toBe('ACCOUNT_LOCKED');
  });

  test('RBAC blocks farmer from admin endpoints and allows admin login', async () => {
    const blocked = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(blocked.statusCode).toBe(403);

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin.test@example.com',
      password: 'AdminTest@123',
      expectedRole: 'admin',
    });
    expect(adminLogin.statusCode).toBe(200);
    adminToken = adminLogin.body.data.token;

    const dashboard = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(dashboard.statusCode).toBe(200);
    expect(dashboard.body.data.stats.totalCrops).toBe(8);
    expect(dashboard.body.data.stats.totalRules).toBe(5);
  });

  test('crops endpoint lists all 8 seeded crops', async () => {
    const res = await request(app).get('/api/crops');
    expect(res.statusCode).toBe(200);
    expect(res.body.data.crops.length).toBe(8);
    const names = res.body.data.crops.map((c) => c.name);
    expect(names).toEqual(
      expect.arrayContaining(['Wheat', 'Rice', 'Maize', 'Cotton', 'Sugarcane', 'Tomato', 'Potato', 'Mustard'])
    );
  });

  test('profile update saves preferred location and advisory generation persists history', async () => {
    const prefRes = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        location: {
          name: 'Nashik',
          admin1: 'Maharashtra',
          country: 'India',
          latitude: 19.9975,
          longitude: 73.7898,
        },
        preferredCropId: String(wheatCrop._id),
        preferredCropStage: 'Flowering',
      });
    expect(prefRes.statusCode).toBe(200);
    expect(prefRes.body.data.user.location.name).toBe('Nashik');

    const httpSpy = jest
      .spyOn(weatherHttpClient, 'get')
      .mockResolvedValue(MOCK_OPEN_METEO_HIGH_RISK);

    const genRes = await request(app)
      .post('/api/advisory/generate')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        cropId: String(wheatCrop._id),
        cropStage: 'Flowering',
        forceRefresh: true,
      });

    httpSpy.mockRestore();

    expect(genRes.statusCode).toBe(201);
    const adv = genRes.body.data.advisory;
    expect(adv.weatherAvailable).toBe(true);
    const triggeredIds = adv.triggeredRules.map((r) => r.ruleId);
    expect(triggeredIds).toEqual(expect.arrayContaining(['R01', 'R02', 'R04']));
    expect(adv.overallSeverity).toBe('High');

    const historyRes = await request(app)
      .get('/api/advisory/history')
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(historyRes.statusCode).toBe(200);
    expect(historyRes.body.data.items.length).toBe(1);
  });

  test('weather unavailable triggers R05 and does not generate weather-based advice', async () => {
    const httpSpy = jest
      .spyOn(weatherHttpClient, 'get')
      .mockRejectedValue(new Error('Network down'));

    const genRes = await request(app)
      .post('/api/advisory/generate')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        cropId: String(wheatCrop._id),
        cropStage: 'Maturity',
        forceRefresh: true,
      });

    httpSpy.mockRestore();

    expect(genRes.statusCode).toBe(201);
    expect(genRes.body.data.advisory.weatherAvailable).toBe(false);
    expect(genRes.body.data.advisory.triggeredRules.map((r) => r.ruleId)).toEqual(['R05']);
  });

  test('admin rule threshold change immediately affects advisory evaluation', async () => {
    const r03 = await AdvisoryRule.findOne({ ruleId: 'R03' });
    expect(r03).toBeTruthy();

    // Lower R03 temperature threshold from 35 to 30 °C
    const upd = await request(app)
      .put(`/api/admin/rules/${r03._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ threshold: { value: 30, unit: '°C' } });
    expect(upd.statusCode).toBe(200);

    const httpSpy = jest
      .spyOn(weatherHttpClient, 'get')
      .mockResolvedValue(MOCK_OPEN_METEO_HIGH_RISK); // temperature_2m = 32

    const genRes = await request(app)
      .post('/api/advisory/generate')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ cropId: String(wheatCrop._id), cropStage: 'Vegetative', forceRefresh: true });

    httpSpy.mockRestore();

    expect(genRes.body.data.advisory.triggeredRules.map((r) => r.ruleId)).toContain('R03');

    // System rule cannot be permanently deleted
    const delCore = await request(app)
      .delete(`/api/admin/rules/${r03._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delCore.statusCode).toBe(400);
  });

  test('admin safe crop deletion deactivates crops referenced in history and deletes unreferenced ones', async () => {
    const createRes = await request(app)
      .post('/api/admin/crops')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Soybean',
        category: 'Oilseed',
        season: 'Kharif',
        description: 'High-protein legume oilseed crop suited to warm rainy climates.',
        growthStages: ['Sowing', 'Vegetative', 'Flowering', 'Harvesting'],
      });
    expect(createRes.statusCode).toBe(201);
    const soybeanId = createRes.body.data.crop._id;

    // Unreferenced crop deletes permanently
    const delSoy = await request(app)
      .delete(`/api/admin/crops/${soybeanId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delSoy.statusCode).toBe(200);
    expect(delSoy.body.data.deleted).toBe(true);

    // Wheat is referenced in AdvisoryHistory -> safely deactivated instead
    const historyCount = await AdvisoryHistory.countDocuments({ cropId: wheatCrop._id });
    expect(historyCount).toBeGreaterThan(0);

    const delWheat = await request(app)
      .delete(`/api/admin/crops/${wheatCrop._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delWheat.statusCode).toBe(200);
    expect(delWheat.body.data.deactivated).toBe(true);
    expect(delWheat.body.data.deleted).toBe(false);
  });
});
