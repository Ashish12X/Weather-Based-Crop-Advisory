import mongoose from 'mongoose';

const locationSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: '' },
    admin1: { type: String, trim: true, default: '' },
    country: { type: String, trim: true, default: '' },
    latitude: { type: Number, min: -90, max: 90, default: null },
    longitude: { type: Number, min: -180, max: 180, default: null },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false,
    },
    role: {
      type: String,
      enum: ['farmer', 'admin'],
      default: 'farmer',
      index: true,
    },
    location: {
      type: locationSchema,
      default: () => ({}),
    },
    preferredCropId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Crop',
      default: null,
    },
    preferredCropStage: {
      type: String,
      trim: true,
      default: '',
    },
    failedLoginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    location:
      this.location && this.location.latitude !== null && this.location.longitude !== null
        ? {
            name: this.location.name,
            admin1: this.location.admin1,
            country: this.location.country,
            latitude: this.location.latitude,
            longitude: this.location.longitude,
          }
        : null,
    preferredCropId: this.preferredCropId || null,
    preferredCropStage: this.preferredCropStage || '',
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model('User', userSchema);
