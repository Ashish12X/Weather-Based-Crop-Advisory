import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Crop } from '../models/Crop.js';
import { signToken } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import {
  validateRegistration,
  validateLogin,
  validateLocationInput,
} from '../utils/validators.js';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 10 * 60 * 1000;

export const register = asyncHandler(async (req, res) => {
  const { valid, errors, sanitized } = validateRegistration(req.body);
  if (!valid) {
    throw new AppError('Please fix the highlighted registration fields.', 400, 'VALIDATION_ERROR', errors);
  }

  const existing = await User.findOne({ email: sanitized.email });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409, 'EMAIL_EXISTS', {
      email: 'Email is already registered.',
    });
  }

  const passwordHash = await bcrypt.hash(sanitized.password, 10);
  const user = await User.create({
    name: sanitized.name,
    email: sanitized.email,
    passwordHash,
    role: 'farmer',
  });

  const token = signToken(user);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: {
      token,
      user: user.toSafeJSON(),
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { valid, errors, sanitized } = validateLogin(req.body);
  if (!valid) {
    throw new AppError('Please enter valid login credentials.', 400, 'VALIDATION_ERROR', errors);
  }

  const user = await User.findOne({ email: sanitized.email }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  if (user.lockUntil && user.lockUntil.getTime() > Date.now()) {
    const minutesLeft = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000);
    throw new AppError(
      `Account temporarily locked due to repeated failed login attempts. Try again in ${minutesLeft} minute${minutesLeft > 1 ? 's' : ''}.`,
      423,
      'ACCOUNT_LOCKED'
    );
  }

  const isMatch = await bcrypt.compare(sanitized.password, user.passwordHash);
  if (!isMatch) {
    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
    if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
      user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
    }
    await user.save();
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  if (user.failedLoginAttempts > 0 || user.lockUntil) {
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    await user.save();
  }

  const expectedRole = req.body?.expectedRole;
  if (expectedRole === 'admin' && user.role !== 'admin') {
    throw new AppError(
      'This login portal is restricted to administrators.',
      403,
      'ADMIN_ROLE_REQUIRED'
    );
  }

  const token = signToken(user);

  res.json({
    success: true,
    message: 'Login successful.',
    data: {
      token,
      user: user.toSafeJSON(),
    },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      user: req.user.toSafeJSON(),
    },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new AppError('User account not found.', 404, 'NOT_FOUND');
  }

  if (req.body.name !== undefined) {
    const trimmed = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    if (trimmed.length < 2 || trimmed.length > 80) {
      throw new AppError('Full name must be between 2 and 80 characters.', 400, 'VALIDATION_ERROR', {
        name: 'Full name must be between 2 and 80 characters.',
      });
    }
    user.name = trimmed;
  }

  if (req.body.location !== undefined) {
    const locCheck = validateLocationInput(req.body.location);
    if (!locCheck.valid) {
      throw new AppError('Invalid location data provided.', 400, 'VALIDATION_ERROR', locCheck.errors);
    }
    user.location = locCheck.sanitized;
  }

  if (req.body.preferredCropId !== undefined) {
    if (req.body.preferredCropId === null || req.body.preferredCropId === '') {
      user.preferredCropId = null;
      user.preferredCropStage = '';
    } else {
      const crop = await Crop.findById(req.body.preferredCropId);
      if (!crop) {
        throw new AppError('Selected crop does not exist.', 404, 'CROP_NOT_FOUND');
      }
      user.preferredCropId = crop._id;
      if (req.body.preferredCropStage) {
        if (!crop.growthStages.includes(req.body.preferredCropStage)) {
          throw new AppError(
            `Growth stage "${req.body.preferredCropStage}" is not valid for ${crop.name}.`,
            400,
            'INVALID_CROP_STAGE'
          );
        }
        user.preferredCropStage = req.body.preferredCropStage;
      } else if (!crop.growthStages.includes(user.preferredCropStage)) {
        user.preferredCropStage = crop.growthStages[0] || '';
      }
    }
  } else if (req.body.preferredCropStage !== undefined) {
    user.preferredCropStage = String(req.body.preferredCropStage || '').trim();
  }

  await user.save();

  res.json({
    success: true,
    message: 'Profile preferences updated successfully.',
    data: {
      user: user.toSafeJSON(),
    },
  });
});
