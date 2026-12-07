// backend/src/services/startbuttonService.ts
/**
 * Client Startbutton API (paiements Mobile Money / cartes, XAF supporté).
 *
 * Documentation : https://startbutton.gitbook.io/startbutton-product-api
 *
 * Flux :
 *   1. initializeTransaction() → crée la transaction, retourne paymentUrl
 *   2. Client redirigé vers paymentUrl, paie
 *   3. Webhook POST /api/webhooks/startbutton → vérifie signature HMAC SHA512
 *   4. On active l'abonnement
 */

import { logger } from '../utils/logger';

// ═══════════════════════════════════════════════════════════
// Config
// ═══════════════════════════════════════════════════════════

const STARTBUTTON_BASE_URL = process.env.STARTBUTTON_BASE_URL || 'https://api.startbutton.tech';
const STARTBUTTON_PUBLIC_KEY = process.env.STARTBUTTON_PUBLIC_KEY || '';
const STARTBUTTON_SECRET_KEY = process.env.STARTBUTTON_SECRET_KEY || '';

export function isStartbuttonConfigured(): boolean {
  return !!(STARTBUTTON_PUBLIC_KEY && STARTBUTTON_SECRET_KEY);
}

// ═══════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════

export interface StartbuttonInitParams {
  email: string;
  amount: number;           // en unités fractionnaires (XAF : centimes ? voir doc)
  currency: 'XAF' | 'NGN' | 'GHS' | 'KES' | 'ZAR';
  reference: string;        // ton identifiant unique (ex: sub_xxx)
  redirectUrl?: string;
  metadata?: Record<string, any>;
}

export interface StartbuttonInitResponse {
  success: boolean;
  message: string;
  data: string;             // URL de paiement (pay.startbutton.tech/#/{paymentCode})
}

export interface StartbuttonVerifyResponse {
  success: boolean;
  data: {
    status: 'initiated' | 'pending' | 'ongoing' | 'verified' | 'successful' | 'abandoned';
    reference: string;
    amount: number;
    currency: string;
    customerEmail: string;
    // ... autres champs selon la doc
  };
}

// ═══════════════════════════════════════════════════════════
// Initialize transaction
// ═══════════════════════════════════════════════════════════

export async function initializeTransaction(
  params: StartbuttonInitParams,
): Promise<StartbuttonInitResponse> {
  if (!isStartbuttonConfigured()) {
    throw new Error('Startbutton non configuré (STARTBUTTON_PUBLIC_KEY manquant)');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);

  try {
    logger.info(`[startbutton] Init transaction ${params.reference} (${params.amount} ${params.currency})...`);

    const res = await fetch(`${STARTBUTTON_BASE_URL}/transaction/initialize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${STARTBUTTON_PUBLIC_KEY}`,
      },
      body: JSON.stringify({
        email: params.email,
        amount: params.amount,
        currency: params.currency,
        reference: params.reference,
        redirectUrl: params.redirectUrl,
        metadata: params.metadata,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Startbutton HTTP ${res.status}: ${errText.slice(0, 200)}`);
    }

    const data = (await res.json()) as StartbuttonInitResponse;
    logger.info(`✅ [startbutton] Transaction créée : ${data.data}`);
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

// ═══════════════════════════════════════════════════════════
// Verify transaction (optionnel — utile pour confirmer avant d'activer)
// ═══════════════════════════════════════════════════════════

export async function verifyTransaction(reference: string): Promise<StartbuttonVerifyResponse> {
  if (!isStartbuttonConfigured()) {
    throw new Error('Startbutton non configuré');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    const res = await fetch(`${STARTBUTTON_BASE_URL}/transaction/verify/${reference}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${STARTBUTTON_SECRET_KEY}`,
      },
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Startbutton verify HTTP ${res.status}: ${errText.slice(0, 200)}`);
    }

    return (await res.json()) as StartbuttonVerifyResponse;
  } finally {
    clearTimeout(timeout);
  }
}
