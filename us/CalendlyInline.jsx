import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "./track.js";

const ORIGIN = "https://calendly.com";
const SLUG = `${ORIGIN}/marouane-speakers-gym/30min`;
const URL_WITH_THEME = `${SLUG}?hide_gdpr_banner=1&hide_event_type_details=1&primary_color=c2a14a`;
const WIDGET_JS = "https://assets.calendly.com/assets/external/widget.js";
const WIDGET_CSS = "https://assets.calendly.com/assets/external/widget.css";
const SLOW_AFTER = 10000;

let widgetPromise;
function loadWidget() {
  if (window.Calendly) return Promise.resolve();
  if (!widgetPromise) {
    widgetPromise = new Promise((resolve, reject) => {
      if (!document.querySelector(`link[href="${WIDGET_CSS}"]`)) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = WIDGET_CSS;
        document.head.appendChild(link);
      }
      const script = document.createElement("script");
      script.src = WIDGET_JS;
      script.async = true;
      script.onload = resolve;
      script.onerror = () => { widgetPromise = undefined; script.remove(); reject(new Error("calendly_blocked")); };
      document.body.appendChild(script);
    });
  }
  return widgetPromise;
}

const UTM = ["source", "medium", "campaign", "content", "term"];

// Keep the ad's UTM tags on the booking, so each call can be traced back to its campaign.
function readUtm() {
  const q = new URLSearchParams(window.location.search);
  const utm = {};
  for (const k of UTM) {
    const v = q.get(`utm_${k}`);
    if (v) utm[`utm${k[0].toUpperCase()}${k.slice(1)}`] = v;
  }
  return utm;
}

// The same event on Calendly's own page, with the same campaign tags and package note.
function directUrl(note) {
  const q = new URLSearchParams(window.location.search);
  const out = new URLSearchParams();
  for (const k of UTM) if (q.get(`utm_${k}`)) out.set(`utm_${k}`, q.get(`utm_${k}`));
  if (note) out.set("a1", note);
  const s = out.toString();
  const path = "/api/us-calendly";
  return s ? `${path}?${s}` : path;
}

const isCalendly = (origin) => /^https:\/\/([a-z0-9-]+\.)*calendly\.com$/.test(origin);

/* The site's existing Calendly event, on the page. Calendly shows times in the visitor's own time zone.
   It loads before it scrolls into view, or as soon as someone taps a booking button (`eager`). */
