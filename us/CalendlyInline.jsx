import { useEffect, useRef, useState } from "react";

const SLUG = "https://calendly.com/marouane-speakers-gym/30min";
const URL_WITH_THEME = `${SLUG}?hide_gdpr_banner=1&hide_event_type_details=1&primary_color=c2a14a`;
const WIDGET_JS = "https://assets.calendly.com/assets/external/widget.js";
const WIDGET_CSS = "https://assets.calendly.com/assets/external/widget.css";

let widgetPromise;
function loadWidget() {
  if (window.Calendly) return Promise.resolve();
  if (!widgetPromise) {
    widgetPromise = new Promise((resolve, reject) => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = WIDGET_CSS;
      document.head.appendChild(link);
      const script = document.createElement("script");
      script.src = WIDGET_JS;
      script.async = true;
      script.onload = resolve;
      script.onerror = () => { widgetPromise = undefined; reject(new Error("calendly_blocked")); };
      document.body.appendChild(script);
    });
  }
  return widgetPromise;
}

// Keep the ad's UTM tags on the booking, so each call can be traced back to its campaign.
function readUtm() {
  const q = new URLSearchParams(window.location.search);
  const utm = {};
  for (const k of ["Source", "Medium", "Campaign", "Content", "Term"]) {
    const v = q.get(`utm_${k.toLowerCase()}`);
    if (v) utm[`utm${k}`] = v;
  }
  return utm;
}

const isCalendly = (origin) => /^https:\/\/([a-z0-9-]+\.)*calendly\.com$/.test(origin);

/* The site's existing Calendly event, on the page. Calendly shows times in the visitor's own time zone.
   It loads shortly before it scrolls into view, so it never slows down the first screen. */
export default function CalendlyInline({ note }) {
  const host = useRef(null);
  const [near, setNear] = useState(false);
  const [status, setStatus] = useState("loading");
  const [height, setHeight] = useState(null);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) { setNear(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "1400px 0px" });
    io.observe(host.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onMessage = (e) => {
      if (!isCalendly(e.origin) || typeof e.data?.event !== "string") return;
      if (e.data.event === "calendly.event_type_viewed") setStatus("ready");
      if (e.data.event === "calendly.page_height") {
        const h = parseInt(e.data.payload?.height, 10);
        if (h > 300) setHeight(Math.min(h, 1800));
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    if (!near) return undefined;
    let live = true;
    const el = host.current;
    const slow = window.setTimeout(() => { if (live && !el.querySelector("iframe")) setStatus("error"); }, 9000);
    loadWidget().then(() => {
      if (!live) return;
      el.innerHTML = "";
      window.Calendly.initInlineWidget({
        url: URL_WITH_THEME,
        parentElement: el,
        prefill: note ? { customAnswers: { a1: note } } : {},
        utm: readUtm(),
      });
      const frame = el.querySelector("iframe");
      if (frame) {
        frame.title = "Choose a time for your free strategy call";
        frame.addEventListener("load", () => live && setStatus("ready"), { once: true });
      }
    }).catch(() => { if (live) setStatus("error"); });
    return () => { live = false; window.clearTimeout(slow); };
  }, [near, note]);

  return (
    <div className="us-cal" style={height ? { height } : undefined}>
      <div ref={host} className="us-cal-host" />
      {status === "loading" && <div className="us-cal-over" role="status"><i aria-hidden="true" />Loading available times…</div>}
      {status === "error" && (
        <div className="us-cal-over">
          <p>The calendar did not load in this browser.</p>
          <a href={SLUG} target="_blank" rel="noopener noreferrer">Open the calendar</a>
        </div>
      )}
    </div>
  );
}
