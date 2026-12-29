import mongoose from 'mongoose';

const conditionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['threshold', 'data_unavailable'],
      default: 'threshold',
    },
    field: {
      type: String,
      trim: true,
      default: '',
    },
    operator: {
      type: String,
      enum: ['gte', 'gt', 'lte', 'lt', 'eq', 'neq', ''],
      default: '',
    },
    secondaryField: {
      type: String,
      trim: true,
      default: '',
    },
    secondaryOperator: {
      type: String,
      enum: ['gte', 'gt', 'lte', 'lt', 'eq', 'neq', ''],
      default: '',
    },
    combinator: {
      type: String,
      enum: ['AND', 'OR'],
      default: 'AND',
    },
    label: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { _id: false }
);

const thresholdSchema = new mongoose.Schema(
  {
    value: { type: Number, default: null },
    unit: { type: String, trim: true, default: '' },
    secondaryValue: { type: Number, default: null },
    secondaryUnit: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const advisoryRuleSchema = new mongoose.Schema(
  {
    ruleId: {
      type: String,
      required: [true, 'Rule ID is required'],
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Rule title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Rule description is required'],
      trim: true,
    },
    condition: {
      type: conditionSchema,
      required: true,
    },
    threshold: {
      type: thresholdSchema,
      default: () => ({}),
    },
    recommendation: {
      type: String,
      required: [true, 'Rule recommendation is required'],
      trim: true,
    },
    severity: {
      type: String,
      enum: ['Low', 'Moderate', 'High'],
      default: 'Moderate',
    },
    applicableCrops: {
      type: [String],
      default: [],
    },
    applicableStages: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isSystemRule: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

export const AdvisoryRule = mongoose.model('AdvisoryRule', advisoryRuleSchema);
