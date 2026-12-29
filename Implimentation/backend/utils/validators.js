const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RULE_ID_REGEX = /^R[0-9]{2,4}$/;
const VALID_SEVERITIES = ['Low', 'Moderate', 'High'];
const VALID_OPERATORS = ['gte', 'gt', 'lte', 'lt', 'eq', 'neq'];
const VALID_WEATHER_FIELDS = [
  'temperature',
  'feelsLike',
  'humidity',
  'windSpeed',
  'rainProbability',
  'precipitation',
  'weatherCode',
  'isWet',
];
const VALID_COMBINATORS = ['AND', 'OR'];

const isFiniteNumber = (value) => typeof value === 'number' && Number.isFinite(value);

export const validateRegistration = (input) => {
  const errors = {};
  if (!input || typeof input !== 'object') {
    return { valid: false, errors: { form: 'Registration payload is required.' } };
  }

  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const password = typeof input.password === 'string' ? input.password : '';
  const confirmPassword =
    typeof input.confirmPassword === 'string' ? input.confirmPassword : undefined;

  if (!name) {
    errors.name = 'Full name is required.';
  } else if (name.length < 2) {
    errors.name = 'Full name must be at least 2 characters long.';
  } else if (name.length > 80) {
    errors.name = 'Full name must not exceed 80 characters.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  } else if (password.length > 128) {
    errors.password = 'Password must not exceed 128 characters.';
  } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    errors.password = 'Password must contain at least one letter and one number.';
  }

  if (confirmPassword !== undefined && confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: { name, email, password },
  };
};

export const validateLogin = (input) => {
  const errors = {};
  if (!input || typeof input !== 'object') {
    return { valid: false, errors: { form: 'Login credentials are required.' } };
  }

  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const password = typeof input.password === 'string' ? input.password : '';

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters long.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: { email, password },
  };
};

export const validateLocationInput = (location) => {
  const errors = {};
  if (!location || typeof location !== 'object') {
    return { valid: false, errors: { location: 'Location object is required.' } };
  }

  const name = typeof location.name === 'string' ? location.name.trim() : '';
  const latitude = Number(location.latitude);
  const longitude = Number(location.longitude);

  if (!name) {
    errors.name = 'Location name is required.';
  }
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    errors.latitude = 'Latitude must be a valid number between -90 and 90.';
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    errors.longitude = 'Longitude must be a valid number between -180 and 180.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name,
      admin1: typeof location.admin1 === 'string' ? location.admin1.trim() : '',
      country: typeof location.country === 'string' ? location.country.trim() : '',
      latitude,
      longitude,
    },
  };
};

