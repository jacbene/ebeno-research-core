// backend/src/controllers/startbuttonController.ts
import { Request, Response } from 'express';
import { logger } from '../utils/logger';
import { db } from '../db/knex';
import { initializeTransaction, isStartbuttonConfigured } from '../services/startbuttonService';

const genId = () => `pay-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export const createCheckout = async (req: Request, res: Response) => {
  try {
    if (!isStartbuttonConfigured()) {
      return res.status(503).json({ error: 'Paiement Startbutton non configuré' });
    }

    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ error: 'Non authentifié' });

    const { plan = 'pro' } = req.body;
    if (!['pro', 'institution'].includes(plan)) {
      return res.status(400).json({ error: 'Plan invalide' });
    }

    const user = await db('users').where({ id: userId }).first();
    if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });

    // Prix en XAF (à ajuster selon ta grille)
    const pricesXAF: Record<string, number> = {
      pro: 500000,          // 5000 XAF = 500000 centimes (si API attend centimes)
      institution: 5000000, // 50000 XAF
    };
    const amount = pricesXAF[plan];

    const reference = genId();

    // Créer le paiement en DB (status pending)
    await db('payments').insert({
      id: reference,
      userId,
      plan,
      amount,
      currency: 'XAF',
      provider: 'startbutton',
      reference,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Init transaction Startbutton
    const result = await initializeTransaction({
      email: user.email,
      amount,
      currency: 'XAF',
      reference,
      redirectUrl: `${process.env.FRONTEND_URL}/payment/success?ref=${reference}`,
      metadata: { userId, plan },
    });

    logger.info(`[startbutton] Checkout créé pour ${userId} (${plan}) → ${reference}`);

    return res.json({
      success: true,
      paymentUrl: result.data,
      reference,
    });
  } catch (err: any) {
    logger.error(`[startbutton] createCheckout : ${err.message}`);
    return res.status(500).json({ error: 'Erreur lors de la création du paiement' });
  }
};
