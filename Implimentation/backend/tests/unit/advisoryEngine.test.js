import { evaluateAdvisoryRules, ADVISORY_DISCLAIMER } from '../../services/advisoryEngine.js';
import { SEED_RULES } from '../../utils/seed.js';

const cloneRules = () => JSON.parse(JSON.stringify(SEED_RULES));

const calmWeather = {
  temperature: 25,
  humidity: 55,
  windSpeed: 10,
  rainProbability: 20,
  precipitation: 0,
  isWet: false,
};

describe('White-Box & BVA Tests: advisoryEngine.js', () => {
  test('triggers no rules under calm weather and always includes disclaimer (BR-07)', () => {
    const res = evaluateAdvisoryRules(calmWeather, cloneRules(), {
      cropName: 'Wheat',
      cropStage: 'Vegetative',
    });
    expect(res.weatherAvailable).toBe(true);
    expect(res.triggeredRules).toHaveLength(0);
    expect(res.overallSeverity).toBe('Low');
    expect(res.disclaimer).toBe(ADVISORY_DISCLAIMER);
  });

  describe('R01 — High Probability of Rain (BVA: T-1, T, T+1 where T = 70%)', () => {
    test.each([
      [69, false],
      [70, true],
      [71, true],
    ])('rainProbability = %i%% -> triggered: %s', (rainProbability, expected) => {
      const res = evaluateAdvisoryRules(
        { ...calmWeather, rainProbability },
        cloneRules(),
        { cropName: 'Wheat', cropStage: 'Sowing' }
      );
      const ids = res.triggeredRules.map((r) => r.ruleId);
      expect(ids.includes('R01')).toBe(expected);
    });
  });

  describe('R02 — Strong or Unsuitable Wind (BVA: T-1, T, T+1 where T = 20 km/h)', () => {
    test.each([
      [19, false],
      [20, true],
      [21, true],
    ])('windSpeed = %i km/h -> triggered: %s', (windSpeed, expected) => {
      const res = evaluateAdvisoryRules(
        { ...calmWeather, windSpeed },
        cloneRules(),
        { cropName: 'Cotton', cropStage: 'Flowering' }
      );
      const ids = res.triggeredRules.map((r) => r.ruleId);
      expect(ids.includes('R02')).toBe(expected);
    });
  });

  describe('R03 — Very High Temperature (BVA: T-1, T, T+1 where T = 35 °C)', () => {
    test.each([
      [34, false],
      [35, true],
      [36, true],
    ])('temperature = %i °C -> triggered: %s', (temperature, expected) => {
      const res = evaluateAdvisoryRules(
        { ...calmWeather, temperature },
        cloneRules(),
        { cropName: 'Rice', cropStage: 'Vegetative' }
      );
      const ids = res.triggeredRules.map((r) => r.ruleId);
      expect(ids.includes('R03')).toBe(expected);
    });
  });

  describe('R04 — High Humidity With Wet Conditions (BVA: humidity 79/80/81 & wet flags)', () => {
    test.each([
      [79, 50, 0, false, false],
      [80, 49, 0, false, false],
      [80, 50, 0, false, true],
      [81, 10, 2.5, true, true],
      [85, 10, 0, true, true],
    ])(
      'humidity=%i, rainProb=%i, precip=%d, isWet=%s -> triggered: %s',
      (humidity, rainProbability, precipitation, isWet, expected) => {
        const res = evaluateAdvisoryRules(
          { ...calmWeather, humidity, rainProbability, precipitation, isWet },
          cloneRules(),
          { cropName: 'Tomato', cropStage: 'Flowering' }
        );
        const ids = res.triggeredRules.map((r) => r.ruleId);
        expect(ids.includes('R04')).toBe(expected);
      }
    );
  });

  describe('R05 — Weather Data Unavailable (FR-08, FR-13, BR-05)', () => {
    test('returns R05 only when weatherData is null', () => {
      const res = evaluateAdvisoryRules(null, cloneRules(), {
        cropName: 'Potato',
        cropStage: 'Maturity',
      });
      expect(res.weatherAvailable).toBe(false);
      expect(res.triggeredRules).toHaveLength(1);
      expect(res.triggeredRules[0].ruleId).toBe('R05');
      expect(res.overallSeverity).toBe('High');
    });

    test('returns R05 only when marked available: false', () => {
      const res = evaluateAdvisoryRules({ available: false }, cloneRules(), {
        cropName: 'Maize',
        cropStage: 'Sowing',
        unavailableReason: 'Open-Meteo timeout',
      });
      expect(res.weatherAvailable).toBe(false);
      expect(res.triggeredRules.map((r) => r.ruleId)).toEqual(['R05']);
      expect(res.triggeredRules[0].reason).toContain('Open-Meteo timeout');
    });

    test('returns R05 when required weather values are missing (never satisfied)', () => {
      const res = evaluateAdvisoryRules(
        { temperature: 40, windSpeed: 30, rainProbability: 90 },
        cloneRules(),
        { cropName: 'Wheat', cropStage: 'Harvesting' }
      );
      expect(res.weatherAvailable).toBe(false);
      expect(res.triggeredRules.map((r) => r.ruleId)).toEqual(['R05']);
    });
  });

  test('triggers multiple rules together and reports highest severity', () => {
    const res = evaluateAdvisoryRules(
      {
        temperature: 38,
        humidity: 88,
        windSpeed: 28,
        rainProbability: 85,
        precipitation: 4,
        isWet: true,
      },
      cloneRules(),
      { cropName: 'Sugarcane', cropStage: 'Vegetative' }
    );
    const ids = res.triggeredRules.map((r) => r.ruleId);
    expect(ids).toEqual(['R01', 'R02', 'R03', 'R04']);
    expect(res.overallSeverity).toBe('High');
    expect(res.triggeredRules[0].reason).toContain('Sugarcane');
    expect(res.triggeredRules[0].reason).toContain('Vegetative');
  });

  test('ignores inactive rules (BR-06)', () => {
    const rules = cloneRules().map((r) =>
      r.ruleId === 'R01' || r.ruleId === 'R03' ? { ...r, isActive: false } : r
    );
    const res = evaluateAdvisoryRules(
      { ...calmWeather, rainProbability: 95, temperature: 42 },
      rules,
      { cropName: 'Mustard', cropStage: 'Flowering' }
    );
    expect(res.triggeredRules).toHaveLength(0);
  });

  test('respects applicableCrops and applicableStages filters', () => {
    const rules = [
      {
        ruleId: 'R06',
        title: 'Heat Alert for Tomato Flowering',
        description: 'Custom crop/stage scoped rule.',
        condition: { type: 'threshold', field: 'temperature', operator: 'gt' },
        threshold: { value: 30, unit: '°C' },
        recommendation: 'Increase monitoring during flowering.',
        severity: 'Moderate',
        applicableCrops: ['Tomato'],
        applicableStages: ['Flowering'],
        isActive: true,
      },
    ];

    const matched = evaluateAdvisoryRules(
      { ...calmWeather, temperature: 32 },
      rules,
      { cropName: 'Tomato', cropStage: 'Flowering' }
    );
    const wrongCrop = evaluateAdvisoryRules(
      { ...calmWeather, temperature: 32 },
      rules,
      { cropName: 'Wheat', cropStage: 'Flowering' }
    );
    const wrongStage = evaluateAdvisoryRules(
      { ...calmWeather, temperature: 32 },
      rules,
      { cropName: 'Tomato', cropStage: 'Sowing' }
    );

    expect(matched.triggeredRules).toHaveLength(1);
    expect(wrongCrop.triggeredRules).toHaveLength(0);
    expect(wrongStage.triggeredRules).toHaveLength(0);
  });
});