export const validateWeatherData = (weatherData) => {
  const errors = [];
  if (!weatherData || typeof weatherData !== 'object' || Array.isArray(weatherData)) {
    return { valid: false, errors: ['Weather data object is missing or invalid.'] };
  }

  if (!isFiniteNumber(weatherData.temperature)) {
    errors.push('Temperature value is missing or invalid.');
  } else if (weatherData.temperature < -90 || weatherData.temperature > 65) {
    errors.push('Temperature value is out of realistic bounds (-90 to 65 °C).');
  }

  if (!isFiniteNumber(weatherData.humidity)) {
    errors.push('Humidity value is missing or invalid.');
  } else if (weatherData.humidity < 0 || weatherData.humidity > 100) {
    errors.push('Humidity value must be between 0% and 100%.');
  }

  if (!isFiniteNumber(weatherData.windSpeed)) {
    errors.push('Wind speed value is missing or invalid.');
  } else if (weatherData.windSpeed < 0 || weatherData.windSpeed > 450) {
    errors.push('Wind speed value must be between 0 and 450 km/h.');
  }

  if (!isFiniteNumber(weatherData.rainProbability)) {
    errors.push('Rain probability value is missing or invalid.');
  } else if (weatherData.rainProbability < 0 || weatherData.rainProbability > 100) {
    errors.push('Rain probability value must be between 0% and 100%.');
  }

  if (weatherData.precipitation !== undefined && weatherData.precipitation !== null) {
    if (!isFiniteNumber(weatherData.precipitation) || weatherData.precipitation < 0) {
      errors.push('Precipitation value must be a non-negative number.');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

export const calculateSeverity = (triggeredRules) => {
  if (!Array.isArray(triggeredRules) || triggeredRules.length === 0) {
    return 'Low';
  }

  const rank = { Low: 1, Moderate: 2, High: 3 };
  let highest = 'Low';

  for (const rule of triggeredRules) {
    const sev = rule?.severity;
    if (sev && rank[sev] && rank[sev] > rank[highest]) {
      highest = sev;
    }
  }

  return highest;
};

export const validateCropInput = (input, { isUpdate = false } = {}) => {
  const errors = {};
  if (!input || typeof input !== 'object') {
    return { valid: false, errors: { form: 'Crop data is required.' } };
  }

  if (!isUpdate || input.name !== undefined) {
    const name = typeof input.name === 'string' ? input.name.trim() : '';
    if (!name) {
      errors.name = 'Crop name is required.';
    } else if (name.length < 2 || name.length > 60) {
      errors.name = 'Crop name must be between 2 and 60 characters.';
    }
  }

  if (!isUpdate || input.description !== undefined) {
    const description = typeof input.description === 'string' ? input.description.trim() : '';
    if (!description) {
      errors.description = 'Crop description is required.';
    } else if (description.length < 10) {
      errors.description = 'Crop description must be at least 10 characters.';
    }
  }

  if (!isUpdate || input.growthStages !== undefined) {
    if (!Array.isArray(input.growthStages) || input.growthStages.length === 0) {
      errors.growthStages = 'At least one growth stage is required.';
    } else if (
      input.growthStages.some((stage) => typeof stage !== 'string' || !stage.trim())
    ) {
      errors.growthStages = 'All growth stages must be non-empty strings.';
    }
  }

  if (input.suitableWeatherInformation !== undefined) {
    const info = input.suitableWeatherInformation;
    if (!info || typeof info !== 'object') {
      errors.suitableWeatherInformation = 'Suitable weather information must be an object.';
    } else {
      if (
        info.tempMin !== undefined &&
        info.tempMax !== undefined &&
        Number(info.tempMin) >= Number(info.tempMax)
      ) {
        errors.tempRange = 'Minimum suitable temperature must be lower than maximum.';
      }
      if (
        info.humidityMin !== undefined &&
        info.humidityMax !== undefined &&
        Number(info.humidityMin) >= Number(info.humidityMax)
      ) {
        errors.humidityRange = 'Minimum suitable humidity must be lower than maximum.';
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateRuleInput = (input, { isUpdate = false } = {}) => {
  const errors = {};
  if (!input || typeof input !== 'object') {
    return { valid: false, errors: { form: 'Advisory rule data is required.' } };
  }

  if (!isUpdate || input.ruleId !== undefined) {
    const ruleId = typeof input.ruleId === 'string' ? input.ruleId.trim().toUpperCase() : '';
    if (!ruleId || !RULE_ID_REGEX.test(ruleId)) {
      errors.ruleId = 'Rule ID must match format R01, R02, ..., R999.';
    }
  }

  if (!isUpdate || input.title !== undefined) {
    const title = typeof input.title === 'string' ? input.title.trim() : '';
    if (!title || title.length < 3) {
      errors.title = 'Rule title must be at least 3 characters.';
    }
  }

  if (!isUpdate || input.description !== undefined) {
    const desc = typeof input.description === 'string' ? input.description.trim() : '';
    if (!desc || desc.length < 8) {
      errors.description = 'Rule description must be at least 8 characters.';
    }
  }

  if (!isUpdate || input.recommendation !== undefined) {
    const rec = typeof input.recommendation === 'string' ? input.recommendation.trim() : '';
    if (!rec || rec.length < 8) {
      errors.recommendation = 'Recommendation must be at least 8 characters.';
    }
  }

  if (!isUpdate || input.severity !== undefined) {
    if (!VALID_SEVERITIES.includes(input.severity)) {
      errors.severity = `Severity must be one of: ${VALID_SEVERITIES.join(', ')}.`;
    }
  }

  if (!isUpdate || input.condition !== undefined) {
    const cond = input.condition;
    if (!cond || typeof cond !== 'object') {
      errors.condition = 'Rule condition object is required.';
    } else if (cond.type !== 'data_unavailable') {
      if (!VALID_WEATHER_FIELDS.includes(cond.field)) {
        errors.conditionField = `Condition field must be one of: ${VALID_WEATHER_FIELDS.join(', ')}.`;
      }
      if (!VALID_OPERATORS.includes(cond.operator)) {
        errors.conditionOperator = `Condition operator must be one of: ${VALID_OPERATORS.join(', ')}.`;
      }
      if (cond.secondaryField) {
        if (!VALID_WEATHER_FIELDS.includes(cond.secondaryField)) {
          errors.secondaryField = 'Secondary condition field is invalid.';
        }
        if (cond.secondaryOperator && !VALID_OPERATORS.includes(cond.secondaryOperator)) {
          errors.secondaryOperator = 'Secondary condition operator is invalid.';
        }
        if (cond.combinator && !VALID_COMBINATORS.includes(cond.combinator)) {
          errors.combinator = 'Combinator must be AND or OR.';
        }
      }
    }
  }

  if (input.threshold !== undefined && input.threshold !== null) {
    if (typeof input.threshold !== 'object') {
      errors.threshold = 'Threshold must be an object.';
    } else if (
      input.threshold.value !== undefined &&
      input.threshold.value !== null &&
      !Number.isFinite(Number(input.threshold.value))
    ) {
      errors.thresholdValue = 'Threshold value must be a valid number.';
    } else if (
      input.threshold.secondaryValue !== undefined &&
      input.threshold.secondaryValue !== null &&
      !Number.isFinite(Number(input.threshold.secondaryValue))
    ) {
      errors.thresholdSecondaryValue = 'Secondary threshold value must be a valid number.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

export {
  VALID_SEVERITIES,
  VALID_OPERATORS,
  VALID_WEATHER_FIELDS,
  VALID_COMBINATORS,
};
