# Stripe Payment Integration Guide

## Overview
Your e-commerce platform now uses **Stripe** for real payment processing. This guide explains how to set up and use the Stripe payment system.

## 1. Prerequisites
- Stripe account (free): https://stripe.com
- Test API keys from Stripe Dashboard

## 2. Server Setup

### Step 1: Add Environment Variables to `server/.env`
Copy these variables from your Stripe account:

```env
# Stripe Keys - Get from https://dashboard.stripe.com/apikeys
STRIPE_SECRET_KEY=sk_test_xxxxx_xxxxx_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx_xxxxx_xxxxx
```

### Step 2: Get Your API Keys
1. Go to https://stripe.com/docs/keys
2. In Stripe Dashboard, find "API keys"
3. Copy the **Secret key** (starts with `sk_test_` or `sk_live_`)
4. Add to `server/.env` as `STRIPE_SECRET_KEY`

### Step 3: Set Up Webhook
1. Go to https://dashboard.stripe.com/webhooks
2. Add webhook endpoint: `{YOUR_SERVER_URL}/api/webhooks/stripe`
   - For local dev: Use Stripe CLI to forward webhooks
3. Select events: `payment_intent.succeeded`
4. Copy webhook signing secret and add to `server/.env` as `STRIPE_WEBHOOK_SECRET`

### Setting Up Local Webhooks with Stripe CLI
```bash
# Install Stripe CLI from https://stripe.com/docs/stripe-cli

# Login to your Stripe account
stripe login

# Forward webhooks to your local server
stripe listen --forward-to localhost:5000/api/webhooks/stripe

# Keep this running while testing. It will show your webhook secret
```

## 3. Client Setup

### Add Stripe Public Key to `client/.env`
```env
VITE_STRIPE_PUBLIC_KEY=pk_test_xxxxx_xxxxx_xxxxx
```

Get this from Stripe Dashboard (Publishable key, starts with `pk_test_` or `pk_live_`)

## 4. Payment Flow

### What Happens During Checkout:
1. **Customer enters shipping details** → Validated on frontend
2. **Order created** → Saved in database (status: pending, isPaid: false)
3. **Payment Intent created** → Server communicates with Stripe
4. **Card details submitted** → Securely tokenized by Stripe (NOT stored on your server)
5. **Payment processed** → Stripe confirms payment
6. **Order updated** → Marked as paid in database
7. **Confirmation email** → Sent to customer

### Security Features:
✅ Card data never touches your server  
✅ PCI-DSS compliant (Stripe handles security)  
✅ Webhook verification ensures legitimate payments  
✅ Idempotent payment processing (no double-charges)  

## 5. Testing

### Use Stripe Test Cards:
- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **CVC**: Any 3 digits
- **Expiry**: Any future date (e.g., 12/25)

### Test Payment Flow:
1. Go to checkout page
2. Enter shipping details
3. Use test card: `4242 4242 4242 4242`
4. Complete payment
5. Order should be marked as paid in database

## 6. Admin Dashboard
- View all orders (paid/unpaid status)
- See revenue from paid orders only
- Update order status (processing → shipped → delivered)

## 7. Production Deployment

### Switch to Live Keys:
1. In Stripe Dashboard, toggle from "Test mode" to "Live mode"
2. Copy live keys (start with `sk_live_`, `pk_live_`)
3. Update environment variables:
   ```env
   STRIPE_SECRET_KEY=sk_live_xxxxx_xxxxx_xxxxx
   STRIPE_WEBHOOK_SECRET=whsec_live_xxxxx_xxxxx_xxxxx
   VITE_STRIPE_PUBLIC_KEY=pk_live_xxxxx_xxxxx_xxxxx
   ```
4. Update webhook URL: `{YOUR_PRODUCTION_URL}/api/webhooks/stripe`
5. Test with small real transaction before full launch

## 8. Troubleshooting

### "Payment system not loaded" Error
- Ensure `VITE_STRIPE_PUBLIC_KEY` is set in `client/.env`
- Restart your frontend dev server

### Webhook Not Triggering
- Verify webhook secret in Stripe Dashboard
- Check server logs for webhook errors
- Use Stripe CLI to monitor webhook calls

### "Order not found" During Payment
- Ensure order was created before payment intent
- Check database connection

### Test Card Declined
- Try different test card
- Check Stripe Dashboard for error details
- Ensure CVC/Expiry are valid

## 9. API Endpoints

### Create Payment Intent
```
POST /api/orders/payment-intent
Body: { orderId: "xxx" }
Response: { clientSecret: "pi_xxx", orderId: "xxx" }
```

### Update Order as Paid
```
PUT /api/orders/{orderId}/pay
Body: { id: "pi_xxx", status: "succeeded" }
```

### Webhook Endpoint
```
POST /api/webhooks/stripe
- Automatically updates order when payment succeeds
- Requires valid Stripe webhook signature
```

## 10. Support
- Stripe Docs: https://stripe.com/docs
- Stripe Dashboard: https://dashboard.stripe.com
- Support Email: support@stripe.com
