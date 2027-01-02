import { randomBytes, createHmac, timingSafeEqual } from 'node:crypto';
import { getCache } from '@vercel/functions';
import { digest, matchFields, sendMeta } from '../lib/meta.js';

const target = 'https://calendly.com/marouane-speakers-gym/30min';
const root = 'https://www.speakers-gym.com/us';
const ttl = 60 * 60 * 4;

// Make's published EU1 outbound pool. Shared egress alone cannot authorize an event.
// Require a fresh, first-party signed reference with a pending cache entry as well.
const makeEU1 = new Set(['54.75.157.176','54.78.149.203','52.18.144.195']);
function sign(key, ref) {
  return createHmac('sha256', key).update('us-booking:' + ref).digest('hex').slice(0,24);
}
function makeRef(key) {
  const ref = Math.floor(Date.now()/1000).toString(36) + '-' + randomBytes(9).toString('hex');
  return ref + '-' + sign(key, ref);
}
function checkRef(ref, key) {
  if (!key || !ref) return false;
  const [stamp, nonce, mac] = ref.split('-');
  const age = Math.floor(Date.now()/1000) - parseInt(stamp,36);
  return age >= 0 && age <= ttl && timingSafeEqual(Buffer.from(mac), Buffer.from(sign(key, stamp + '-' + nonce)));
}

// Only the standalone Calendly link uses this path. An opaque reference travels
// with the invitee. Never put contact info or ad cookies in the Calendly tag.
export function createCalendly({ env = process.env, cache = () => getCache({ namespace: 'sg-cal' }), deliver = sendMeta } = {}) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'private, no-store');
    if (req.method === 'GET') {
      const url = new URL(target);
      const q = req.query || {};
      for (const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','a1']) {
        if (typeof q[k] === 'string' && q[k]) url.searchParams.set(k, q[k].slice(0, 400));
      }
      if (env.VERCEL_ENV === 'production' && env.SG_CALENDLY_RELAY) {
        const ref = makeRef(env.SG_CALENDLY_RELAY);
        const previous = url.searchParams.get('utm_term');
        url.searchParams.set('utm_term', 'sgus-' + ref + (previous ? '_' + previous : ''));
        const fields = matchFields(req.headers);
        if (req.headers['user-agent']) fields.client_user_agent = req.headers['user-agent'].slice(0, 500);
        try { await cache().set(ref, fields, { ttl }); } catch { /* never block the booking */ }
      }
      res.setHeader('Location', url.toString());
      return res.status(302).end();
    }
    if (req.method !== 'POST') return res.status(405).end();
    if (env.VERCEL_ENV !== 'production' || !makeEU1.has(req.headers["x-real-ip"]))
      return res.status(403).end();
    const { reference, invitee, status, old } = typeof req.body === "string" ? Object.fromEntries(new URLSearchParams(req.body)) : req.body || {};
    const ref = /^sgus-([a-z0-9]{6,9}-[a-f0-9]{18}-[a-f0-9]{24})(?:_|$)/.exec(reference)?.[1];
    if (!checkRef(ref, env.SG_CALENDLY_RELAY)) return res.status(403).end();
    const id = /^https:\/\/api\.calendly\.com\/scheduled_events\/[\w-]+\/invitees\/([a-z0-9-]{8,70})$/i.exec(invitee)?.[1];
    if (!ref || !id || status !== 'active' || old) return res.status(200).json({ ignored: true });
    const event_id = 'sg_booking_' + id;
    let fields;
    try {
      if (await cache().get(event_id)) return res.status(200).json({ duplicate: true });
      fields = await cache().get(ref);
    } catch { return res.status(503).json({ error: "cache_unavailable" }); }
    if (!fields) return res.status(409).json({ error: "booking_reference_expired" });
    try {
      await deliver({
        event_name: 'Schedule', event_id, event_time: Math.floor(Date.now()/1000),
        action_source: 'website', event_source_url: root,
        user_data: { ...fields, external_id: [digest(ref)] },
      });
    } catch {
      console.error('Calendly relay delivery failed', event_id);
      return res.status(503).json({ error: 'delivery_pending' });
    }
    try { await cache().set(event_id, 1, { ttl: 172800 }); await cache().delete(ref); } catch { /* best effort */ }
    return res.status(200).json({ ok: true });
  };
}
export default createCalendly();
