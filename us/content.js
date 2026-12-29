/* All copy and prices for the US landing page (/us). Edit words here. Packages and prices are in packages.js. */

export const CTA = "Book a free strategy call";

export { PACKAGES } from "./packages.js";

/* [what it feels like, what you train instead, how it changes, voice-wave shape before] */
export const STRUGGLES = [
  ["You wait for the right moment to speak. Then the meeting ends.", "Speak up early", "Make your point while it can still shape the decision.", "late"],
  ["It is clear in your head. It comes out tangled.", "Explain it clearly", "Lead with the point, back it up, and stop when it lands.", "tangled"],
  ["Someone asks, “What do you think?” and your mind goes blank.", "Think on the spot", "Take a calm pause and answer with a structure you trust.", "blank"],
];

/* Fictional exercises. `after` follows PREP: Point, Reason, Example, Point. */
export const DEMOS = [
  {
    tab: "In a meeting",
    label: "Your manager asks",
    ask: "“Should we push the launch?”",
    before: "We’re still waiting on a couple of tests, so I was thinking maybe we should look at moving the date.",
    feedback: "You gave me the background. Now tell me what you want me to approve. Start there, then pause.",
    after: [
      ["Point", "I recommend moving the launch back one week."],
      ["Reason", "Two critical tests are still open."],
      ["Example", "Last time we shipped early, support spent ten days fixing issues."],
      ["Point", "Can we agree on the new date today?"],
    ],
    followUp: "What would it take to keep the original date?",
  },
  {
    tab: "On the spot",
    label: "A director asks",
    ask: "“Why are we over budget?”",
    before: "There were a few things. The vendor was late, so we had to switch, but actually it started before that.",
    feedback: "You started at the beginning of the story. Give me the cause in one sentence, then let them ask.",
    after: [
      ["Point", "We’re over because we had to change one vendor."],
      ["Reason", "The original supplier missed the deadline."],
      ["Example", "The new one cost 8% more and kept the client’s date safe."],
      ["Point", "It’s a one-time cost, and I can show you the breakdown."],
    ],
    followUp: "Could we have seen this coming?",
  },
  {
    tab: "Presenting",
    label: "The moment",
    ask: "Your opening line",
    before: "Can everyone see my screen? Today I’m going to go through some slides about our onboarding numbers.",
    feedback: "You opened with your slides. Open with what is at stake. Look up, say it, then pause.",
    after: [
      ["Point", "We lose one in three new customers in the first week."],
      ["Reason", "They never reach the feature they paid for."],
      ["Example", "One customer told us, “I gave up looking for it.”"],
      ["Point", "Today I’m asking you to approve a fix for that first week."],
    ],
    followUp: "How do you know the first week is the problem?",
  },
];

export const SKILLS = [
  ["Structure", "Say it so it makes sense"],
  ["Volume", "Be heard the first time"],
  ["Pace", "Slow down and stay composed"],
  ["Pauses", "Own the silence, drop the filler"],
  ["Pitch", "Sound like you mean it"],
  ["Storytelling", "Make people remember it"],
];

/* The ten levels from the homepage, each with a workplace step. */
export const LEVELS = [
  ["Become Visible", "Turn your camera on and greet people by name."],
  ["Initiate", "Start the small talk before the meeting begins."],
  ["Participate", "Give a clear answer when someone invites you in."],
  ["Volunteer", "Make one point without waiting to be asked."],
  ["Hold the Floor", "Speak for a full minute without rushing to finish."],
  ["Disagree Respectfully", "Say “I see it differently,” and explain why."],
  ["Lead a Moment", "Run one agenda item from start to finish."],
  ["Speak Under Pressure", "Take the tough question and stay clear."],
  ["Influence", "Pitch your idea and ask for the decision."],
  ["Full Expression", "Present as yourself, with your full personality."],
];

