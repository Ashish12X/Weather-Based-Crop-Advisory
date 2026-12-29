import { User } from '../models/User.js';
import { Crop } from '../models/Crop.js';
import { AdvisoryRule } from '../models/AdvisoryRule.js';
import { AdvisoryHistory } from '../models/AdvisoryHistory.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { validateCropInput, validateRuleInput } from '../utils/validators.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalFarmers,
    totalCrops,
    activeCrops,
    totalRules,
    activeRules,
    totalAdvisories,
    recentUsers,
    recentAdvisories,
  ] = await Promise.all([
    User.countDocuments({ role: 'farmer' }),
    Crop.countDocuments(),
    Crop.countDocuments({ isActive: true }),
    AdvisoryRule.countDocuments(),
    AdvisoryRule.countDocuments({ isActive: true }),
    AdvisoryHistory.countDocuments(),
    User.find({ role: 'farmer' })
      .sort({ createdAt: -1 })
      .limit(6)
      .select('name email role location preferredCropStage createdAt'),
    AdvisoryHistory.find()
      .sort({ generatedAt: -1 })
      .limit(6)
      .populate('userId', 'name email'),
  ]);

  res.json({
    success: true,
    data: {
      stats: {
        totalFarmers,
        totalCrops,
        activeCrops,
        totalRules,
        activeRules,
        totalAdvisories,
      },
      recentUsers: recentUsers.map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        location: u.location?.name || 'Not set',
        preferredCropStage: u.preferredCropStage || '',
        createdAt: u.createdAt,
      })),
      recentAdvisories,
    },
  });
});

export const getUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) {
    filter.role = req.query.role;
  } else {
    filter.role = 'farmer';
  }
  if (req.query.search) {
    const q = String(req.query.search).trim();
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } },
    ];
  }

  const users = await User.find(filter)
    .populate('preferredCropId', 'name')
    .sort({ createdAt: -1 });

  const counts = await AdvisoryHistory.aggregate([
    { $group: { _id: '$userId', count: { $sum: 1 }, lastAt: { $max: '$generatedAt' } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c]));

  res.json({
    success: true,
    data: {
      count: users.length,
      users: users.map((u) => {
        const stats = countMap.get(String(u._id));
        return {
          ...u.toSafeJSON(),
          preferredCropName: u.preferredCropId?.name || null,
          advisoryCount: stats?.count || 0,
          lastAdvisoryAt: stats?.lastAt || null,
        };
      }),
    },
  });
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).populate('preferredCropId', 'name category');
  if (!user) {
    throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
  }

  const advisories = await AdvisoryHistory.find({ userId: user._id })
    .sort({ generatedAt: -1 })
    .limit(20);

  res.json({
    success: true,
    data: {
      user: {
        ...user.toSafeJSON(),
        preferredCropName: user.preferredCropId?.name || null,
      },
      advisories,
    },
  });
});

export const getAllCropsAdmin = asyncHandler(async (_req, res) => {
  const crops = await Crop.find().sort({ name: 1 });
  res.json({
    success: true,
    data: { count: crops.length, crops },
  });
});

export const createCrop = asyncHandler(async (req, res) => {
  const { valid, errors } = validateCropInput(req.body);
  if (!valid) {
    throw new AppError('Invalid crop information.', 400, 'VALIDATION_ERROR', errors);
  }

  const crop = await Crop.create({
    name: req.body.name.trim(),
    category: req.body.category || 'Cereal',
    season: req.body.season || 'All Season',
    description: req.body.description.trim(),
    growthStages: req.body.growthStages.map((s) => s.trim()),
    suitableWeatherInformation: req.body.suitableWeatherInformation || {},
    isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
  });

  res.status(201).json({
    success: true,
    message: 'Crop created successfully.',
    data: { crop },
  });
});

