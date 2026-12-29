import mongoose from 'mongoose';

const suitableWeatherSchema = new mongoose.Schema(
  {
    tempMin: { type: Number, default: 15 },
    tempMax: { type: Number, default: 35 },
    humidityMin: { type: Number, default: 40 },
    humidityMax: { type: Number, default: 80 },
    windMax: { type: Number, default: 20 },
    rainfallNote: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const cropSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Crop name is required'],
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: 60,
      index: true,
    },
    category: {
      type: String,
      enum: ['Cereal', 'Cash Crop', 'Vegetable', 'Oilseed', 'Pulse', 'Fruit', 'Other'],
      default: 'Cereal',
    },
    season: {
      type: String,
      trim: true,
      default: 'All Season',
    },
    description: {
      type: String,
      required: [true, 'Crop description is required'],
      trim: true,
    },
    growthStages: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one growth stage is required',
      },
    },
    suitableWeatherInformation: {
      type: suitableWeatherSchema,
      default: () => ({}),
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

export const Crop = mongoose.model('Crop', cropSchema);
