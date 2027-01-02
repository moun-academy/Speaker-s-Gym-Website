import { Stripe } from 'stripe';
import { processPurchase } from '../lib/us-orders.js';
import { redisCommand } from './_waitlist-core.js';

export const config = { api: { bodyParser: false } };

async function rawBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

export function createWebhook({ env = process.env, connect = key => new Stripe(key), deliver } = {}) {
  return async function handler(request, response) {
    response.setHeader('Cache-Control', 'private, no-store');
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST');
      return response.status(405).json({ error: 'method_not_allowed' });
    }
    const live = env.VERCEL_ENV === 'production';
    const key = env.STRIPE_SECRET_KEY || '';
    const secret = env.STRIPE_WEBHOOK_SECRET;
    if (!secret || !(live ? /^(sk|rk)_live_/ : /^(sk|rk)_test_/).test(key))
      return response.status(503).json({ error: 'webhook_not_configured' });
    const stripe = connect(key);
    let event;
    try {
      event = stripe.webhooks.constructEvent(await rawBody(request), request.headers['stripe-signature'], secret);
    } catch {
      return response.status(400).json({ error: 'invalid_signature' });
    }
    if (!['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(event.type) || event.livemode !== live) return response.status(200).json({ received: true, result: 'ignored' });
    let result;
    try {
      result = await processPurchase(event, stripe, { live, deliver });
    } catch {
      // Stripe will retry. Do not lose a purchase if Meta or Stripe is temporarily down.
      console.error('US purchase delivery failed', event.id);
      return response.status(503).json({ error: 'delivery_pending' });
    }
    // Preserve the optional order history for other offers without logging buyer data.
    if (live && result !== 'duplicate' && (event.type === 'checkout.session.completed' || result === 'processed')) {
      const s = event.data.object;
      try {
        const command = redisCommand(env);
        if (command) await command(['LPUSH', 'stripe:purchases', JSON.stringify({
          at: new Date().toISOString(), session: s.id, ref: s.client_reference_id || null,
          email: s.customer_details?.email || null, name: s.customer_details?.name || null,
          country: s.customer_details?.address?.country || null,
          amount: s.amount_total != null ? s.amount_total / 100 : null,
          currency: s.currency || null, paid: s.payment_status === 'paid', live,
        })]);
      } catch { console.error('Could not store purchase', event.id); }
    }
    return response.status(200).json({ received: true, result });
  };
}
export default createWebhook();
