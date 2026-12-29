import { useEffect, useRef, useState } from "react";
import brandLogo from "../Logo.webp";
import marouanePhoto from "../Marouane.webp";
import HeroVideo from "../HeroVideo.jsx";
import YouTubeEmbed from "../YouTubeEmbed.jsx";
import { VIDEOS } from "../testimonials.js";
import CalendlyInline from "./CalendlyInline.jsx";
import { DEMOS, FAQS, LEVELS, PACKAGES, SKILLS, STRUGGLES } from "./content.js";
import "./UsLanding.css";

const cx = (...c) => c.filter(Boolean).join(" ");
const EMAIL = "marouane@speakers-gym.com";

function trackBookClick(placement, pack) {
  try { window.fbq?.("trackCustom", "BookCallClick", { page: "us", placement, package: pack }); } catch { /* ignore */ }
  try { window.gtag?.("event", "book_call_click", { page: "us", placement, package: pack }); } catch { /* ignore */ }
}

function useSeen(threshold = 0.15) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) { setSeen(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen];
}

function Reveal({ children, delay = 0, className }) {
  const [ref, seen] = useSeen();
  return <div ref={ref} className={cx("us-reveal", seen && "is-in", className)} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

const Check = () => <svg className="us-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;

function BookLink({ placement, children, className, pack, onClick }) {
  return (
    <a href="#book" className={cx("us-btn", className)} onClick={() => { trackBookClick(placement, pack); onClick?.(); }}>
      {children}
    </a>
  );
}

/* A voice that starts flat and finds its range. */
function VoiceLine() {
  return (
    <div className="us-voice" aria-hidden="true">
      {Array.from({ length: 48 }, (_, i) => {
        const t = i / 47;
        const h = 4 + t * t * 96 * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)));
        return <i key={i} style={{ height: `${h.toFixed(1)}%`, "--i": i }} />;
      })}
    </div>
  );
}

function PrepDemo() {
  const [tab, setTab] = useState(0);
  const [after, setAfter] = useState(true);
  const d = DEMOS[tab];
  return (
    <div className="us-demo">
      <div className="us-demo-tabs" role="group" aria-label="Situation">
        {DEMOS.map((x, i) => <button type="button" key={x.tab} aria-pressed={i === tab} onClick={() => setTab(i)}>{x.tab}</button>)}
      </div>
      <p className="us-demo-ask"><span>{tab === 2 ? "The moment" : "You are asked"}</span>{tab === 2 ? d.ask : `“${d.ask}”`}</p>
      <div className="us-switch" role="group" aria-label="Compare answers">
        <button type="button" aria-pressed={!after} onClick={() => setAfter(false)}>Nervous version</button>
        <button type="button" aria-pressed={after} onClick={() => setAfter(true)}>Trained version</button>
      </div>
      <div className="us-demo-body" aria-live="polite">
        {after ? (
          <ol key={`a${tab}`} className="us-prep">
            {d.parts.map(([label, text], i) => (
              <li key={i} style={{ animationDelay: `${i * 110}ms` }}><b>{label}</b><span>{text}</span></li>
            ))}
          </ol>
        ) : (
          <p key={`b${tab}`} className="us-ramble">
            {d.before.split("|").map((s, i) => (i % 2 ? <mark key={i}>{s}</mark> : <span key={i}>{s}</span>))}
          </p>
        )}
      </div>
    </div>
  );
}

function Ladder() {
  const [ref, seen] = useSeen(0.4);
  const [level, setLevel] = useState(1);
  const touched = useRef(false);
  useEffect(() => {
    if (!seen || touched.current) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setLevel(4); return undefined; }
    let n = 1;
    const id = setInterval(() => {
      n += 1;
      if (touched.current || n > 4) { clearInterval(id); return; }
      setLevel(n);
    }, 260);
    return () => clearInterval(id);
  }, [seen]);
  const pick = (n) => { touched.current = true; setLevel(n); };
  const [name, step] = LEVELS[level - 1];
  return (
    <div ref={ref}>
      <div className="us-ladder" role="group" aria-label="Ten exposure levels">
        {LEVELS.map(([n], i) => (
          <button type="button" key={n} aria-label={`Level ${i + 1}: ${n}`} aria-pressed={i + 1 === level} className={cx(i < level && "is-on")} onClick={() => pick(i + 1)}>
            <i style={{ height: `${(i + 1) * 10}%` }} />
          </button>
        ))}
      </div>
      <div className="us-level" aria-live="polite">
        <small>Level {level} of 10</small>
        <strong>{name}</strong>
        <span>{step}</span>
      </div>
      <p className="us-hint">Tap a bar to see the step</p>
    </div>
  );
}

