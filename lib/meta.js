import { createHash } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

const PIXEL = '952702819397221';
export const digest = value => createHash('sha256').update(value).digest('hex');

// Only first-party browser attribution, never raw customer details or checkout URLs.
export function matchFields(headers = {}) {
  const values = {};
  for (const pair of String(headers.cookie || '').split(';')) {
    const [, name, raw] = pair.trim().match(/^_(fbp|fbc)=(fb\.\d+\.\d+\.[\w.-]+)$/) || [];
    if (name && raw.length <= 255) values[name] = raw;
  }
  return values;
}

export async function sendMeta(event, { env = process.env, post = fetch, wait = sleep } = {}) {
  if (env.VERCEL_ENV && env.VERCEL_ENV !== 'production') throw Error('non_production');
  if (!env.META_CONVERSIONS_API_TOKEN) throw Error('meta_not_configured');
  const version = env.META_GRAPH_API_VERSION || 'v26.0';
  if (!/^v\d+\.\d+$/.test(version)) throw Error('invalid_meta_version');
  const payload = JSON.stringify({ data: [event] });
  const url = 'https://graph.facebook.com/' + version + '/' + PIXEL + '/events';
  const headers = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + env.META_CONVERSIONS_API_TOKEN };
  // Do not change the event ID or event time when a response is lost.
  for (let i = 0; i < 3; i++) {
    if (i) await wait(i * 250);
    let response, body;
    try {
      response = await post(url, { method: 'POST', headers, body: payload, signal: AbortSignal.timeout(3500) });
      body = await response.json();
    } catch { continue; }
    if (response.ok && body.events_received === 1) return { events_received: 1 };
    if (!response.ok && response.status < 500 && ![408, 429].includes(response.status) && !body.error?.is_transient) {
      console.error('Meta rejected event', event.event_name, response.status, body.error?.code);
      break;
    }
  }
  throw Error('meta_delivery_failed');
}
