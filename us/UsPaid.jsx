import { useEffect, useState } from "react";
import brandLogo from "../Logo.webp";
import { PACKAGES } from "./packages.js";
import "./UsLanding.css";
import { trackReceipt } from "./track.js";

const EMAIL = "marouane@speakers-gym.com";

/* The screen after payment. It says "paid" only when Stripe confirms it.
   A return URL alone is never evidence of a sale. */
export default function UsPaid({ session }) {
  const [state, setState] = useState("checking");
  const [qa, showQA] = useState("");
  const [pack, setPack] = useState(null);

  useEffect(() => {
    document.title = "Your coaching package | The Speaker's Gym";
    let live = true;
    fetch(`/api/us-checkout?session_id=${encodeURIComponent(session)}`)
      .then((r) => r.json())
      .then((j) => {
        if (!live) return;
        setPack(PACKAGES.find((p) => p.id === j.package) || null);
        if (j.paid && !j.live && __STRIPE_TEST_MODE__) {
          const check = async (n=0) => {
            const r = await fetch('/api/sandbox-check', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:session})});
            const details = await r.json();
            if(r.status === 202 && n < 5) {setTimeout(()=>check(n+1),1200);return;}
            showQA(JSON.stringify(details));
          };
          check().catch(()=>showQA('Could not read the test receipt.'));
        }
        trackReceipt(j);
        setState(j.paid ? "paid" : "unconfirmed");
      })
      .catch(() => { if (live) setState("unconfirmed"); });
    return () => { live = false; };
  }, [session]);

  const subject = encodeURIComponent(`My coaching sessions${pack ? `: ${pack.name}` : ""}`);
  const text = encodeURIComponent("Hi Marouane,\n\nTimes that usually work for me (with my time zone):\n\nWhat I want to handle first:\n");
  const mail = `mailto:${EMAIL}?subject=${subject}&body=${text}`;

  return (
    <main className="us us-paid">
      <div aria-live="polite"><div style={{overflowWrap:"anywhere"}}>{qa}</div>
        <img src={brandLogo} alt="The Speaker's Gym" width="72" height="72" />
        {state === "checking" && <><h1>One moment.</h1><p className="us-sub">We are confirming your payment with Stripe.</p></>}
        {state === "paid" && (
          <>
            <h1>You’re in. <em>Let’s get to work.</em></h1>
            <p className="us-paid-order"><b>{pack.name}</b>. {pack.hours} hours of private coaching, ${pack.price} USD. Your payment is confirmed.</p>
            <p>Next, set up your first session:</p>
            <ol>
              <li>Email Marouane the times that usually work for you, with your time zone.</li>
              <li>Add the meeting, call or presentation you want to handle first. Leave out anything confidential.</li>
              <li>Agree on your session times together by email.</li>
              <li>Watch your inbox for access to the app, the community, the course and your portal. You have them for as long as you are enrolled.</li>
            </ol>
            <a className="us-btn us-btn--big" href={mail}>Email Marouane your times</a>
            <p className="us-sub">Or write to <a href={mail} className="us-link">{EMAIL}</a>.</p>
          </>
        )}
        {state === "unconfirmed" && (
          <>
            <h1>We could not confirm your payment yet.</h1>
            <p className="us-sub">Some payments take longer to go through. Please do not pay again. Email <a href={mail} className="us-link">{EMAIL}</a> and Marouane will check it for you.</p>
            <p className="us-sub"><a href="/us" className="us-link">Back to the page</a></p>
          </>
        )}
      </div>
    </main>
  );
}
