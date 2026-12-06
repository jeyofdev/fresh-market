import { dirname, join } from 'node:path';

import Stripe from 'stripe';
import { config } from 'dotenv';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

// -----------------------------------------------------------------------------
// Configuration
// -----------------------------------------------------------------------------

const scriptDirectory = dirname(fileURLToPath(import.meta.url));

config({
  path: join(scriptDirectory, '.env'),
});

const PORT = Number(process.env.PORT) || 3001;
const FRONTEND_URL = 'http://localhost:4200';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  throw new Error('STRIPE_SECRET_KEY est manquante.');
}

const stripe = new Stripe(stripeSecretKey);

console.log('[START] Stripe server configuration', {
  port: PORT,
  frontend: FRONTEND_URL,
  stripeKeyConfigured: Boolean(stripeSecretKey),
  stripeKeyType: stripeSecretKey.startsWith('sk_test_')
    ? 'TEST'
    : stripeSecretKey.startsWith('sk_live_')
      ? 'LIVE'
      : 'UNKNOWN',
});

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const log = (requestId, step, data = {}) => {
  console.log(`[${requestId}] ${step}`, data);
};

const sendJson = (res, statusCode, data) => {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': FRONTEND_URL,
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });

  res.end(JSON.stringify(data));
};

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let body = '';

    req.on('data', (chunk) => {
      body += chunk;

      if (body.length > 1_000_000) {
        reject(new Error('Requête trop volumineuse.'));
        req.destroy();
      }
    });

    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch {
        reject(new Error('Corps de requête JSON invalide.'));
      }
    });

    req.on('error', reject);
  });

// -----------------------------------------------------------------------------
// Stripe Customer
// -----------------------------------------------------------------------------

const getOrCreateCustomer = async (data, requestId) => {
  const { customerName, customerEmail } = data;

  log(requestId, 'CUSTOMER - Recherche', {
    customerEmail,
  });

  const customers = await stripe.customers.list({
    email: customerEmail,
    limit: 1,
  });

  if (customers.data.length > 0) {
    log(requestId, 'CUSTOMER - Client existant', {
      customerId: customers.data[0].id,
    });

    return stripe.customers.update(customers.data[0].id, {
      name: customerName,
    });
  }

  log(requestId, 'CUSTOMER - Création');

  return stripe.customers.create({
    name: customerName,
    email: customerEmail,
  });
};

// -----------------------------------------------------------------------------
// Server
// -----------------------------------------------------------------------------

const server = createServer(async (req, res) => {
  const requestId = randomUUID().slice(0, 8);

  const origin = req.headers.origin;

  log(requestId, 'REQUEST', {
    method: req.method,
    url: req.url,
    origin,
  });

  if (origin && origin !== FRONTEND_URL) {
    log(requestId, 'CORS - Origine refusée');

    return sendJson(res, 403, {
      error: 'Origine non autorisée.',
    });
  }

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': FRONTEND_URL,
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });

    return res.end();
  }

  const url = new URL(req.url, `http://localhost:${PORT}`);

  try {
    // -------------------------------------------------------------------------
    // GET /health
    // -------------------------------------------------------------------------

    if (req.method === 'GET' && url.pathname === '/health') {
      log(requestId, 'HEALTH - OK');

      return sendJson(res, 200, {
        status: 'ok',
        service: 'stripe-server',
      });
    }

    // -------------------------------------------------------------------------
    // POST /api/payments/create-intent
    // -------------------------------------------------------------------------

    if (req.method === 'POST' && url.pathname === '/api/payments/create-intent') {
      log(requestId, 'PAYMENT INTENT - Début');

      const data = await readBody(req);

      // Ne jamais afficher de données sensibles complètes.
      log(requestId, 'PAYLOAD reçu', {
        amount: data.amount,
        customerName: Boolean(data.customerName),
        customerEmail: Boolean(data.customerEmail),
        billingName: Boolean(data.billingName),
        billingEmail: Boolean(data.billingEmail),
      });

      const { amount, customerName, customerEmail, billingName, billingEmail } = data;

      // Validation
      if (!Number.isSafeInteger(amount) || amount < 50) {
        log(requestId, 'VALIDATION - Montant invalide', { amount });

        return sendJson(res, 400, {
          error: 'Le montant doit être un entier positif d’au moins 50 centimes.',
        });
      }

      if (
        !customerName?.trim() ||
        !customerEmail?.trim() ||
        !billingName?.trim() ||
        !billingEmail?.trim()
      ) {
        log(requestId, 'VALIDATION - Informations manquantes');

        return sendJson(res, 400, {
          error: 'Les informations client et de facturation sont obligatoires.',
        });
      }

      // Création ou récupération du Customer
      log(requestId, 'CUSTOMER - Début');

      const customer = await getOrCreateCustomer(
        {
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
        },
        requestId,
      );

      log(requestId, 'CUSTOMER - OK', {
        customerId: customer.id,
      });

      // Création du PaymentIntent
      log(requestId, 'PAYMENT INTENT - Création Stripe', {
        amount,
        currency: 'eur',
        customerId: customer.id,
      });

      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: 'eur',
        customer: customer.id,
        receipt_email: billingEmail.trim(),
        description: 'Paiement FreshMarket',

        automatic_payment_methods: {
          enabled: true,
        },

        metadata: {
          customer_name: customerName.trim(),
          customer_email: customerEmail.trim(),
          billing_name: billingName.trim(),
          billing_email: billingEmail.trim(),
        },
      });

      log(requestId, 'PAYMENT INTENT - Créé', {
        paymentIntentId: paymentIntent.id,
        status: paymentIntent.status,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        clientSecretReceived: Boolean(paymentIntent.client_secret),
      });

      return sendJson(res, 200, {
        paymentIntentId: paymentIntent.id,
        clientSecret: paymentIntent.client_secret,
      });
    }

    // -------------------------------------------------------------------------
    // PATCH /api/payments/update-description
    // -------------------------------------------------------------------------

    if (req.method === 'PATCH' && url.pathname === '/api/payments/update-description') {
      log(requestId, 'UPDATE DESCRIPTION - Début');

      const { paymentIntentId, description } = await readBody(req);

      if (!paymentIntentId || !description?.trim()) {
        log(requestId, 'UPDATE DESCRIPTION - Données invalides');

        return sendJson(res, 400, {
          error: 'paymentIntentId et description sont obligatoires.',
        });
      }

      const paymentIntent = await stripe.paymentIntents.update(paymentIntentId, {
        description: description.trim(),
      });

      log(requestId, 'UPDATE DESCRIPTION - OK', {
        paymentIntentId: paymentIntent.id,
        status: paymentIntent.status,
      });

      return sendJson(res, 200, {
        success: true,
        paymentIntentId: paymentIntent.id,
        description: paymentIntent.description,
      });
    }

    log(requestId, 'ROUTE - Introuvable');

    return sendJson(res, 404, {
      error: 'Route introuvable.',
    });
  } catch (error) {
    console.error(`[${requestId}] STRIPE ERROR`, {
      message: error.message,
      type: error.type,
      code: error.code,
      declineCode: error.decline_code,
      statusCode: error.statusCode,
      requestId: error.requestId,
    });

    return sendJson(res, error.statusCode || 500, {
      error: error.message || 'Une erreur est survenue.',
      code: error.code || null,
      type: error.type || null,
    });
  }
});

// -----------------------------------------------------------------------------
// Start
// -----------------------------------------------------------------------------

server.listen(PORT, () => {
  console.log(`Stripe server running: http://localhost:${PORT}`);
});
