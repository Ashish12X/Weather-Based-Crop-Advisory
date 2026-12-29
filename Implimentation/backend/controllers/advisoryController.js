import { Crop } from '../models/Crop.js';
import { AdvisoryRule } from '../models/AdvisoryRule.js';
import { AdvisoryHistory } from '../models/AdvisoryHistory.js';
import { fetchWeatherBundle } from '../services/weatherService.js';
import { evaluateAdvisoryRules } from '../services/advisoryEngine.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { validateLocationInput } from '../utils/validators.js';

export const generateAdvisory = asyncHandler(async (req, res) => {
  const { cropId, cropStage, location: rawLocation, forceRefresh = false } = req.body || {};

  if (!cropId) {
    throw new AppError('Please select a crop to generate an advisory.', 400, 'VALIDATION_ERROR', {
      cropId: 'Crop selection is required.',
    });
  }

  const crop = await Crop.findById(cropId);
  if (!crop) {
    throw new AppError('Selected crop was not found.', 404, 'CROP_NOT_FOUND');
  }

  const selectedStage = typeof cropStage === 'string' && cropStage.trim()
    ? cropStage.trim()
    : crop.growthStages[0];

  if (!crop.growthStages.includes(selectedStage)) {
    throw new AppError(
      `Invalid growth stage "${selectedStage}" for ${crop.name}.`,
      400,
      'INVALID_CROP_STAGE',
      { cropStage: `Choose one of: ${crop.growthStages.join(', ')}` }
    );
  }

  const candidateLocation =
    rawLocation && typeof rawLocation === 'object' ? rawLocation : req.user.location;

  const locCheck = validateLocationInput(candidateLocation);
  if (!locCheck.valid) {
    throw new AppError(
      'Please select a valid farming location before generating an advisory.',
      400,
      'VALIDATION_ERROR',
      locCheck.errors
    );
  }

  const weatherBundle = await fetchWeatherBundle(
    locCheck.sanitized.latitude,
    locCheck.sanitized.longitude,
    { forceRefresh: Boolean(forceRefresh) }
  );

  const rules = await AdvisoryRule.find().sort({ ruleId: 1 });

  const weatherForEngine = weatherBundle.available
    ? weatherBundle.current
    : { available: false };

  const evaluation = evaluateAdvisoryRules(weatherForEngine, rules, {
    cropName: crop.name,
    cropStage: selectedStage,
    unavailableReason: weatherBundle.reason || '',
  });

  const record = await AdvisoryHistory.create({
    userId: req.user._id,
    cropId: crop._id,
    cropName: crop.name,
    cropStage: selectedStage,
    location: locCheck.sanitized,
    weatherAvailable: evaluation.weatherAvailable,
    weatherSnapshot: weatherBundle.available
      ? {
          ...weatherBundle.current,
          provider: weatherBundle.provider,
          timezone: weatherBundle.timezone,
          fetchedAt: weatherBundle.fetchedAt,
        }
      : {
          available: false,
          provider: weatherBundle.provider,
          reason: weatherBundle.reason || 'Weather data unavailable.',
          fetchedAt: weatherBundle.fetchedAt,
        },
    triggeredRules: evaluation.triggeredRules,
    recommendations: evaluation.recommendations,
    overallSeverity: evaluation.overallSeverity,
    summary: evaluation.summary,
    disclaimer: evaluation.disclaimer,
    generatedAt: new Date(),
  });

  res.status(201).json({
    success: true,
    message: evaluation.weatherAvailable
      ? 'Crop advisory generated successfully.'
      : 'Weather data is unavailable. No weather-based recommendations were generated.',
    data: {
      advisory: record,
      weather: weatherBundle,
    },
  });
});

export const getHistory = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
  const skip = (page - 1) * limit;

  const filter = { userId: req.user._id };
  if (req.query.severity) {
    filter.overallSeverity = String(req.query.severity);
  }
  if (req.query.cropId) {
    filter.cropId = req.query.cropId;
  }

  const [items, total] = await Promise.all([
    AdvisoryHistory.find(filter).sort({ generatedAt: -1 }).skip(skip).limit(limit),
    AdvisoryHistory.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    },
  });
});

export const getAdvisoryById = asyncHandler(async (req, res) => {
  const advisory = await AdvisoryHistory.findById(req.params.id).populate('cropId', 'name category season');
  if (!advisory) {
    throw new AppError('Advisory record not found.', 404, 'ADVISORY_NOT_FOUND');
  }

  const isOwner = String(advisory.userId) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('Access denied to this advisory record.', 403, 'FORBIDDEN');
  }

  res.json({
    success: true,
    data: { advisory },
  });
});
