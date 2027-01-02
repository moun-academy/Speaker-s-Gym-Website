import React from "react";
import ReactDOM from "react-dom/client";
import UsLanding from "./UsLanding.jsx";
import UsPaid from "./UsPaid.jsx";
import { installCalendlyBookingTracking } from "../metaTracking.js";

// Same confirmed-booking tracking (Meta Schedule + Conversions API) and /success redirect as the rest of the site.
installCalendlyBookingTracking({ redirectTo: "/success" });

// Stripe sends buyers back to /us?paid=<checkout session>.
const paidSession = window.history.state?.sgPaid || new URLSearchParams(window.location.search).get("paid");

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {paidSession ? <UsPaid session={paidSession} /> : <UsLanding />}
  </React.StrictMode>,
);

if (__STRIPE_TEST_MODE__ && new URLSearchParams(location.search).has('verify-first')) {
  const box=document.createElement('section');
  const btn=document.createElement('button');
  btn.textContent='Check the sandbox receipt for the four-hour test';
  btn.style.cssText='padding:20px;cursor:pointer;background:white;color:black';
  const output=document.createElement('div');
  output.style.cssText='color:white;padding:10px';
  btn.onclick=async()=>{btn.disabled=true;const r=await fetch('/api/sandbox-check',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({firstReceipt:true})});output.textContent=JSON.stringify(await r.json());};
  box.append(btn,output);document.body.prepend(box);
}