function useEasternClock() {
  const read = () => new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" }).format(new Date());
  const [t, setT] = useState(read);
  useEffect(() => { const id = setInterval(() => setT(read()), 15000); return () => clearInterval(id); }, []);
  return t;
}

export default function UsLanding() {
  const [packId, setPackId] = useState(null);
  const [sticky, setSticky] = useState(false);
  const heroCta = useRef(null);
  const bookRef = useRef(null);
  const eastern = useEasternClock();
  const pack = PACKAGES.find((p) => p.id === packId);
  const note = pack ? `I'm interested in ${pack.name} (${pack.hours} hours). My situation: ` : "";

  // The phone button shows only while neither the hero button nor the calendar is on screen.
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const on = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => on.set(e.target, e.isIntersecting));
      setSticky(![...on.values()].some(Boolean));
    });
    io.observe(heroCta.current);
    io.observe(bookRef.current);
    return () => io.disconnect();
  }, []);

  return (
    <div className="us" id="top">
      <header className="us-nav">
        <a href="#top" aria-label="The Speaker's Gym, back to top"><img src={brandLogo} alt="The Speaker's Gym" width="64" height="64" /></a>
        <nav aria-label="Page sections">
          <a href="#method">Method</a>
          <a href="#results">Results</a>
          <a href="#packages">Packages</a>
          <a href="#faq">FAQ</a>
        </nav>
        <BookLink placement="nav" className="us-btn--small">Book a free call</BookLink>
      </header>

      <main>
        <section className="us-hero">
          <HeroVideo />
          <div className="us-hero-in">
            <div className="us-hero-copy">
              <p className="us-kicker">Private online speaking coaching</p>
              <h1>You had the answer. <em>Someone else said it.</em></h1>
              <p className="us-lede">1-on-1 coaching for East Coast professionals who want to speak up in meetings, think on the spot and present with confidence, even when they feel nervous.</p>
              <div ref={heroCta}><BookLink placement="hero" className="us-btn--big">Book a free strategy call</BookLink></div>
              <p className="us-fine">30 minutes on video. No card needed.</p>
            </div>
            <div className="us-portrait">
              <VoiceLine />
              <img src={marouanePhoto} alt="Marouane Al Mandri, public speaking coach" width="680" height="680" fetchpriority="high" />
              <p><b>Marouane Al Mandri</b>Your coach</p>
            </div>
          </div>
          <ul className="us-proof">
            <li><b>200+</b>professionals trained</li>
            <li><b>4.9★</b>average student rating</li>
            <li><b>1-on-1</b>live and online</li>
          </ul>
        </section>

        <section className="us-sec" id="struggles">
          <Reveal>
            <h2>You do great work. <em>Your voice should show it.</em></h2>
            <p className="us-sub">If any of these sound like your week, this is what we train instead.</p>
          </Reveal>
          <ul className="us-shift">
            {STRUGGLES.map(([now, title, text]) => (
              <li key={title}>
                <Reveal>
                  <p className="us-now">{now}</p>
                  <div className="us-next"><h3>{title}</h3><p>{text}</p></div>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>

        <section className="us-band">
          <div className="us-sec us-split">
            <Reveal>
              <h2>Same person. Same idea. <em>Different structure.</em></h2>
              <p className="us-sub">One of the first tools you learn is PREP: Point, Reason, Example, Point. It gives your thoughts somewhere to go when all eyes turn to you.</p>
              <p className="us-hint us-hint--left">Example answers. In coaching, we use yours.</p>
            </Reveal>
            <Reveal delay={100}><PrepDemo /></Reveal>
          </div>
        </section>

        <section className="us-sec" id="results">
          <Reveal>
            <h2>Hear it from <em>people who trained with us.</em></h2>
            <p className="us-sub">Real students, in their own words.</p>
          </Reveal>
          <div className="us-videos" tabIndex={0} role="region" aria-label="Student testimonial videos">
            {VIDEOS.map(([id, name, role, quote]) => (
              <figure key={id}>
                <div className="us-embed"><YouTubeEmbed id={id} title={`${name}'s testimonial`} /></div>
                <figcaption>
                  <blockquote>“{quote}”</blockquote>
                  <cite><b>{name}</b>{role && <span>{role}</span>}</cite>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="us-hint us-swipe">Swipe for more stories</p>
        </section>

        <section className="us-band" id="method">
          <div className="us-sec">
            <Reveal>
              <h2>Learn the technique. <em>Then use it at work.</em></h2>
              <p className="us-sub">Most training stops at tips. Here you build the skill with your coach, then take it into your real workday one manageable step at a time.</p>
            </Reveal>
            <div className="us-tracks">
              <Reveal>
                <article>
                  <h3>Technique</h3>
                  <p className="us-track-sub">Builds the skill</p>
                  <dl>{SKILLS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                </article>
              </Reveal>
              <span className="us-plus" aria-hidden="true">+</span>
              <Reveal delay={100}>
                <article>
                  <h3>Gradual exposure</h3>
                  <p className="us-track-sub">Builds the confidence to use it</p>
                  <Ladder />
                </article>
              </Reveal>
            </div>
            <Reveal><p className="us-line">Technique builds the skill. <em>Exposure gives you access to it under pressure.</em></p></Reveal>
          </div>
        </section>

        <section className="us-sec" id="packages">
          <Reveal>
            <h2>Three ways to train. <em>All private, all online.</em></h2>
            <p className="us-sub">Every hour is 1-on-1 and built around your meetings, your workplace and your goals.</p>
          </Reveal>
          <div className="us-packs">
            {PACKAGES.map((p) => (
              <Reveal key={p.id}>
                <article className={cx("us-pack", p.id === "lead" && "us-pack--main")}>
                  {p.badge && <span className="us-badge">{p.badge}</span>}
                  <h3>{p.name}</h3>
                  <p className="us-for">{p.forWho}</p>
                  <div className="us-price">
                    <strong><sup>$</sup>{p.price}</strong>
                    <span><b>{p.hours} hours</b> of private coaching<br />${(p.price / p.hours).toFixed(2).replace(/\.00$/, "")} per hour, USD</span>
                  </div>
                  {p.plus && <p className="us-incl">{p.plus}</p>}
                  <ul>{p.items.map((t) => <li key={t}><Check />{t}</li>)}</ul>
                  <BookLink placement="package" pack={p.id} onClick={() => setPackId(p.id)} className={cx("us-btn--full", p.id !== "lead" && "us-btn--line")}>Start with a free call</BookLink>
                </article>
              </Reveal>
            ))}
          </div>
          <p className="us-hint">Not sure which one fits? We will help you choose on the call.</p>
        </section>

        <section className="us-band">
          <div className="us-sec us-coach">
            <Reveal><img src={marouanePhoto} alt="" loading="lazy" width="680" height="680" /></Reveal>
            <Reveal delay={100}>
              <h2>Hi, I'm Marouane.</h2>
              <p>I know what it feels like to have the knowledge but struggle to say it clearly. To freeze in meetings, ramble under pressure, or go unnoticed.</p>
              <p>I built The Speaker's Gym because <b>communication is a skill, not a talent</b>. No generic tips. No “just be confident.” Just structured practice, honest feedback and a system that works in real situations.</p>
            </Reveal>
          </div>
        </section>

        <section className="us-sec us-book" id="book" ref={bookRef}>
          <div className="us-book-copy">
            <h2>Your next meeting <em>can go differently.</em></h2>
            <p className="us-sub">Pick a time for a free 30-minute strategy call. We will look at where your speaking gets blocked and what to train first.</p>
            <ul className="us-ticks">
              <li><Check />Clear next steps for your speaking confidence</li>
              <li><Check />An honest answer on which package fits</li>
              <li><Check />No pressure, no card needed</li>
            </ul>
            <p className="us-clock"><b>{eastern}</b>Eastern Time right now. The calendar shows times in your own time zone.</p>
          </div>
          <div className="us-book-panel">
            <fieldset>
              <legend>Interested in a package? <span>Optional</span></legend>
              {PACKAGES.map((p) => (
                <button type="button" key={p.id} aria-pressed={p.id === packId} onClick={() => setPackId(p.id === packId ? null : p.id)}>
                  {p.name}<small>{p.hours} hours</small>
                </button>
              ))}
            </fieldset>
            <CalendlyInline note={note} />
          </div>
        </section>

        <section className="us-band" id="faq">
          <div className="us-sec us-faqs">
            <Reveal><h2>Questions, <em>answered.</em></h2></Reveal>
            <div>
              {FAQS.map(([q, a]) => <details key={q}><summary>{q}<i aria-hidden="true">+</i></summary><p>{a}</p></details>)}
            </div>
            <BookLink placement="faq" className="us-btn--big">Book a free strategy call</BookLink>
          </div>
        </section>
      </main>

      <footer className="us-foot">
        <img src={brandLogo} alt="The Speaker's Gym" width="96" height="96" loading="lazy" />
        <p><a href={`mailto:${EMAIL}`}>{EMAIL}</a><a href="https://www.instagram.com/speakers_gym/" target="_blank" rel="noopener noreferrer">@speakers_gym</a><a href="/privacy">Privacy Policy</a></p>
        <p>© {new Date().getFullYear()} The Speaker's Gym</p>
      </footer>

      <div className={cx("us-sticky", sticky && "is-on")} inert={sticky ? undefined : ""}>
        <BookLink placement="sticky" className="us-btn--full">Book a free strategy call</BookLink>
      </div>
    </div>
  );
}
