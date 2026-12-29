import { Router } from 'express';
import {
  getDashboardStats,
  getUsers,
  getUserById,
  getAllCropsAdmin,
  createCrop,
  updateCrop,
  deleteCrop,
  getRules,
  createRule,
  updateRule,
  deleteRule,
  getAllAdvisoryHistory,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.get('/users/:id', getUserById);

router.get('/crops', getAllCropsAdmin);
router.post('/crops', createCrop);
router.put('/crops/:id', updateCrop);
router.delete('/crops/:id', deleteCrop);

router.get('/rules', getRules);
router.post('/rules', createRule);
router.put('/rules/:id', updateRule);
router.delete('/rules/:id', deleteRule);

router.get('/history', getAllAdvisoryHistory);

export default router;
