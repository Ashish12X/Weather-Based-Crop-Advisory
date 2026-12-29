import mongoose from 'mongoose';

const triggeredRuleSchema = new mongoose.Schema(
  {
    ruleId: { type: String, required: true },
    title: { type: String, required: true },
    conditionDetected: { type: String, required: true },
    recommendedAction: { type: String, required: true },
    reason: { type: String, required: true },
    severity: {
      type: String,
      enum: ['Low', 'Moderate', 'High'],
      required: true,
    },
    thresholdSummary: { type: String, default: '' },
    measuredValueSummary: { type: String, default: '' },
  },
  { _id: false }
);

const advisoryHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    cropId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Crop',
      required: true,
      index: true,
    },
    cropName: {
      type: String,
      required: true,
      trim: true,
    },
    cropStage: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      name: { type: String, required: true, trim: true },
      admin1: { type: String, trim: true, default: '' },
      country: { type: String, trim: true, default: '' },
      latitude: { type: Number, required: true },
      longitude: { type: Number, required: true },
    },
    weatherAvailable: {
      type: Boolean,
      required: true,
      default: true,
    },
    weatherSnapshot: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    triggeredRules: {
      type: [triggeredRuleSchema],
      default: [],
    },
    recommendations: {
      type: [String],
      default: [],
    },
    overallSeverity: {
      type: String,
      enum: ['Low', 'Moderate', 'High'],
      default: 'Low',
    },
    summary: {
      type: String,
      default: '',
    },
    disclaimer: {
      type: String,
      required: true,
    },
    generatedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    versionKey: false,
  }
);

advisoryHistorySchema.index({ userId: 1, generatedAt: -1 });

export const AdvisoryHistory = mongoose.model('AdvisoryHistory', advisoryHistorySchema);
