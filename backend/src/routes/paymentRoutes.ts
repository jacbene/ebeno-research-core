// backend/src/routes/paymentRoutes.ts
import { Router } from 'express';
import { createCheckout } from '../controllers/paymentController';
import { authenticate } from '../middleware/auth';
import { createDodoCheckout } from '../controllers/dodoController';
import { createCheckout as createStartbuttonCheckout } from '../controllers/startbuttonController'; // ← AJOUT

const router = Router();

router.post('/checkout', authenticate, createCheckout);
router.post('/checkout/dodo', authenticate, createDodoCheckout);
router.post('/checkout/startbutton', authenticate, createStartbuttonCheckout); // ← AJOUT

export default router;
