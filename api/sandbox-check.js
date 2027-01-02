// Temporary QA branch only. No dashboard tokens, customer records or webhook keys in the output.
import { Stripe } from 'stripe';
import { Readable } from 'node:stream';
import { randomBytes } from 'node:crypto';
import { paidOrder } from '../lib/us-orders.js';
import { createWebhook } from './stripe-webhook.js';

export default async function sandboxCheck(req,res){
  res.setHeader('Cache-Control','private, no-store');
  const key=process.env.STRIPE_SECRET_KEY || '';
  if (process.env.VERCEL_ENV!=='preview' || !/^(sk|rk)_test_/.test(key) ||
    process.env.META_CONVERSIONS_API_TOKEN || process.env.STRIPE_WEBHOOK_SECRET)
    return res.status(403).json({ready:false,reason:'environment_check'});
  const stripe=new Stripe(key);
  let stage="list";
  try {
    if(req.method==='GET'){
      const list=await stripe.checkout.sessions.list({limit:1});
      const ok=list.data.every(s=>s.livemode===false);
      return res.status(ok?200:409).json({ready:ok,preview:true,testKey:true,liveOutputs:false});
    }
    let id=req.body?.id;
    if(req.method==="POST" && req.body?.firstReceipt===true) {
      const existing=await stripe.checkout.sessions.list({limit:16, status:"complete"});
      const first=existing.data.find(item=>item.livemode===false && item.metadata?.page==="us" &&
        item.customer_details?.email==="sgtest300@example.com" && item.metadata.sg_visitor);
      id=first?.id;
    }
    stage="session";
    if(req.method!=='POST'||!/^cs_test_[a-zA-Z0-9]{10,200}$/.test(id))return res.status(400).end();
    const s=await stripe.checkout.sessions.retrieve(id);
    const order=paidOrder(s,false);
    if(!order || s.created < Date.now()/1000-7200 || !s.metadata.sg_visitor) return res.status(409).json({ready:false,reason:'not_recent_paid_test'});
    const summary={live:s.livemode,status:s.payment_status,usd:s.amount_total/100,offer:s.metadata.package,ref:s.client_reference_id,hasEmail:!!s.customer_details?.email};
    stage="sandbox event";
    let evt, source='Stripe events';
    try {
      const found=await stripe.events.list({types:['checkout.session.completed','checkout.session.async_payment_succeeded'],created:{gte:s.created-1},limit:50});
      evt=found.data.find(e=>e.livemode===false && e.data.object.id===s.id && e.data.object.payment_status==='paid');
    } catch (e) {
      if(e.statusCode!==403)throw e;
      source='signed replay from Stripe sandbox receipt';
      evt={type:'checkout.session.completed',created:s.created,livemode:false,data:{object:s}};
    }
    if(!evt)return res.status(202).json({...summary,reason:'awaiting_event'});
    const sink=[];
    stage="handler";
    const secret='whsec_'+randomBytes(32).toString('hex');
    const payload=JSON.stringify(evt);
    const signature=stripe.webhooks.generateTestHeaderString({payload,secret});
    const handler=createWebhook({env:{VERCEL_ENV:'preview',STRIPE_SECRET_KEY:key,STRIPE_WEBHOOK_SECRET:secret},connect:()=>stripe,deliver:async event=>sink.push(event)});
    async function replay(){
      const input=Readable.from([Buffer.from(payload)]);input.method='POST';input.headers={'stripe-signature':signature};
      const output={setHeader(){},status(s){this.code=s;return this},json(b){this.result=b.result||b.error}};
      await handler(input,output);return output.result;
    }
    const first=await replay(),second=await replay();
    const safe=sink.map(e=>({event:e.event_name,amount:e.custom_data.value,currency:e.custom_data.currency,matched:e.event_id===order.id}));
    return res.json({...summary,source,stripeEvent:evt.type,first,second,safe});
  }catch(err){
    return res.status(502).json({ready:false,stage,reason:err.code||err.type||'check_failed',status:err.statusCode});
  }
}
