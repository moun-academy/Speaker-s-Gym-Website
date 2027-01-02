import { useEffect, useRef, useState } from "react";
import brandLogo from "../Logo.webp";
import marouanePhoto from "../Marouane.webp";
import HeroVideo from "../HeroVideo.jsx";
import YouTubeEmbed from "../YouTubeEmbed.jsx";
import groupPhoto from "../hero-video-thumbnail.webp";
import { VIDEOS } from "../testimonials.js";
import CalendlyInline from "./CalendlyInline.jsx";
import { hasMarketingConsent } from "../metaTracking.js";
import { track, trackCheckout } from "./track.js";
import { CALL_STEPS, CARD_INCLUDES, COACH_VIDEO, CTA, DEMOS, FAQS, INCLUDED, LEVELS, MOMENTS, PACKAGES, SKILLS, STAGES, STORY_ORDER, STRUGGLES, TESTIMONIAL_CONTEXT } from "./content.js";
import "./UsLanding.css";

const cx = (...c) => c.filter(Boolean).join(" ");
const STORIES = STORY_ORDER.map((id) => {
  const [, name, role, quote] = VIDEOS.find(([v]) => v === id);
  // Seta's quote opens with a line about another club; the page uses the part about Marouane.
  const short = quote.replace("I've learned a lot in this club. But what", "What");
  return { id, name, quote: short, about: [TESTIMONIAL_CONTEXT[id], role].filter(Boolean).join(". ") };
});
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
      {hasMarketingConsent() && <input type="hidden" name="sg_marketing" value="yes" />}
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

