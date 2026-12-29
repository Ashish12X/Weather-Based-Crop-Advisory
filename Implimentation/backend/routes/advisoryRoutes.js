import { Router } from 'express';
import {
  generateAdvisory,
  getHistory,
  getAdvisoryById,
} from '../controllers/advisoryController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.post('/generate', generateAdvisory);
router.get('/history', getHistory);
router.get('/:id', getAdvisoryById);

export default router;
