import { useEffect, useRef, useState } from "react";
import brandLogo from "../Logo.webp";
import marouanePhoto from "../Marouane.webp";
import HeroVideo from "../HeroVideo.jsx";
import YouTubeEmbed from "../YouTubeEmbed.jsx";
import { VIDEOS } from "../testimonials.js";
import CalendlyInline from "./CalendlyInline.jsx";
import { track, trackCheckout } from "./track.js";
import { COACH_VIDEO, CTA, DEMOS, FAQS, LEVELS, MISSION, PACKAGES, SKILLS, STAGES, STRUGGLES, TESTIMONIAL_CONTEXT, perHour } from "./content.js";
import "./UsLanding.css";

const cx = (...c) => c.filter(Boolean).join(" ");
const EMAIL = "marouane@speakers-gym.com";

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
    <a href="#book" className={cx("us-btn", className)} onClick={() => { track("book_call_click", { placement, package: pack }); onClick?.(); }}>
      {children}
    </a>
  );
}

/* Goes straight to Stripe's own payment page for this package. A plain form, so it also works in the
   Instagram and Facebook browsers and before the scripts finish. Ad tags travel with the order. */
const AD_TAGS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
function BuyButton({ pack, className, children }) {
  const [going, setGoing] = useState(false);
  const query = new URLSearchParams(window.location.search);
  // Coming back from Stripe with the Back button must not leave the button stuck.
  useEffect(() => {
    const reset = () => setGoing(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);
  const onSubmit = (e) => {
    if (going) { e.preventDefault(); return; }
    setGoing(true);
    trackCheckout(pack);
  };
  return (
    <form action="/api/us-checkout" method="post" onSubmit={onSubmit}>
      <input type="hidden" name="package" value={pack.id} />
      {AD_TAGS.filter((k) => query.get(k)).map((k) => <input type="hidden" key={k} name={k} value={query.get(k)} />)}
      <button type="submit" className={className} aria-disabled={going}>{going ? "Opening secure payment…" : children}</button>
    </form>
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

/* One coaching correction: first attempt, Marouane's feedback, then the second attempt in PREP order. */
function PrepDemo() {
  const [tab, setTab] = useState(0);
  const [after, setAfter] = useState(false);
  const d = DEMOS[tab];
  return (
    <div className="us-demo">
      <div className="us-demo-tabs" role="group" aria-label="Choose a situation">
        {DEMOS.map((x, i) => <button type="button" key={x.tab} aria-pressed={i === tab} onClick={() => { setTab(i); setAfter(false); }}>{x.tab}</button>)}
      </div>
      <p className="us-demo-ask"><span>{d.label}</span>{d.ask}</p>
      <div className="us-switch" role="group" aria-label="Compare the two attempts">
        <button type="button" aria-pressed={!after} onClick={() => setAfter(false)}>First attempt</button>
        <button type="button" aria-pressed={after} onClick={() => setAfter(true)}>After coaching</button>
      </div>
      <div className="us-demo-body" aria-live="polite">
        {after ? (
          <div key={`a${tab}`} className="us-in">
            <ol className="us-prep">
              {d.after.map(([label, text], i) => <li key={i}><b>{label}</b><span>{text}</span></li>)}
            </ol>
            <p className="us-follow"><b>Then we practice the follow-up</b>“{d.followUp}”</p>
          </div>
        ) : (
          <div key={`b${tab}`} className="us-in">
            <p className="us-first">“{d.before}”</p>
            <div className="us-note">
              <img src={marouanePhoto} alt="" width="52" height="52" />
              <p><b>Marouane’s feedback</b>“{d.feedback}”</p>
            </div>
            <button type="button" className="us-btn us-btn--full us-retry" onClick={() => setAfter(true)}>See the second attempt</button>
          </div>
        )}
      </div>
    </div>
  );
}

function Ladder() {
  const [level, setLevel] = useState(4);
  const [name, step] = LEVELS[level - 1];
  return (
    <div>
      <div className="us-ladder" role="group" aria-label="Ten exposure levels">
        {LEVELS.map(([n], i) => (
          <button type="button" key={n} aria-label={`Level ${i + 1}: ${n}`} aria-pressed={i + 1 === level} className={cx(i < level && "is-on")} onClick={() => setLevel(i + 1)}>
            <i style={{ height: `${(i + 1) * 10}%` }} />
          </button>
        ))}
      </div>
      <ol className="us-stages">
        {STAGES.map(([title, from, to]) => (
          <li key={title} className={cx(level >= from && level <= to && "is-now")} style={{ gridColumn: `span ${to - from + 1}` }}>{title}</li>
        ))}
      </ol>
      <div className="us-level" aria-live="polite">
        <small>Level {level} of 10</small>
        <strong>{name}</strong>
        <span>{step}</span>
      </div>
      <p className="us-hint">Tap a bar to see each step</p>
    </div>
  );
}

/* A short from Marouane's YouTube channel. The player and its captions load only after a click. */
function CoachVideo() {
  const [play, setPlay] = useState(false);
  return (
    <figure className="us-short">
      <div>
        {play ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${COACH_VIDEO.id}?autoplay=1&playsinline=1&rel=0&cc_load_policy=1&cc_lang_pref=en`}
            title={COACH_VIDEO.title}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button type="button" className="yt-facade" onClick={() => setPlay(true)} aria-label={`Play video, 1 minute: ${COACH_VIDEO.title}`}>
            <img src="/us/coach-video.webp" alt="" width="399" height="720" loading="lazy" decoding="async" />
            <span className="yt-play" aria-hidden="true" />
          </button>
        )}
      </div>
      <figcaption>Watch a 1-minute lesson</figcaption>
    </figure>
  );
}

export default function UsLanding() {
  const [packId, setPackId] = useState(null);
  const [sticky, setSticky] = useState(false);
  const [wantsCall, setWantsCall] = useState(false);
  const heroRef = useRef(null);
  const packsRef = useRef(null);
  const bookRef = useRef(null);
  const checkoutFailed = new URLSearchParams(window.location.search).get("checkout") === "error";
  const pack = PACKAGES.find((p) => p.id === packId);
  const note = pack ? `I'm interested in ${pack.name} (${pack.hours} hours). My situation: ` : "";

  // The page is drawn after the browser looks for #packages, so go there now (for example, back from Stripe).
  useEffect(() => {
    if (!/^#[\w-]+$/.test(window.location.hash)) return;
    if (window.location.hash === "#book") setWantsCall(true);
    document.querySelector(window.location.hash)?.scrollIntoView({ behavior: "instant" });
  }, []);

  // The phone bar shows only after the hero, and never over the calendar.
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const on = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => on.set(e.target, e.isIntersecting));
      setSticky(![...on.values()].some(Boolean));
    });
    io.observe(heroRef.current);
    io.observe(bookRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    // Counts only when the packages stay on screen for a second, not when a booking link scrolls past them.
    let timer;
    const io = new IntersectionObserver(([e]) => {
      window.clearTimeout(timer);
      if (e.isIntersecting) timer = window.setTimeout(() => { track("packages_view"); io.disconnect(); }, 1000);
    }, { rootMargin: "0px 0px -35% 0px" });
    io.observe(packsRef.current);
    return () => { window.clearTimeout(timer); io.disconnect(); };
  }, []);

  const choose = (id, placement) => {
    setPackId(id);
    if (id) track("package_select", { package: id, placement });
  };
  // Any booking link starts loading the calendar at once, so it is there when the page arrives.
  const onAnyClick = (e) => { if (e.target.closest?.('a[href="#book"]')) setWantsCall(true); };

  return (
    <div className="us" id="top" onClick={onAnyClick}>
      <header className="us-nav">
        <a href="#top" aria-label="The Speaker's Gym, back to top"><img src={brandLogo} alt="The Speaker's Gym" width="64" height="64" /></a>
        <nav aria-label="Page sections">
          <a href="#method">Method</a>
          <a href="#results">Results</a>
          <a href="#packages">Packages</a>
          <a href="#faq">FAQ</a>
        </nav>
        <a href="#packages" className="us-nav-price">Packages</a>
        <BookLink placement="nav" className="us-btn--small">Book a free call</BookLink>
      </header>

      <main>
        <section className="us-hero" ref={heroRef}>
          <HeroVideo />
          <div className="us-hero-in">
            <div className="us-hero-copy">
              <p className="us-kicker">Private online speaking coaching with Marouane</p>
              <h1>You had the answer. <em>Someone else said it.</em></h1>
              <p className="us-lede">Bring your next meeting, client call, or presentation. We’ll practice how to make your point clearly, speak up sooner, and handle the question you didn’t see coming.</p>
              <p className="us-from"><b>{PACKAGES[0].hours} hours of private coaching for ${PACKAGES[0].price} USD</b></p>
              <div className="us-hero-cta">
                <BookLink placement="hero" className="us-btn--big">{CTA}</BookLink>
                <p className="us-fine">Free 30-minute video call. No card needed.</p>
                <a href="#packages" className="us-link">Compare packages</a>
              </div>
            </div>
            <div className="us-portrait">
              <VoiceLine />
              <img src={marouanePhoto} alt="Marouane Al Mandri, public speaking coach" width="680" height="680" fetchpriority="high" />
              <p><b>Marouane Al Mandri</b>Your coach</p>
            </div>
          </div>
          <ul className="us-proof">
            <li><b>200+</b>professionals trained</li>
            <li><b>1-on-1</b>every hour, live with Marouane</li>
            <li><b>10</b>levels of real-world practice</li>
          </ul>
        </section>

        <section className="us-band" id="practice">
          <div className="us-sec us-split">
            <Reveal>
              <h2>Try one correction. <em>Same idea, said clearly.</em></h2>
              <p className="us-sub">This is how a session works. You answer, you get one specific note, and you go again. The second attempt uses PREP: Point, Reason, Example, Point.</p>
              <p className="us-hint us-hint--left">Fictional exercise. In coaching, we use your own situations.</p>
              <a href="#packages" className="us-link us-only-wide">Compare packages</a>
            </Reveal>
            <Reveal delay={100}>
              <PrepDemo />
              <a href="#packages" className="us-link us-only-phone">Compare packages</a>
            </Reveal>
          </div>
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

        <section className="us-band" id="method">
          <div className="us-sec">
            <Reveal>
              <h2>Learn the technique. <em>Then use it at work.</em></h2>
              <p className="us-sub">You build the skill with Marouane, then take it into your real workday one manageable step at a time.</p>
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
            <Reveal>
              <div className="us-mission">
                <h3>Your first real-world mission</h3>
                <p>“{MISSION}”</p>
              </div>
            </Reveal>
            <Reveal><p className="us-line">Technique builds the skill. <em>Exposure gives you access to it under pressure.</em></p></Reveal>
          </div>
        </section>

        <section className="us-sec" id="results">
          <Reveal>
            <h2>Hear it from <em>people who trained with Marouane.</em></h2>
            <p className="us-sub">Workshop and course participants, in their own words.</p>
          </Reveal>
          <div className="us-videos" tabIndex={0} role="region" aria-label="Student testimonial videos">
            {VIDEOS.map(([id, name, role, quote]) => (
              <figure key={id}>
                <div className="us-embed"><YouTubeEmbed id={id} title={`${name}'s testimonial`} /></div>
                <figcaption>
                  <blockquote>“{quote}”</blockquote>
                  <cite><b>{name}</b><span>{[TESTIMONIAL_CONTEXT[id], role].filter(Boolean).join(". ")}</span></cite>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="us-hint us-swipe">Swipe for more stories</p>
        </section>

        <section className="us-sec" id="packages" ref={packsRef}>
          <Reveal>
            <h2>What do you need to <em>be ready for?</em></h2>
            <p className="us-sub">Every hour is private, live and online with Marouane. Buy now if you know what you need, or talk it through on a free call first.</p>
          </Reveal>
          {checkoutFailed && <p className="us-alert" role="alert">The payment page did not open, and you have not been charged. Please try again, or email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>}
          <div className="us-packs">
            {PACKAGES.map((p) => (
              <Reveal key={p.id}>
                <article className={cx("us-pack", p.id === "lead" && "us-pack--main")}>
                  {p.badge && <span className="us-badge">{p.badge}</span>}
                  <h3>{p.name}</h3>
                  <p className="us-for">{p.forWho}</p>
                  <div className="us-price">
                    <strong><sup>$</sup>{p.price}</strong>
                    <span><b>{p.hours} hours</b>USD total<small>{perHour(p)}</small></span>
                  </div>
                  {p.plus && <p className="us-incl">{p.plus}</p>}
                  <ul>{p.items.map((t) => <li key={t}><Check />{t}</li>)}</ul>
                  <BuyButton pack={p} className={cx("us-btn us-btn--full", p.id !== "lead" && "us-btn--line")}>
                    Buy {p.hours} hours for ${p.price}<span className="us-sr">, {p.name}</span>
                  </BuyButton>
                  <a href="#book" className="us-link us-first-call" onClick={() => { track("book_call_click", { placement: "package", package: p.id }); choose(p.id, "card"); }}>
                    Book a free call first<span className="us-sr"> about {p.name}</span>
                  </a>
                </article>
              </Reveal>
            ))}
          </div>
          <p className="us-next-step">One payment in US dollars on Stripe’s secure page. The free call needs no card.</p>
          <Reveal>
            <div className="us-guide">
              <h3>Not sure which one fits?</h3>
              <dl>{PACKAGES.map((p) => <div key={p.id}><dt>{p.fit}</dt><dd>{p.hours} hours</dd></div>)}</dl>
            </div>
          </Reveal>
        </section>

        <section className="us-band">
          <div className="us-sec us-coach">
            <Reveal><CoachVideo /></Reveal>
            <Reveal delay={100}>
              <h2>Hi, I'm Marouane.</h2>
              <p>I know what it feels like to have the knowledge but struggle to say it clearly. To freeze in meetings, ramble under pressure, or go unnoticed.</p>
              <p>I built The Speaker's Gym because <b>communication is a skill, not a talent</b>. No generic tips. No “just be confident.” Just structured practice, honest feedback and a system that works in real situations.</p>
            </Reveal>
          </div>
        </section>

        <section className="us-sec us-book" id="book" ref={bookRef}>
          <div className="us-book-copy">
            <h2>What’s the next conversation <em>you want to get right?</em></h2>
            <p className="us-sub">Bring a meeting, presentation, or question you’re preparing for. In 30 minutes, we’ll identify where you get stuck, decide what to practice first, and see which package fits. You can use a fictional example to keep work details private.</p>
            <p className="us-freeline"><b>Free strategy call.</b> 30 minutes on video. No card needed.</p>
          </div>
          <div className="us-book-panel">
            <fieldset>
              <legend>Interested in a package? <span>Optional</span></legend>
              {PACKAGES.map((p) => (
                <button type="button" key={p.id} aria-pressed={p.id === packId} onClick={() => choose(p.id === packId ? null : p.id, "booking")}>
                  {p.name}<small>{p.hours} hours, ${p.price}</small>
                </button>
              ))}
            </fieldset>
            <div className="us-picked" role="status">
              {pack && (
                <>
                  <p><b>{pack.name}</b>{pack.hours} hours, ${pack.price} USD total. You are booking the free call, not buying.</p>
                  <button type="button" onClick={() => choose(null)}>Clear</button>
                  <BuyButton pack={pack}>Skip the call and buy now</BuyButton>
                </>
              )}
            </div>
            <CalendlyInline note={note} eager={wantsCall} />
          </div>
        </section>

        <section className="us-band" id="faq">
          <div className="us-sec us-faqs">
            <Reveal><h2>Questions, <em>answered.</em></h2></Reveal>
            <div>
              {FAQS.map(([q, a]) => <details key={q}><summary>{q}<i aria-hidden="true">+</i></summary><p>{a}</p></details>)}
            </div>
            <BookLink placement="faq" className="us-btn--big">{CTA}</BookLink>
          </div>
        </section>
      </main>

      <footer className="us-foot">
        <img src={brandLogo} alt="The Speaker's Gym" width="96" height="96" loading="lazy" />
        <p><a href={`mailto:${EMAIL}`}>{EMAIL}</a><a href="https://www.instagram.com/speakers_gym/" target="_blank" rel="noopener noreferrer">@speakers_gym</a><a href="/privacy">Privacy Policy</a></p>
        <p>© {new Date().getFullYear()} The Speaker's Gym</p>
      </footer>

      <div className={cx("us-sticky", sticky && "is-on")} inert={sticky ? undefined : ""}>
        <a href="#packages">See prices</a>
        <BookLink placement="sticky">Book a free call</BookLink>
      </div>
    </div>
  );
}