export const updateCrop = asyncHandler(async (req, res) => {
  const { valid, errors } = validateCropInput(req.body, { isUpdate: true });
  if (!valid) {
    throw new AppError('Invalid crop update data.', 400, 'VALIDATION_ERROR', errors);
  }

  const crop = await Crop.findById(req.params.id);
  if (!crop) {
    throw new AppError('Crop not found.', 404, 'CROP_NOT_FOUND');
  }

  if (req.body.name !== undefined) crop.name = req.body.name.trim();
  if (req.body.category !== undefined) crop.category = req.body.category;
  if (req.body.season !== undefined) crop.season = req.body.season.trim();
  if (req.body.description !== undefined) crop.description = req.body.description.trim();
  if (req.body.growthStages !== undefined) {
    crop.growthStages = req.body.growthStages.map((s) => s.trim());
  }
  if (req.body.suitableWeatherInformation !== undefined) {
    crop.suitableWeatherInformation = {
      ...crop.suitableWeatherInformation?.toObject?.(),
      ...req.body.suitableWeatherInformation,
    };
  }
  if (req.body.isActive !== undefined) crop.isActive = Boolean(req.body.isActive);

  await crop.save();

  res.json({
    success: true,
    message: 'Crop updated successfully.',
    data: { crop },
  });
});

export const deleteCrop = asyncHandler(async (req, res) => {
  const crop = await Crop.findById(req.params.id);
  if (!crop) {
    throw new AppError('Crop not found.', 404, 'CROP_NOT_FOUND');
  }

  const historyCount = await AdvisoryHistory.countDocuments({ cropId: crop._id });
  if (historyCount > 0) {
    crop.isActive = false;
    await crop.save();
    return res.json({
      success: true,
      message: `${crop.name} has ${historyCount} historical advisory record${historyCount > 1 ? 's' : ''}, so it was safely deactivated instead of permanently deleted.`,
      data: { deleted: false, deactivated: true, crop },
    });
  }

  await crop.deleteOne();
  return res.json({
    success: true,
    message: `${crop.name} was deleted successfully.`,
    data: { deleted: true, deactivated: false, id: crop._id },
  });
});

export const getRules = asyncHandler(async (_req, res) => {
  const rules = await AdvisoryRule.find().sort({ ruleId: 1 });
  res.json({
    success: true,
    data: { count: rules.length, rules },
  });
});

export const createRule = asyncHandler(async (req, res) => {
  const { valid, errors } = validateRuleInput(req.body);
  if (!valid) {
    throw new AppError('Invalid advisory rule data.', 400, 'VALIDATION_ERROR', errors);
  }

  const rule = await AdvisoryRule.create({
    ruleId: req.body.ruleId.trim().toUpperCase(),
    title: req.body.title.trim(),
    description: req.body.description.trim(),
    condition: {
      type: req.body.condition.type || 'threshold',
      field: req.body.condition.field || '',
      operator: req.body.condition.operator || '',
      secondaryField: req.body.condition.secondaryField || '',
      secondaryOperator: req.body.condition.secondaryOperator || '',
      combinator: req.body.condition.combinator || 'AND',
      label: req.body.condition.label || '',
    },
    threshold: {
      value:
        req.body.threshold?.value !== undefined && req.body.threshold?.value !== '' && req.body.threshold?.value !== null
          ? Number(req.body.threshold.value)
          : null,
      unit: req.body.threshold?.unit || '',
      secondaryValue:
        req.body.threshold?.secondaryValue !== undefined &&
        req.body.threshold?.secondaryValue !== '' &&
        req.body.threshold?.secondaryValue !== null
          ? Number(req.body.threshold.secondaryValue)
          : null,
      secondaryUnit: req.body.threshold?.secondaryUnit || '',
    },
    recommendation: req.body.recommendation.trim(),
    severity: req.body.severity,
    applicableCrops: Array.isArray(req.body.applicableCrops)
      ? req.body.applicableCrops.map((c) => c.trim()).filter(Boolean)
      : [],
    applicableStages: Array.isArray(req.body.applicableStages)
      ? req.body.applicableStages.map((s) => s.trim()).filter(Boolean)
      : [],
    isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
    isSystemRule: false,
  });

  res.status(201).json({
    success: true,
    message: `Advisory rule ${rule.ruleId} created successfully.`,
    data: { rule },
  });
});

