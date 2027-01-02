import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { Stripe } from 'stripe';
import { PACKAGES } from '../us/packages.js';
import { trackReceipt } from '../us/track.js';
import { createWebhook } from '../api/stripe-webhook.js';
import { createCalendly } from '../api/us-calendly.js';
import { paidOrder, processPurchase } from '../lib/us-orders.js';
import { sendMeta } from '../lib/meta.js';
import { installCalendlyBookingTracking } from '../metaTracking.js';

function reply() {
  return { headers: {}, setHeader(k,v){this.headers[k]=v}, status(n){this.code=n;return this},
    json(b){this.body=b;return this}, end(){return this} };
}
function session(p = PACKAGES[0]) {
  return { id:'cs_test_integration0001', livemode:false, payment_status:'paid', mode:'payment',
    metadata:{page:'us',package:p.id}, client_reference_id:'us_' + p.id + '_' + p.hours + 'h',
    amount_total:p.price*100,currency:'usd',customer_details:{email:'test@example.invalid'} };
}
const confirmation = s => ({type:'checkout.session.completed',created:Math.floor(Date.now()/1000),livemode:false,data:{object:s}});
function fakeStripe(s) {
  return { webhooks: new Stripe('sk_test_fixture').webhooks, checkout:{ sessions:{
    retrieve:async()=>s,update:async(id, changes)=>{ assert.equal(id,s.id);Object.assign(s.metadata,changes.metadata); }
  }}};
}