export default function CalendlyInline({ note, eager }) {
  const box = useRef(null);
  const host = useRef(null);
  const noteRef = useRef(note);
  const sentNote = useRef("");
  const step = useRef({ ready: false, readyAt: 0, timeChosen: false, height: 0 });
  const [near, setNear] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState("loading");
  const [height, setHeight] = useState(null);
  const [timeChosen, setTimeChosen] = useState(false);
  const [changedLate, setChangedLate] = useState(false);

  useEffect(() => {
    if (eager || !("IntersectionObserver" in window)) { setNear(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "1400px 0px" });
    io.observe(box.current);
    return () => io.disconnect();
  }, [eager]);

  const sendNote = useCallback(() => {
    if (sentNote.current === noteRef.current) return;
    const frame = host.current?.querySelector("iframe");
    frame?.contentWindow?.postMessage({ event: "calendly.prefill", payload: { a1: noteRef.current } }, ORIGIN);
    sentNote.current = noteRef.current;
  }, []);

  // Calendly's own messages say when the calendar is really drawn and how tall each step is.
  useEffect(() => {
    const ready = () => {
      const s = step.current;
      if (s.ready) return;
      s.ready = true;
      s.readyAt = Date.now();
      setStatus("ready");
      track("calendar_ready");
      sendNote();
    };
    const onMessage = (e) => {
      if (!isCalendly(e.origin) || typeof e.data?.event !== "string") return;
      const frame = host.current?.querySelector("iframe");
      if (!frame || e.source !== frame.contentWindow) return;
      const s = step.current;
      if (e.data.event === "calendly.event_type_viewed") ready();
      if (e.data.event === "calendly.date_and_time_selected") { s.timeChosen = true; setTimeChosen(true); }
      if (e.data.event === "calendly.page_height") {
        const h = parseInt(e.data.payload?.height, 10);
        if (!(h > 300)) return;
        ready();
        // A new step (times, then details) starts at its top. Bring that top back if it is off screen.
        const moved = s.height && Math.abs(h - s.height) > 150 && Date.now() - s.readyAt > 1200;
        s.height = h;
        setHeight(Math.min(h, 3200));
        if (moved) {
          requestAnimationFrame(() => {
            const r = box.current?.getBoundingClientRect();
            if (r && r.top < 0) box.current.scrollIntoView({ block: "start", behavior: "auto" });
          });
        }
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [sendNote]);

  useEffect(() => {
    if (!near) return undefined;
    let live = true;
    const el = host.current;
    step.current = { ready: false, readyAt: 0, timeChosen: false, height: 0 };
    setStatus("loading");
    // Browsers pause a frame that is off screen, so only count the wait while the calendar can be seen.
    let slow;
    const wait = () => { window.clearTimeout(slow); slow = window.setTimeout(() => { if (live && !step.current.ready) setStatus("slow"); }, SLOW_AFTER); };
    const seen = "IntersectionObserver" in window && new IntersectionObserver(([e]) => { if (e.isIntersecting) wait(); else window.clearTimeout(slow); });
    if (seen) seen.observe(box.current); else wait();
    loadWidget().then(() => {
      if (!live) return;
      el.replaceChildren();
      const current = noteRef.current;
      sentNote.current = current;
      window.Calendly.initInlineWidget({
        url: URL_WITH_THEME,
        parentElement: el,
        prefill: current ? { customAnswers: { a1: current } } : {},
        utm: readUtm(),
      });
      const frame = el.querySelector("iframe");
      if (frame) frame.title = "Choose a time for your free strategy call";
    }).catch(() => { if (live) setStatus("slow"); });
    return () => { live = false; window.clearTimeout(slow); if (seen) seen.disconnect(); el.replaceChildren(); };
  }, [near, attempt]);

  /* A package change updates the open calendar with the same message Calendly's widget sends on load.
     The calendar is not reloaded, so a chosen date is kept. Once a time is chosen the visitor may be
     typing in that same answer, so we leave it alone and say so. */
  useEffect(() => {
    if (noteRef.current === note) return;
    noteRef.current = note;
    if (step.current.timeChosen) { setChangedLate(true); return; }
    if (step.current.ready) sendNote();
  }, [note, sendNote]);

  const retry = useCallback(() => {
    setHeight(null);
    setTimeChosen(false);
    setChangedLate(false);
    setAttempt((n) => n + 1);
  }, []);

  const direct = (placement) => ({
    href: directUrl(note),
    target: "_blank",
    rel: "noopener",
    onClick: () => track("calendly_direct_click", { placement }),
  });

  return (
    <>
      <div className="us-cal-bar">
        <p>Times are shown in your time zone. You can change it in the calendar.</p>
        <a {...direct("beside_calendar")}>Choose a time on Calendly</a>
      </div>
      {timeChosen && changedLate && (
        <p className="us-cal-late" role="status">You changed the package after choosing a time. Your time is kept. Mention the new package in the form or on the call.</p>
      )}
      <div ref={box} className="us-cal" style={height ? { height } : undefined} aria-busy={status === "loading"}>
        <div ref={host} className="us-cal-host" />
        {status === "loading" && <div className="us-cal-over"><i aria-hidden="true" /><p role="status">Loading available times…</p></div>}
        {status === "slow" && (
          <div className="us-cal-over">
            <p role="status">The calendar is taking longer than usual.</p>
            <a {...direct("fallback")}>Choose a time on Calendly</a>
            <button type="button" onClick={retry}>Try loading it again</button>
          </div>
        )}
      </div>
    </>
  );
}
