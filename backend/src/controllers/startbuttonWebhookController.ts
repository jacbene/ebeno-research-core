// backend/src/controllers/startbuttonWebhookController.ts
/**
 * Webhook Startbutton — vérification HMAC SHA512.
 *
 * ⚠️ IMPORTANT : ce webhook doit recevoir le body en RAW (Buffer),
 * pas en JSON parsé, sinon la signature ne correspondra pas.
 */

import { Request, Response } from 'express';
import crypto from 'crypto';
import { logger } from '../utils/logger';
import { db } from '../db/knex';

const STARTBUTTON_SECRET_KEY = process.env.STARTBUTTON_SECRET_KEY || '';

// ═══════════════════════════════════════════════════════════
// Vérification signature HMAC SHA512
// ═══════════════════════════════════════════════════════════

function verifySignature(rawBody: Buffer, signature: string): boolean {
  if (!STARTBUTTON_SECRET_KEY) {
    logger.error('[startbutton-webhook] STARTBUTTON_SECRET_KEY manquant');
    return false; // fail-closed
  }

  const hash = crypto
    .createHmac('sha512', STARTBUTTON_SECRET_KEY)
    .update(rawBody)
    .digest('hex');

  // Comparaison timing-safe pour éviter les timing attacks
  try {
    return crypto.timingSafeEqual(
      Buffer.from(hash, 'hex'),
      Buffer.from(signature, 'hex'),
    );
  } catch {
    return false;
  }
}

// ═══════════════════════════════════════════════════════════
// Handler
// ═══════════════════════════════════════════════════════════

export const startbuttonWebhook = async (req: Request, res: Response) => {
  try {
    const signature = req.headers['x-startbutton-signature'] as string;
    if (!signature) {
      logger.warn('[startbutton-webhook] Signature manquante');
      return res.status(401).json({ error: 'Signature manquante' });
    }

    // req.body est un Buffer (express.raw)
    const rawBody = req.body as Buffer;
    if (!rawBody || !Buffer.isBuffer(rawBody)) {
      logger.error('[startbutton-webhook] Body non-Buffer (express.json monté avant ?)');
      return res.status(500).json({ error: 'Body invalide' });
    }

    if (!verifySignature(rawBody, signature)) {
      logger.warn('[startbutton-webhook] Signature invalide');
      return res.status(401).json({ error: 'Signature invalide' });
    }

    const event = JSON.parse(rawBody.toString('utf8'));
    logger.info(`[startbutton-webhook] Événement reçu : ${event.event || 'unknown'}`);

    // ═══════════════════════════════════════════════════════
    // Extraction robuste des données (selon doc Startbutton)
    // ═══════════════════════════════════════════════════════
    const data = event.data || {};
    const transaction = data.transaction || data;
    
    // Startbutton peut envoyer la référence sous différentes clés
    const reference = transaction.reference || transaction.userTransactionRef || data.reference;
    const status = (transaction.status || data.status || '').toLowerCase();

    if (!reference) {
      logger.warn('[startbutton-webhook] Pas de référence dans le payload', { event });
      return res.status(200).json({ received: true }); // on ack quand même
    }

    // Chercher le paiement en DB
    const payment = await db('payments').where({ reference }).first();
    if (!payment) {
      logger.warn(`[startbutton-webhook] Paiement inconnu : ${reference}`);
      return res.status(200).json({ received: true }); // idempotent
    }

    // ═══════════════════════════════════════════════════════
    // Traiter les statuts
    // ═══════════════════════════════════════════════════════
    // Startbutton utilise souvent 'verified' ou 'success' ou 'successful'
    if (['verified', 'success', 'successful'].includes(status)) {
      if (payment.status === 'completed') {
        logger.info(`[startbutton-webhook] Paiement ${reference} déjà traité (idempotence)`);
        return res.status(200).json({ received: true });
      }

      // Activer l'abonnement
      await activateSubscription(payment, reference);
      logger.info(`✅ [startbutton-webhook] Paiement ${reference} validé → abonnement activé`);
      
    } else if (['failed', 'abandoned', 'cancelled'].includes(status)) {
      await db('payments')
        .where({ reference })
        .update({ status: 'failed', updatedAt: new Date() });
      logger.info(`❌ [startbutton-webhook] Paiement ${reference} échoué (${status})`);
    } else {
      logger.info(`[startbutton-webhook] Statut intermédiaire '${status}' pour ${reference}`);
    }

    return res.status(200).json({ received: true });
  } catch (err: any) {
    logger.error(`[startbutton-webhook] Erreur : ${err.message}`);
    // Si c'est une erreur de parsing JSON (payload corrompu), on ack quand même pour ne pas boucler
    if (err instanceof SyntaxError) {
       return res.status(200).json({ received: true, warning: 'Payload invalide' });
    }
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

// ═══════════════════════════════════════════════════════════
// Activation abonnement (avec cumul si renouvellement)
// ═══════════════════════════════════════════════════════════

async function activateSubscription(payment: any, reference: string) {
  const now = new Date();

  await db.transaction(async (trx) => {
    // 1. Marquer le paiement comme complété
    await trx('payments')
      .where({ reference })
      .update({
        status: 'completed',
        completedAt: now,
        updatedAt: now,
      });

    // 2. Activer/mettre à jour l'abonnement
    const existing = await trx('subscriptions')
      .where({ userId: payment.userId })
      .first();

    if (existing) {
      // Si l'abonnement est déjà actif et qu'il n'est pas expiré, 
      // on ajoute 1 mois à sa date de fin actuelle (pour ne pas perdre les jours restants)
      let newPeriodEnd = new Date(existing.currentPeriodEnd || now);
      
      if (newPeriodEnd < now) {
        // Si expiré, on repart de la date du jour
        newPeriodEnd = new Date(now);
      }
      
      // Ajout d'un mois
      newPeriodEnd.setMonth(newPeriodEnd.getMonth() + 1);

      await trx('subscriptions')
        .where({ userId: payment.userId })
        .update({
          plan: payment.plan,
          status: 'active',
          currentPeriodEnd: newPeriodEnd,
          updatedAt: now,
        });
    } else {
      // Nouvel abonnement : on part de la date du jour + 1 mois
      const newPeriodEnd = new Date(now);
      newPeriodEnd.setMonth(newPeriodEnd.getMonth() + 1);

      await trx('subscriptions').insert({
        id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        userId: payment.userId,
        plan: payment.plan,
        status: 'active',
        currentPeriodStart: now,
        currentPeriodEnd: newPeriodEnd,
        createdAt: now,
        updatedAt: now,
      });
    }
  });
}