for (const p of PACKAGES) test('Signed test webhook, retry and deduplication for ' + p.id,async()=>{
  const s=session(p),stripe=fakeStripe(s),events=[];
  const env={STRIPE_SECRET_KEY:'sk_test_fixture',STRIPE_WEBHOOK_SECRET:'whsec_fixture',VERCEL_ENV:'preview'};
  const handle=createWebhook({env,connect:()=>stripe,deliver:async e=>events.push(e)});
  const payload=JSON.stringify(confirmation(s));
  const signature=stripe.webhooks.generateTestHeaderString({payload,secret:env.STRIPE_WEBHOOK_SECRET});
  async function notify(sig) {
    const req=Readable.from([Buffer.from(payload)]);req.method='POST';req.headers={'stripe-signature':sig};
    const res=reply();await handle(req,res);return res;
  }
  assert.equal((await notify('wrong')).code,400);
  assert.equal(events.length,0);
  assert.equal((await notify(signature)).body.result,'processed');
  assert.equal((await notify(signature)).body.result,'duplicate');
  assert.equal(events.length,1);
  const event=events[0];
  assert.equal(event.event_name,'Purchase');
  assert.equal(event.event_id,paidOrder(s,false).id);
  assert.equal(event.custom_data.value,p.price);
  assert.equal(event.custom_data.currency,'USD');
  assert.equal(event.user_data.em,undefined);
  assert.equal(JSON.stringify(event).includes('cs_test_'),false);
});
test('Reject unpaid, malformed, unrelated, price mismatch, wrong mode and wrong currency',async()=>{
  const good=session();
  for (const bad of [{payment_status:'unpaid'},{amount_total:1},{metadata:{}},{livemode:true},{mode:'setup'},{id:'cs_live_fake'},{currency:'eur'}])
    assert.equal(paidOrder({...good,...bad},false),null);
  assert.equal(await processPurchase(confirmation(good),fakeStripe(good),{live:true}),'ignored');
  assert.equal(await processPurchase(confirmation(good),fakeStripe(good),{live:false}),'ignored');
});
test('A delayed payment can retry after a transient delivery failure',async()=>{
  const s=session(),stripe=fakeStripe(s),evt={...confirmation(s),type:'checkout.session.async_payment_succeeded'};
  await assert.rejects(processPurchase(evt,stripe,{live:false,deliver:async()=>{throw Error('offline')}}));
  assert.equal(s.metadata.sg_purchase_sent,undefined);
  assert.equal(await processPurchase(evt,stripe,{live:false,deliver:async()=>{}}),'processed');
});
test('Preview isolation, bounded transient retries and one accepted delivery',async()=>{
  const env={VERCEL_ENV:'preview',META_CONVERSIONS_API_TOKEN:'dummy'};
  const payloads=[];
  const fake={env,wait:async()=>{},post:async (url,options)=>{
    payloads.push(options.body);return {ok:true,status:200,json:async()=>({events_received:payloads.length===3?1:0})};
  }};
  const event={event_name:'Schedule',event_id:'one-confirmation'};
  await assert.rejects(sendMeta(event,fake),/non_production/);
  assert.equal(payloads.length,0);
  env.VERCEL_ENV='production';
  assert.equal((await sendMeta(event,fake)).events_received,1);
  assert.equal(payloads.length,3);assert.equal(new Set(payloads).size,1);
});
test('Browser receipt only once and never for sandbox, unpaid or preview',()=>{
  const calls=[],keys=new Map();
  global.window={location:{hostname:'www.speakers-gym.com'},fbq:(...a)=>calls.push(a),
    localStorage:{getItem:k=>keys.get(k),setItem:(k,v)=>keys.set(k,v)}};
  try {
    const receipt={paid:true,live:true,order:paidOrder(session(),false)};
    trackReceipt({...receipt,live:false});trackReceipt({...receipt,paid:false});
    window.location.hostname='preview.vercel.app';trackReceipt(receipt);assert.equal(calls.length,0);
    window.location.hostname='www.speakers-gym.com';trackReceipt(receipt);trackReceipt(receipt);
    assert.equal(calls.length,1);assert.equal(calls[0][1],'Purchase');assert.equal(calls[0][3].eventID,receipt.order.id);
  } finally {delete global.window}
});
test('Embedded Calendly sends one matching pair only upon confirmation',async()=>{
  const calls=[],posts=[],redirects=[];let listener;
  const original=global.fetch;
  global.window={addEventListener:(k,fn)=>{listener=fn},location:{origin:'https://www.speakers-gym.com',pathname:'/us',search:'',assign:v=>redirects.push(v)},
    fbq:(...args)=>calls.push(args),setTimeout,clearTimeout};
  global.document={cookie:''};
  global.fetch=async (u,o)=>{posts.push(JSON.parse(o.body));return {ok:true}};
  try {
    installCalendlyBookingTracking();
    const message={origin:'https://calendly.com',data:{event:'calendly.date_and_time_selected'}};
    listener(message);assert.equal(calls.length,0);
    message.data={event:'calendly.event_scheduled',payload:{invitee:{uri:'https://api.calendly.com/scheduled_events/abc/invitees/booking123'}}};
    listener(message);listener(message);await new Promise(ok=>setImmediate(ok));
    assert.deepEqual(redirects,['/success']);assert.equal(calls.length,1);assert.equal(posts.length,1);
    assert.equal(calls[0][1],'Schedule');assert.equal(calls[0][3].eventID,posts[0].event_id);
    assert.equal(posts[0].event_source_url,'https://www.speakers-gym.com/us');
  } finally {global.fetch=original;delete global.window;delete global.document}
});
test('Standalone Calendly click is not a conversion. Only an authenticated new booking is counted',async()=>{
  const store=new Map(),events=[];
  const key='test-only'.repeat(5);
  const handle=createCalendly({env:{VERCEL_ENV:'production',SG_CALENDLY_RELAY:key},cache:()=>store,deliver:async e=>events.push(e)});
  const res=reply();
  await handle({method:'GET',headers:{cookie:'_fbp=fb.1.12345.31337'},query:{utm_term:'coach',utm_source:'fb',a1:'4 hours'}},res);
  const dest=new URL(res.headers.Location);
  assert.equal(dest.origin,'https://calendly.com');assert.equal(dest.searchParams.get('utm_source'),'fb');
  const reference=dest.searchParams.get('utm_term');assert.ok(reference.endsWith('_coach'));assert.equal(events.length,0);
  async function post(data={},ip="54.75.157.176"){
    const r=reply();await handle({method:'POST',headers:{'x-real-ip':ip},body:{reference,status:'active',invitee:'https://api.calendly.com/scheduled_events/abc/invitees/booking123',...data}},r);return r;
  }
  assert.equal((await post({},'203.0.113.1')).code,403);
  assert.equal((await post({reference:reference.slice(0,15) + 'XX'})).code,403);
  await post({old:'rescheduled'});await post({status:'canceled'});assert.equal(events.length,0);
  await post();await post();assert.equal(events.length,1);
  assert.equal(events[0].event_id,'sg_booking_booking123');
  assert.equal(events[0].user_data.fbp,'fb.1.12345.31337');
});
