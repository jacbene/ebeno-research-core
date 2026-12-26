// backend/src/routes/webhookRoutes.ts
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  listWebhooks,
  createWebhook,
  updateWebhook,
  deleteWebhook,
  testWebhookHandler,
  listDeliveries,
  listEvents,
} from '../controllers/webhookController';

import { startbuttonWebhook } from '../controllers/startbuttonWebhookController';

const router = Router();

// ✅ Webhook Startbutton
router.post('/startbutton', startbuttonWebhook);

// ❌ Webhook Paddle — RETIRÉ (v3.7.2, 17 décembre 2026)
// Répond 410 Gone pour informer les anciens clients Paddle que l'endpoint est retiré.
// Paddle a été remplacé par Startbutton pour les paiements par carte.
// Ne pas réactiver sans revoir le flux de paiement complet.
router.post('/paddle', (_req, res) => {
  res.status(410).json({
    success: false,
    error: 'Paddle webhooks retired',
    message: 'Ebeno no longer uses Paddle for payments since v3.7.2 (17 Dec 2026). This endpoint is retired.',
    retiredAt: '2026-12-17',
    alternative: 'Startbutton (card payments) — /api/webhooks/startbutton',
  });
});

// ============================================================================
// ROUTES EXISTANTES (WEBHOOKS UTILISATEURS)
// ============================================================================

// ✅ Public (pour le frontend)
router.get('/events', listEvents);

// ✅ Protégées
router.get('/', authenticate, listWebhooks);
router.post('/', authenticate, createWebhook);
router.put('/:id', authenticate, updateWebhook);
router.delete('/:id', authenticate, deleteWebhook);
router.post('/:id/test', authenticate, testWebhookHandler);
router.get('/:id/deliveries', authenticate, listDeliveries);

export default router;
