import { PACKAGES } from '../us/packages.js';
import { digest, sendMeta } from './meta.js';

export function paidOrder(session, live) {
  const meta = session?.metadata;
  const pack = meta?.page === 'us' && PACKAGES.find(p => p.id === meta.package);
  if (!pack || session.livemode !== live || !session.id?.startsWith(live ? 'cs_live_' : 'cs_test_') ||
      session.client_reference_id !== 'us_' + pack.id + '_' + pack.hours + 'h' ||
      session.mode !== 'payment' || session.payment_status !== 'paid' ||
      session.currency !== 'usd' || session.amount_total !== pack.price * 100) return null;
  return {
    id: 'sg_us_' + digest(session.id).slice(0, 40),
    value: session.amount_total / 100, currency: 'USD',
    content_name: 'US ' + pack.name, content_ids: [pack.id], content_type: 'product',
  };
}

export function purchaseEvent(session, order, created) {
  const { id, ...custom_data } = order;
  const m = session.metadata;
  const user_data = {};
  for (const name of ['fbp', 'fbc']) {
    if (/^fb\.\d+\.\d+\.[\w.-]{1,230}$/.test(m[name])) user_data[name] = m[name];
  }
  if (/^[0-9a-f]{64}$/.test(m.sg_visitor)) user_data.external_id = [m.sg_visitor];
  const email = session.customer_details?.email;
  if (m.sg_marketing === 'yes' && email) user_data.em = [digest(email.trim().toLowerCase())];
  if (!Object.keys(user_data).length) user_data.external_id = [digest(session.customer || session.id)];
  return {
    event_name: 'Purchase', event_time: created, event_id: id,
    action_source: 'website', event_source_url: 'https://www.speakers-gym.com/us',
    user_data, custom_data,
  };
}

// Read the authoritative session even on retries. Its receipt survives restarts and
// deployments. Concurrent requests share one Meta event ID and Stripe idempotency key.
export async function processPurchase(event, stripe, { live, deliver } = {}) {
  if (!['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type)) return 'ignored';
  const notice = event.data.object;
  const order = paidOrder(notice, live);
  if (!order || live !== event.livemode) return 'ignored';
  const current = await stripe.checkout.sessions.retrieve(notice.id);
  const verified = paidOrder(current, live);
  if (!verified || verified.id !== order.id) return 'ignored';
  if (current.metadata.sg_purchase_sent === verified.id) return 'duplicate';
  // Test sessions can only reach an explicitly isolated sink.
  if (!live && !deliver) return 'ignored';
  await (deliver || sendMeta)(purchaseEvent(current, verified, event.created));
  await stripe.checkout.sessions.update(current.id,
    { metadata: { sg_purchase_sent: verified.id } },
    { idempotencyKey: verified.id });
  return 'processed';
}