export const updateRule = asyncHandler(async (req, res) => {
  const { valid, errors } = validateRuleInput(req.body, { isUpdate: true });
  if (!valid) {
    throw new AppError('Invalid rule update data.', 400, 'VALIDATION_ERROR', errors);
  }

  const rule = await AdvisoryRule.findById(req.params.id);
  if (!rule) {
    throw new AppError('Advisory rule not found.', 404, 'RULE_NOT_FOUND');
  }

  if (req.body.title !== undefined) rule.title = req.body.title.trim();
  if (req.body.description !== undefined) rule.description = req.body.description.trim();
  if (req.body.recommendation !== undefined) rule.recommendation = req.body.recommendation.trim();
  if (req.body.severity !== undefined) rule.severity = req.body.severity;
  if (req.body.isActive !== undefined) rule.isActive = Boolean(req.body.isActive);
  if (req.body.applicableCrops !== undefined && Array.isArray(req.body.applicableCrops)) {
    rule.applicableCrops = req.body.applicableCrops.map((c) => c.trim()).filter(Boolean);
  }
  if (req.body.applicableStages !== undefined && Array.isArray(req.body.applicableStages)) {
    rule.applicableStages = req.body.applicableStages.map((s) => s.trim()).filter(Boolean);
  }

  if (req.body.condition !== undefined) {
    rule.condition = {
      ...rule.condition?.toObject?.(),
      ...req.body.condition,
    };
  }

  if (req.body.threshold !== undefined) {
    const nextThreshold = { ...rule.threshold?.toObject?.() };
    if (req.body.threshold.value !== undefined) {
      nextThreshold.value =
        req.body.threshold.value === null || req.body.threshold.value === ''
          ? null
          : Number(req.body.threshold.value);
    }
    if (req.body.threshold.unit !== undefined) {
      nextThreshold.unit = req.body.threshold.unit;
    }
    if (req.body.threshold.secondaryValue !== undefined) {
      nextThreshold.secondaryValue =
        req.body.threshold.secondaryValue === null || req.body.threshold.secondaryValue === ''
          ? null
          : Number(req.body.threshold.secondaryValue);
    }
    if (req.body.threshold.secondaryUnit !== undefined) {
      nextThreshold.secondaryUnit = req.body.threshold.secondaryUnit;
    }
    rule.threshold = nextThreshold;
  }

  await rule.save();

  res.json({
    success: true,
    message: `Advisory rule ${rule.ruleId} updated successfully.`,
    data: { rule },
  });
});

export const deleteRule = asyncHandler(async (req, res) => {
  const rule = await AdvisoryRule.findById(req.params.id);
  if (!rule) {
    throw new AppError('Advisory rule not found.', 404, 'RULE_NOT_FOUND');
  }

  if (rule.isSystemRule) {
    throw new AppError(
      `System rule ${rule.ruleId} cannot be permanently deleted. You can deactivate it instead.`,
      400,
      'SYSTEM_RULE_PROTECTED'
    );
  }

  await rule.deleteOne();
  res.json({
    success: true,
    message: `Advisory rule ${rule.ruleId} deleted successfully.`,
    data: { deleted: true, id: rule._id },
  });
});

export const getAllAdvisoryHistory = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 25, 1), 100);
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.severity) {
    filter.overallSeverity = req.query.severity;
  }
  if (req.query.cropName) {
    filter.cropName = { $regex: String(req.query.cropName).trim(), $options: 'i' };
  }

  const [items, total] = await Promise.all([
    AdvisoryHistory.find(filter)
      .populate('userId', 'name email')
      .sort({ generatedAt: -1 })
      .skip(skip)
      .limit(limit),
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
