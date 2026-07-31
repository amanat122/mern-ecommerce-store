import Stripe from 'stripe';

let stripe = null;
let stripeWebhookSecret = null;

// Initialize Stripe only if valid API key is provided
if (process.env.STRIPE_SECRET_KEY && !process.env.STRIPE_SECRET_KEY.includes('YOUR_')) {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2025-01-27.acpi',
  });
  stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  console.log('[stripe] Initialized with API key');
} else {
  console.warn('[stripe] ⚠️ STRIPE_SECRET_KEY not configured in .env - payments will be disabled');
}

export { stripe, stripeWebhookSecret };
