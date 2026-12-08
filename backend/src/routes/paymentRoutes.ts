// backend/src/routes/paymentRoutes.ts
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { createCheckout as createStartbuttonCheckout } from '../controllers/startbuttonController';

const router = Router();

// Route unique de paiement (Startbutton)
router.post('/checkout/startbutton', authenticate, createStartbuttonCheckout);

export default router;
