import { Stripe } from "stripe";
import { randomUUID } from "node:crypto";
import { matchFields, digest } from "../lib/meta.js";
import { paidOrder } from "../lib/us-orders.js";
import { PACKAGES } from "../us/packages.js";

/* Direct purchase for the /us page only.
   POST (a plain form on the page) opens Stripe's own payment page for one US package.
   GET ?session_id=... tells the confirmation screen whether Stripe really received the payment.
   Prices come from us/packages.js on the server, so a visitor cannot change the amount. */

const SESSION_ID = /^cs_(test|live)_[A-Za-z0-9]{10,200}$/;
const TRACKING = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

function readBody(body) {
  if (!body) return {};
  if (typeof body === "string") return Object.fromEntries(new URLSearchParams(body));
  return body;
}

// Preview deployments must never take real money, even if a live key is set there by mistake.
export function stripeKey(env) {
  const key = env.STRIPE_SECRET_KEY || "";
  const valid = env.VERCEL_ENV === "production" ? /^(sk|rk)_live_/ : /^(sk|rk)_test_/;
  if (!valid.test(key)) return null;
  return key;
}

/* The look of the US payment page only. The Stripe account's own branding and other checkouts stay as they are. */
const LOGO = "https://www.speakers-gym.com/Logo.png";
const BRANDING = {
  display_name: "The Speaker's Gym",
  // An icon keeps the name beside it. A `logo` would replace the name and shrink to 28px.
  icon: { type: "url", url: LOGO },
  background_color: "#111111",
  button_color: "#d9c06f",
  border_style: "rounded",
};

// A problem with the logo or colors must never stop a sale: try once more with Stripe's plain look.
async function createSession(stripe, params) {
  try {
    return await stripe.checkout.sessions.create({ ...params, branding_settings: BRANDING });
  } catch (error) {
    if (error.type !== "StripeInvalidRequestError") throw error;
    console.error("US checkout branding was refused:", error.message);
    return stripe.checkout.sessions.create(params);
  }
}

export function sessionParams(pack, body, origin) {
  const metadata = { page: "us", package: pack.id, hours: String(pack.hours) };
  for (const key of TRACKING) {
    const value = String(body[key] || "").replace(/[^\w .:|-]/g, "").slice(0, 100);
    if (value) metadata[key] = value;
  }
  return {
    mode: "payment",
    submit_type: "pay",
    line_items: [{
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: pack.price * 100,
        product_data: {
          name: `${pack.name}: ${pack.hours} hours of private coaching`,
          description: "Live, online and 1-on-1 with Marouane Al Mandri. Includes personal feedback, plus the Speaker's Gym app, community, MOUN Academy course and your own portal while you are enrolled.",
          images: [LOGO],
        },
      },
    }],
    client_reference_id: `us_${pack.id}_${pack.hours}h`,
    metadata,
    payment_intent_data: { description: `US page: ${pack.name}, ${pack.hours} hours`, metadata },
    custom_text: { submit: { message: "After you pay, you and Marouane agree on your session times by email." } },
    success_url: `${origin}/us?paid={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/us#packages`,
  };
}

export function createHandler({ env = process.env, connect = (key) => new Stripe(key) } = {}) {
  return async function handler(request, response) {
    response.setHeader("Cache-Control", "private, no-store");
    const key = stripeKey(env);

    const live = env.VERCEL_ENV === "production";
    if (request.method === "GET") {
      const id = String(request.query?.session_id || "");
      if (!SESSION_ID.test(id) || !id.startsWith(live ? "cs_live_" : "cs_test_")) return response.status(400).json({ paid: false, error: "invalid_session" });
      if (!key) return response.status(500).json({ paid: false, error: "stripe_not_configured" });
      try {
        const session = await connect(key).checkout.sessions.retrieve(id);
        const pack = session.metadata?.page === "us" && PACKAGES.find((p) => p.id === session.metadata.package);
        if (!pack) return response.status(404).json({ paid: false, error: "not_found" });
        const order = paidOrder(session, live);
        if (session.id !== id || session.livemode !== live) return response.status(404).json({ paid: false, error: "not_found" });
        return response.status(200).json({ paid: Boolean(order), package: pack.id, order, live, created: session.created });
      } catch (error) {
        console.error("US checkout lookup failed", error.code);
        return response.status(502).json({ paid: false, error: "lookup_failed" });
      }
    }

    if (request.method !== "POST") {
      response.setHeader("Allow", "GET, POST");
      return response.status(405).json({ error: "method_not_allowed" });
    }

    const go = (url) => {
      response.setHeader("Location", url);
      return response.status(303).end();
    };
    try {
      const body = readBody(request.body);
      const pack = PACKAGES.find((p) => p.id === body.package);
      if (!key || !pack) throw new Error(key ? "unknown_package" : "stripe_not_configured");
      const host = request.headers.host;
      if (live && !["www.speakers-gym.com", "speakers-gym.com"].includes(host)) throw Error("invalid_host");
      const params = sessionParams(pack, body, "https://" + host);
      const attribution = matchFields(request.headers);
      if (body.sg_marketing === "yes") attribution.sg_marketing = "yes";
      params.metadata = { ...params.metadata, ...attribution, sg_visitor: digest(attribution.fbp || randomUUID()) };
      const session = await createSession(connect(key), params);
      if (session.livemode !== live || !session.id?.startsWith(live ? "cs_live_" : "cs_test_") ||
          !session.url?.startsWith("https://checkout.stripe.com/")) throw Error("checkout_mode_mismatch");
      return go(session.url);
    } catch (error) {
      console.error("US checkout failed", error.code || error.message);
      return go("/us?checkout=error#packages");
    }
  };
}

export default createHandler();
