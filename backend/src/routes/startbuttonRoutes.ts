import { Router } from 'express';
import { createCheckout } from '../controllers/startbuttonController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/checkout', authenticate, createCheckout);

export default router;

