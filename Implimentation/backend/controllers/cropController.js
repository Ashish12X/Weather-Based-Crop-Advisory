import { Crop } from '../models/Crop.js';
import { AppError, asyncHandler } from '../utils/errors.js';

export const getCrops = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.includeInactive !== 'true') {
    filter.isActive = true;
  }
  if (req.query.category) {
    filter.category = String(req.query.category).trim();
  }
  if (req.query.search) {
    filter.name = { $regex: String(req.query.search).trim(), $options: 'i' };
  }

  const crops = await Crop.find(filter).sort({ name: 1 });
  res.json({
    success: true,
    data: {
      count: crops.length,
      crops,
    },
  });
});

export const getCropById = asyncHandler(async (req, res) => {
  const crop = await Crop.findById(req.params.id);
  if (!crop) {
    throw new AppError('Crop not found.', 404, 'CROP_NOT_FOUND');
  }
  res.json({
    success: true,
    data: { crop },
  });
});