/* [name, first level, last level], so the path is readable without tapping. */
export const STAGES = [
  ["Speak once", 1, 4],
  ["Hold the floor", 5, 6],
  ["Lead the discussion", 7, 10],
];

/* What every package includes, from the 1-on-1 program on the other pages. [icon, title, detail] */
export const INCLUDED = [
  ["feedback", "Personal feedback from Marouane", "On your sessions, the practice you post and the real moments you try it in."],
  ["app", "The Speaker’s Gym app", "Daily speaking practice between sessions, with AI feedback."],
  ["community", "The private community", "People on the same journey, plus the WhatsApp group and member meetups."],
  ["portal", "Your own portal", "Your plan, your practice and your progress in one place."],
  ["course", "The full MOUN Academy course", "Three hours of lessons to go deeper at your own pace."],
  ["plan", "A roadmap built around you", "Your goals, your workplace and your next real step."],
];
/* The short version on each package card. */
export const CARD_INCLUDES = ["Marouane’s personal feedback", "Speaker’s Gym app, with AI", "Community and WhatsApp", "Your portal and full course"];

/* The moving line under the hero. */
export const MOMENTS = ["Team meetings", "Client calls", "Job interviews", "Leadership updates", "Presentations", "Negotiations", "Tough questions", "Networking"];

/* What happens on the free call. */
export const CALL_STEPS = [
  ["Bring one real situation.", "A meeting, presentation or question you’re preparing for."],
  ["Find where you get stuck.", "You and Marouane work out what gets in the way."],
  ["Leave knowing what to practice first.", "And which package fits, if you want to continue."],
];

/* Where each testimonial comes from, based only on what the person says on camera. */
export const TESTIMONIAL_CONTEXT = {
  AmX2dVv8qcM: "MOUN Academy course",
  cm3G7biEwHI: "Two-hour workshop",
  Kctzf04s41c: "Workshop",
  QzFvN_5MPWI: "MOUN Academy session",
  fiyvwTk2Iq4: "Workshop",
  XQ5x8_tnI7M: "Two-hour workshop",
};

/* The first three show at once; the rest open with "Show 3 more stories". */
export const STORY_ORDER = ["QzFvN_5MPWI", "cm3G7biEwHI", "AmX2dVv8qcM", "Kctzf04s41c", "fiyvwTk2Iq4", "XQ5x8_tnI7M"];

/* A public 62-second short from the Speaker's Gym YouTube channel. */
export const COACH_VIDEO = { id: "kSHpN2U9GWI", title: "How to join a conversation without interrupting" };

export const FAQS = [
  ["How does private coaching work?", "Every hour is live, online and 1-on-1 with Marouane. You speak, you get a specific correction, and you try it again. Then you take one manageable step into a real meeting, and we review what happened."],
  ["What can I bring to a session?", "A meeting, client call, presentation or question you are preparing for. If the details are confidential, use a fictional version. We can practice the same skill without them."],
  ["How are the hours scheduled?", "You and Marouane agree on session times together. If you have a deadline, book the free call before you buy, so you can check the timing together."],
  ["Which time zone are the times in?", "Yours. The calendar uses the time zone on your device, and you can change it in the calendar."],
  ["Which package should I choose?", "If you hold back in meetings, start with 4 hours. If you lose your footing when others push back, look at 8. If you have a presentation to prepare, look at 12. If you are not sure, book the free call and decide after it."],
  ["Do I need the free call before I buy?", "No. If you know what you need, you can buy a package right away. If you want to talk it through first, book the free 30-minute call. It needs no card and does not commit you to a package."],
  ["What is included besides the sessions?", "Every package comes with personal feedback from Marouane, the Speaker’s Gym app with AI feedback, the private community and WhatsApp group, the MOUN Academy course, your own portal and a roadmap built around you. You have access for as long as you are enrolled in your package."],
  ["What happens after I buy?", "You pay once, in US dollars, on Stripe’s secure payment page. Your access details come by email. You and Marouane agree on your session times, and you start with the situation you want to handle first."],
];
