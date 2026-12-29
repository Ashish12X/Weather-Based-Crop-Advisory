import {
  validateRegistration,
  validateLogin,
  validateWeatherData,
  calculateSeverity,
  validateLocationInput,
} from '../../utils/validators.js';

describe('Unit Tests: validators.js', () => {
  describe('validateRegistration()', () => {
    test('accepts valid registration data', () => {
      const result = validateRegistration({
        name: 'Aarav Patel',
        email: 'aarav@example.com',
        password: 'Password123',
        confirmPassword: 'Password123',
      });
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual({});
      expect(result.sanitized.email).toBe('aarav@example.com');
    });

    test('rejects empty payload', () => {
      const result = validateRegistration({});
      expect(result.valid).toBe(false);
      expect(result.errors.name).toBeDefined();
      expect(result.errors.email).toBeDefined();
      expect(result.errors.password).toBeDefined();
    });

    test('rejects null or non-object input', () => {
      const result = validateRegistration(null);
      expect(result.valid).toBe(false);
      expect(result.errors.form).toBeDefined();
    });

    test('rejects invalid email format', () => {
      const result = validateRegistration({
        name: 'Test User',
        email: 'not-an-email',
        password: 'Password123',
      });
      expect(result.valid).toBe(false);
      expect(result.errors.email).toBeDefined();
    });

    test('rejects short password (boundary length 7 vs 8)', () => {
      const seven = validateRegistration({
        name: 'Test User',
        email: 'u@example.com',
        password: 'Pass123',
      });
      const eight = validateRegistration({
        name: 'Test User',
        email: 'u@example.com',
        password: 'Pass1234',
      });
      expect(seven.valid).toBe(false);
      expect(eight.valid).toBe(true);
    });

    test('rejects mismatched confirmPassword', () => {
      const result = validateRegistration({
        name: 'Test User',
        email: 'u@example.com',
        password: 'Password123',
        confirmPassword: 'Different123',
      });
      expect(result.valid).toBe(false);
      expect(result.errors.confirmPassword).toBeDefined();
    });
  });

  describe('validateLogin()', () => {
    test('accepts valid login credentials', () => {
      const result = validateLogin({ email: 'FARMER@EXAMPLE.COM', password: 'Password123' });
      expect(result.valid).toBe(true);
      expect(result.sanitized.email).toBe('farmer@example.com');
    });

    test('rejects empty login fields', () => {
      const result = validateLogin({ email: '', password: '' });
      expect(result.valid).toBe(false);
      expect(result.errors.email).toBeDefined();
      expect(result.errors.password).toBeDefined();
    });

    test('rejects invalid email', () => {
      const result = validateLogin({ email: 'invalid@', password: 'Password123' });
      expect(result.valid).toBe(false);
      expect(result.errors.email).toBeDefined();
    });
  });

  describe('validateLocationInput()', () => {
    test('accepts valid coordinates', () => {
      const res = validateLocationInput({ name: 'Nashik', latitude: 19.9975, longitude: 73.7898 });
      expect(res.valid).toBe(true);
    });

    test('rejects out-of-range coordinates', () => {
      const res = validateLocationInput({ name: 'Nowhere', latitude: 95, longitude: 200 });
      expect(res.valid).toBe(false);
      expect(res.errors.latitude).toBeDefined();
      expect(res.errors.longitude).toBeDefined();
    });
  });

  describe('validateWeatherData()', () => {
    const baseWeather = {
      temperature: 28,
      humidity: 60,
      windSpeed: 12,
      rainProbability: 20,
      precipitation: 0,
    };

    test('accepts valid weather payload', () => {
      expect(validateWeatherData(baseWeather).valid).toBe(true);
    });

    test('rejects missing or null weather object', () => {
      expect(validateWeatherData(null).valid).toBe(false);
      expect(validateWeatherData(undefined).valid).toBe(false);
      expect(validateWeatherData([]).valid).toBe(false);
    });

    test('rejects missing required fields and NaN values', () => {
      expect(validateWeatherData({ ...baseWeather, temperature: undefined }).valid).toBe(false);
      expect(validateWeatherData({ ...baseWeather, humidity: NaN }).valid).toBe(false);
      expect(validateWeatherData({ ...baseWeather, windSpeed: null }).valid).toBe(false);
      expect(validateWeatherData({ ...baseWeather, rainProbability: '50' }).valid).toBe(false);
    });

    test('validates boundary values for humidity and rainProbability', () => {
      expect(validateWeatherData({ ...baseWeather, humidity: 0 }).valid).toBe(true);
      expect(validateWeatherData({ ...baseWeather, humidity: 100 }).valid).toBe(true);
      expect(validateWeatherData({ ...baseWeather, humidity: -1 }).valid).toBe(false);
      expect(validateWeatherData({ ...baseWeather, humidity: 101 }).valid).toBe(false);
      expect(validateWeatherData({ ...baseWeather, rainProbability: -1 }).valid).toBe(false);
      expect(validateWeatherData({ ...baseWeather, rainProbability: 101 }).valid).toBe(false);
      expect(validateWeatherData({ ...baseWeather, precipitation: -0.1 }).valid).toBe(false);
    });
  });

  describe('calculateSeverity()', () => {
    test('returns Low when no rules are triggered', () => {
      expect(calculateSeverity([])).toBe('Low');
      expect(calculateSeverity(null)).toBe('Low');
    });

    test('returns highest severity present among triggered rules', () => {
      expect(calculateSeverity([{ severity: 'Low' }])).toBe('Low');
      expect(calculateSeverity([{ severity: 'Low' }, { severity: 'Moderate' }])).toBe('Moderate');
      expect(
        calculateSeverity([
          { severity: 'Moderate' },
          { severity: 'High' },
          { severity: 'Low' },
        ])
      ).toBe('High');
    });
  });
});