/* A drawn cover for the lesson video. YouTube loads only after a click. */
function ClickVideo({ id, title, params, label, children }) {
  const [play, setPlay] = useState(false);
  if (play) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0${params || ""}`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; web-share"
        allowFullScreen
      />
    );
  }
  return (
    <button type="button" className="yt-facade us-cover" onClick={() => setPlay(true)} aria-label={label}>
      {children}
      <span className="yt-play" aria-hidden="true" />
    </button>
  );
}

function CoachVideo() {
  return (
    <figure className="us-short">
      <div>
        <ClickVideo id={COACH_VIDEO.id} title={COACH_VIDEO.title} params="&cc_load_policy=1&cc_lang_pref=en" label={`Play video, 1 minute: ${COACH_VIDEO.title}`}>
          <small>1-minute lesson</small>
          <strong>{COACH_VIDEO.title}</strong>
          <img src={marouanePhoto} alt="" width="680" height="680" loading="lazy" decoding="async" />
        </ClickVideo>
      </div>
      <figcaption>Watch a 1-minute lesson</figcaption>
    </figure>
  );
}

/* What a voice looks like: arriving late, tangled, going blank, and clear with calm pauses. Bar heights in %. */
const WAVES = {
  late: [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 14, 26, 20, 10],
  tangled: [30, 90, 14, 70, 100, 22, 60, 12, 84, 40, 96, 18, 52, 78, 10, 92, 34, 66, 16, 100, 44, 12, 74, 28],
  blank: [40, 64, 52, 30, 16, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 12, 8, 6],
  clear: [44, 72, 96, 80, 54, 8, 8, 50, 78, 100, 86, 62, 40, 8, 8, 56, 84, 100, 90, 70, 48, 30, 16, 8],
};
function Wave({ shape }) {
  return <div className="us-wave" aria-hidden="true">{WAVES[shape].map((h, i) => <i key={i} style={{ height: `${h}%`, "--i": i }} />)}</div>;
}

const ICONS = {
  feedback: "M4 5h16v11H9l-5 4zM8 9h8M8 12h5",
  app: "M7 3h10v18H7zM11 18h2M10 8v4M12 7v6M14 9v2",
  community: "M9 11a3 3 0 100-6 3 3 0 000 6zM3 19c0-3 2.7-5 6-5s6 2 6 5M16 5.5a3 3 0 010 5.200M17.5 14.300c2.1.6 3.5 2.3 3.5 4.7",
  portal: "M3 5h18v14H3zM3 9h18M7 13h5M7 16h8",
  course: "M4 5h16v14H4zM10 9l5 3-5 3z",
  plan: "M5 20V4M5 5h12l-2.5 3.500L17 12H5",
};
const Icon = ({ name }) => <svg className="us-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[name]} /></svg>;

/* A slow moving line of the moments people prepare for. The list is there twice so the loop has no gap. */
function Moments() {
  return (
    <div className="us-moments">
      <p className="us-sr">Practice for: {MOMENTS.join(", ")}.</p>
      <div aria-hidden="true">{[...MOMENTS, ...MOMENTS].map((m, i) => <span key={i}>{m}</span>)}</div>
    </div>
  );
}

/* One voice filling the room: quiet at the edges, full in the middle, with two calm pauses. */
const ROOM = Array.from({ length: 64 }, (_, i) => {
  if ([21, 22, 43, 44].includes(i)) return 3;
  const swell = Math.sin((Math.PI * (i + 0.5)) / 64) ** 1.4;
  return Math.round(5 + 95 * swell * (0.5 + 0.5 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6 + 1))));
});
function RoomWave() {
  const [ref, seen] = useSeen(0.4);
  return <div ref={ref} className={cx("us-roomwave", seen && "is-in")} aria-hidden="true">{ROOM.map((h, i) => <i key={i} style={{ height: `${h}%`, "--d": Math.round(Math.abs(i - 31.5)) }} />)}</div>;
}

/* Words light up one after another when the line comes on screen. */
function SpokenLine({ children, em }) {
  const [ref, seen] = useSeen(0.5);
  const first = children.split(" ");
  const line = (words, from) => words.map((w, i) => <i key={w} style={{ "--i": from + i }}>{w} </i>);
  return (
    <h2 ref={ref} className={cx("us-spoken", seen && "is-in")}>
      <span>{line(first, 0)}</span>
      <em>{line(em.split(" "), first.length)}</em>
    </h2>
  );
}

export default function UsLanding() {
  const [packId, setPackId] = useState(null);
  const [sticky, setSticky] = useState(false);
  const [allStories, setAllStories] = useState(false);
  // On phones the package details start closed, so the three prices are easy to compare.
  const [wide] = useState(() => window.matchMedia("(min-width: 981px)").matches);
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
            <li><b>Over a decade</b>coaching communication</li>
            <li><b>3 countries</b>Canada, UAE, Czech Republic</li>
            <li><b>1-on-1</b>every hour, with Marouane</li>
          </ul>
        </section>

        <Moments />

        <section className="us-light" id="results">
          <div className="us-sec">
            <div className="us-group">
              <Reveal>
                <h2>Real people. <em>Real practice.</em></h2>
                <p className="us-sub">Workshop and course participants, in their own words.</p>
              </Reveal>
              <Reveal delay={100}>
                <figure>
                  <img src={groupPhoto} alt="Marouane seated in the middle of a group of smiling workshop participants" width="1280" height="853" loading="lazy" decoding="async" />
                  <figcaption>Marouane with workshop participants</figcaption>
                </figure>
              </Reveal>
            </div>
            <div className="us-videos" tabIndex={0} role="region" aria-label="Student testimonial videos">
              {(allStories ? STORIES : STORIES.slice(0, 3)).map(({ id, name, about, quote }) => (
                <figure key={id}>
                  <div className="us-embed"><YouTubeEmbed id={id} title={`${name}'s testimonial`} /></div>
                  <figcaption>
                    <blockquote>“{quote}”</blockquote>
                    <cite><b>{name}</b><span>{about}</span></cite>
                  </figcaption>
                </figure>
              ))}
            </div>
            {!allStories && <button type="button" className="us-link us-more" onClick={() => setAllStories(true)}>Show 3 more stories</button>}
          </div>
        </section>

        <section className="us-sec" id="struggles">
          <Reveal>
            <h2>Sound <em>familiar?</em></h2>
            <p className="us-sub">You already know your subject. What you need is practice saying it when it counts.</p>
          </Reveal>
          <ul className="us-shift" tabIndex={0} aria-label="Common speaking problems and what changes with practice">
            {STRUGGLES.map(([now, title, how, shape], i) => (
              <li key={title}>
                <Reveal delay={i * 90}>
                  <div className="us-before"><small>Now</small><Wave shape={shape} /><p className="us-now">{now}</p></div>
                  <div className="us-after"><small>After practice</small><Wave shape="clear" /><h3>{title}</h3><p>{how}</p></div>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>

        <section className="us-band" id="practice">
          <div className="us-sec us-split">
            <Reveal>
              <h2>Try one correction. <em>Same idea, said clearly.</em></h2>
              <p className="us-sub">You answer, you get one specific note, and you go again. That is a session.</p>
              <p className="us-hint us-hint--left">Sample exercise. In coaching, we use your own situations.</p>
              <a href="#packages" className="us-link us-only-wide">Compare packages</a>
            </Reveal>
            <Reveal delay={100}>
              <PrepDemo />
              <a href="#packages" className="us-link us-only-phone">Compare packages</a>
            </Reveal>
          </div>
        </section>

        <section className="us-sec us-split" id="method">
          <Reveal>
            <h2>Learn the technique. <em>Then use it at work.</em></h2>
            <p className="us-sub">You practice with Marouane, then take one manageable step into your real workday. After each step, you review what happened together.</p>
            <ul className="us-skills" aria-label="Skills you train">{SKILLS.map(([k]) => <li key={k}>{k}</li>)}</ul>
          </Reveal>
          <Reveal delay={100}>
            <div className="us-steps">
              <h3>Ten levels, one step at a time</h3>
              <Ladder />
            </div>
          </Reveal>
        </section>

        <section className="us-room">
          <div className="us-sec">
            <RoomWave />
            <SpokenLine em="The room listens.">You speak.</SpokenLine>
            <Reveal delay={500}><p>It starts in one meeting. Then it follows you into the interview, the negotiation and the conversations at home. When you trust your voice, you stop holding yourself back.</p></Reveal>
          </div>
        </section>

        <section className="us-sec" id="packages" ref={packsRef}>
          <Reveal>
            <h2>What do you need to <em>be ready for?</em></h2>
            <p className="us-sub">Every hour is live and 1-on-1 with Marouane. Buy now, or talk it through on a free call first.</p>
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
                    <span><b>{p.hours} hours</b>USD total</span>
                  </div>
                  <ul className="us-gets">
                    <li><Check /><b>{p.hours} hours live, 1-on-1</b></li>
                    {CARD_INCLUDES.map((t) => <li key={t}><Check />{t}</li>)}
                  </ul>
                  <details className="us-details" open={wide}>
                    <summary>What you’ll practice<i aria-hidden="true">+</i></summary>
                    {p.plus && <p className="us-incl">{p.plus}</p>}
                    <ul>{p.items.map((t) => <li key={t}><Check />{t}</li>)}</ul>
                  </details>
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
          <p className="us-next-step">One payment in US dollars on Stripe’s secure page. No subscription.</p>

          <div className="us-included">
            <Reveal className="us-included-head">
              <h3>More than sessions. <em>Included with every package.</em></h3>
              <p className="us-sub">Marouane works with you live. Everything else keeps you moving in between, for as long as you’re enrolled.</p>
              <figure><img src="/us/portal.webp" alt="The Speaker's Gym portal, showing today’s speaking practice" width="781" height="832" loading="lazy" decoding="async" /></figure>
            </Reveal>
            <ul>
              {INCLUDED.map(([icon, title, text], i) => (
                <li key={title}><Reveal delay={i * 80}><Icon name={icon} /><div><h4>{title}</h4><p>{text}</p></div></Reveal></li>
              ))}
            </ul>
          </div>
        </section>

        <section className="us-band">
          <div className="us-sec us-coach">
            <Reveal><CoachVideo /></Reveal>
            <Reveal delay={100}>
              <h2>Meet <em>Marouane Al Mandri.</em></h2>
              <p className="us-years">Over a decade coaching communication in Dubai, Montréal and the Czech Republic, in person and online.</p>
              <p>He works with professionals who have the knowledge and want to be heard: in meetings, in presentations and under pressure.</p>
              <p>He built The Speaker's Gym on one belief: <b>communication is a skill, not a talent</b>. No generic tips. Structured practice, honest feedback and a system that works in real situations.</p>
            </Reveal>
          </div>
        </section>

        <section className="us-light" id="book" ref={bookRef}>
          <div className="us-sec us-book">
          <div className="us-book-copy">
            <h2>What’s the next conversation <em>you want to get right?</em></h2>
            <h3 className="us-call-title">Your free 30-minute call</h3>
            <ol className="us-call">
              {CALL_STEPS.map(([t, d]) => <li key={t}><b>{t}</b>{d}</li>)}
            </ol>
            <p className="us-freeline">On video. No card needed, and you don’t have to buy anything.</p>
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
          </div>
        </section>

        <section className="us-band" id="faq">
          <div className="us-sec us-faqs">
            <Reveal><h2>Questions, <em>answered.</em></h2></Reveal>
            <div>
              {FAQS.map(([q, a]) => <details key={q}><summary>{q}<i aria-hidden="true">+</i></summary><p>{a}</p></details>)}
            </div>
            <p className="us-ask">Have another question? Ask Marouane at <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
          </div>
        </section>

        <section className="us-close">
          <div className="us-sec">
            <h2>Next time you have the answer, <em>be the one who says it.</em></h2>
            <BookLink placement="closing" className="us-btn--big">{CTA}</BookLink>
            <a href="#packages" className="us-link">Or choose a package</a>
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
