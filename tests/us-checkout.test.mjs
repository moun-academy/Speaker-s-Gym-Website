import test from "node:test";
import assert from "node:assert/strict";
import { createHandler, sessionParams, stripeKey } from "../api/us-checkout.js";
import { PACKAGES } from "../us/packages.js";

function res() {
  const r = { headers: {}, setHeader(k, v) { r.headers[k] = v; }, status(c) { r.code = c; return r; }, json(b) { r.body = b; return r; }, end() { return r; } };
  return r;
}
const fake = (over = {}) => {
  const calls = [];
  const client = { checkout: { sessions: {
    create: async (p) => { calls.push(p); return { id: "cs_test_123456789012", livemode: false, url: "https://checkout.stripe.com/c/pay/cs_test_x" }; },
    retrieve: async (id) => ({ id, livemode: false, payment_status: "paid", mode: "payment", client_reference_id: "us_lead_8h", currency: "usd", amount_total: 55000, metadata: { page: "us", package: "lead" } }),
    ...over,
  } } };
  return { calls, connect: () => client };
};
const env = { STRIPE_SECRET_KEY: "sk_test_x", VERCEL_ENV: "preview" };
const post = (body) => ({ method: "POST", body, headers: { host: "www.speakers-gym.com" } });

test("US checkout charges the exact USD total for each package", async () => {
  const f = fake();
  const handler = createHandler({ env, connect: f.connect });
  for (const p of PACKAGES) {
    const r = res();
    await handler(post({ package: p.id }), r);
    assert.equal(r.code, 303);
    assert.match(r.headers.Location, /^https:\/\/checkout\.stripe\.com\//);
  }
  assert.deepEqual(f.calls.map((c) => [c.line_items[0].price_data.unit_amount, c.line_items[0].price_data.currency, c.mode]), [[30000, "usd", "payment"], [55000, "usd", "payment"], [70000, "usd", "payment"]]);
});

test("US checkout ignores a price sent by the visitor and rejects unknown packages", async () => {
  const f = fake();
  const handler = createHandler({ env, connect: f.connect });
  await handler(post({ package: "lead", price: "1", unit_amount: "1" }), res());
  assert.equal(f.calls[0].line_items[0].price_data.unit_amount, 55000);
  const r = res();
  await handler(post({ package: "free" }), r);
  assert.equal(r.headers.Location, "/us?checkout=error#packages");
  assert.equal(f.calls.length, 1);
});

test("US checkout never uses a live key on a preview", () => {
  assert.equal(stripeKey({ STRIPE_SECRET_KEY: "sk_live_x", VERCEL_ENV: "preview" }), null);
  assert.equal(stripeKey({ STRIPE_SECRET_KEY: "sk_live_x", VERCEL_ENV: "production" }), "sk_live_x");
});

test("US checkout keeps ad tags, cleaned, and returns buyers to /us", () => {
  const p = sessionParams(PACKAGES[0], { utm_campaign: "us_<b>jan</b>", email: "a@b.c" }, "https://www.speakers-gym.com");
  assert.equal(p.metadata.utm_campaign, "us_bjanb");
  assert.equal(p.metadata.email, undefined);
  assert.equal(p.success_url, "https://www.speakers-gym.com/us?paid={CHECKOUT_SESSION_ID}");
});

test("the confirmation says paid only when Stripe does, and only for US orders", async () => {
  const ask = async (over, id = "cs_test_abcdefghijkl") => {
    const r = res();
    await createHandler({ env, connect: fake(over).connect })({ method: "GET", query: { session_id: id }, headers: {} }, r);
    return r;
  };
  const receipt = (await ask()).body;
  assert.equal(receipt.paid, true);
  assert.equal(receipt.package, "lead");
  assert.equal(receipt.order.value, 550);
  assert.equal(receipt.live, false);
  assert.equal((await ask({}, "cs_live_abcdefghijkl")).code, 400);
  assert.equal((await ask({ retrieve: async (id) => ({ id, livemode: false, payment_status: "unpaid", metadata: { page: "us", package: "lead" } }) })).body.paid, false);
  assert.equal((await ask({ retrieve: async () => ({ payment_status: "paid", metadata: {} }) })).code, 404);
  assert.equal((await ask({}, "nonsense")).code, 400);
  assert.equal((await ask({ retrieve: async () => { throw new Error("down"); } })).code, 502);
});

test("a Stripe failure sends the visitor back without a charge", async () => {
  const r = res();
  await createHandler({ env, connect: fake({ create: async () => { throw new Error("down"); } }).connect })(post({ package: "lead" }), r);
  assert.equal(r.headers.Location, "/us?checkout=error#packages");
});

test("the payment page carries the logo, and a refused logo never stops the sale", async () => {
  const f = fake();
  await createHandler({ env, connect: f.connect })(post({ package: "lead" }), res());
  assert.equal(f.calls[0].branding_settings.icon.url, "https://www.speakers-gym.com/Logo.png");

  assert.deepEqual(f.calls[0].line_items[0].price_data.product_data.images, ["https://www.speakers-gym.com/Logo.png"]);

  const tries = [];
  const create = async (p) => {
    tries.push(p);
    if (p.branding_settings) throw Object.assign(new Error("bad logo"), { type: "StripeInvalidRequestError" });
    return { id: "cs_test_123456789012", livemode: false, url: "https://checkout.stripe.com/c/pay/cs_test_x" };
  };
  const r = res();
  await createHandler({ env, connect: fake({ create }).connect })(post({ package: "lead" }), r);
  assert.equal(tries.length, 2);
  assert.equal(tries[1].line_items[0].price_data.unit_amount, 55000);
  assert.match(r.headers.Location, /^https:\/\/checkout\.stripe\.com\//);
});
