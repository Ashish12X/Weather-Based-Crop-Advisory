import { Router } from 'express';
import { search, getCurrent, getForecast } from '../controllers/weatherController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/search', protect, search);
router.get('/current', protect, getCurrent);
router.get('/forecast', protect, getForecast);

export default router;
