/* All copy and prices for the US landing page (/us). Edit words and prices here. */

export const CTA = "Book a free strategy call";

/* The one source for US names, hours, prices and the booking summary. Prices are totals in USD. */
export const PACKAGES = [
  {
    id: "speak-up",
    name: "Speak Up in Meetings",
    hours: 4,
    price: 300,
    fit: "You have the idea, but wait too long to say it",
    forWho: "For someone who has an idea but waits too long to say it.",
    items: [
      "Turn a rambling update into a 60-second recommendation using PREP.",
      "Use volume, pace, pitch and pauses to make the main point land.",
      "Practice entering a discussion early and answering a follow-up.",
      "Take one manageable speaking challenge into a real meeting.",
    ],
  },
  {
    id: "lead",
    name: "Lead the Conversation",
    hours: 8,
    price: 550,
    badge: "Recommended",
    fit: "You speak, but lose your footing when others push back",
    forWho: "For someone who needs to guide a discussion when others push back.",
    plus: "Everything in the four-hour package, plus four hours to practice under pressure.",
    items: [
      "Use eye contact, posture and gestures to support your message.",
      "Role-play interruptions, objections and respectful disagreement.",
      "Practice pausing, recovering when you lose your words and bringing the discussion back to a decision.",
    ],
  },
  {
    id: "present",
    name: "Present and Persuade",
    hours: 12,
    price: 700,
    badge: "Best value per hour",
    fit: "You are presenting to clients, leadership or a larger room",
    forWho: "For someone presenting to clients, leadership or a larger audience.",
    plus: "Everything in the eight-hour package, plus four hours to prepare a presentation for $150 more.",
    items: [
      "Turn technical details into a story your audience can follow.",
      "Build an opening that earns attention and close with a clear request.",
      "Rehearse a full presentation, handle tough questions and retry difficult sections with feedback.",
    ],
  },
];

export const perHour = (p) => `$${(p.price / p.hours).toFixed(2).replace(/\.00$/, "")}/hour`;

export const STRUGGLES = [
  ["You wait for the right moment to speak. Then the meeting ends.", "Speak up early", "Make your point while it can still shape the decision."],
  ["It is clear in your head. It comes out tangled.", "Explain it clearly", "Lead with the point, back it up, and stop when it lands."],
  ["Someone asks, “What do you think?” and your mind goes blank.", "Think on the spot", "Take a calm pause and answer with a structure you trust."],
  ["You read the slides and watch people check their phones.", "Keep the room with you", "Use pace, pitch and stories so people want to listen."],
  ["Your heart races before it is even your turn.", "Speak while nervous", "Build up in small steps, so nerves stop deciding for you."],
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

export const MISSION = "At your next team meeting, give your recommendation in the first five minutes. We’ll review what happened together.";

/* Where each testimonial comes from, based only on what the person says on camera. */
export const TESTIMONIAL_CONTEXT = {
  AmX2dVv8qcM: "MOUN Academy course",
  cm3G7biEwHI: "Two-hour workshop",
  Kctzf04s41c: "Workshop",
  QzFvN_5MPWI: "MOUN Academy session",
  fiyvwTk2Iq4: "Workshop",
  XQ5x8_tnI7M: "Two-hour workshop",
};

/* A public 62-second short from the Speaker's Gym YouTube channel. */
export const COACH_VIDEO = { id: "kSHpN2U9GWI", title: "How to join a conversation without interrupting" };

export const FAQS = [
  ["How does private coaching work?", "Every hour is live, online and 1-on-1 with Marouane. You speak, you get a specific correction, and you try it again. Then you take one manageable step into a real meeting, and we review what happened."],
  ["What can I bring to a session?", "A meeting, client call, presentation or question you are preparing for. If the details are confidential, use a fictional version. We can practice the same skill without them."],
  ["How are the hours scheduled?", "You and Marouane agree on session times together. Bring your calendar and any deadline to the strategy call, so you can check the timing before you decide."],
  ["Which time zone are the times in?", "Yours. The calendar uses the time zone on your device, and you can change it in the calendar."],
  ["Which package should I choose?", "If you hold back in meetings, start with 4 hours. If you lose your footing when others push back, look at 8. If you have a presentation to prepare, look at 12. You do not have to decide before the call."],
  ["What is free, and what is paid?", "The 30-minute strategy call is free and needs no card. Coaching packages are paid separately, starting at $300 USD in total. Booking the call does not commit you to a package."],
];
