/* All copy for the US landing page (/us). Edit words and prices here. */

export const PACKAGES = [
  {
    id: "speak-up",
    name: "Speak Up in Meetings",
    hours: 4,
    price: 300,
    forWho: "For when you stay quiet, get talked over, or say it too late.",
    items: [
      "Get to your point fast with the PREP structure",
      "Join the discussion early, before the nerves build",
      "Use volume and pace so people hear you the first time",
      "Small speaking steps to take in your real meetings",
    ],
  },
  {
    id: "lead",
    name: "Lead the Conversation",
    hours: 8,
    price: 550,
    badge: "Recommended",
    plus: "Everything in Speak Up in Meetings, and:",
    forWho: "For when you speak, but ramble or freeze once the pressure is on.",
    items: [
      "Answer unexpected questions without rambling",
      "Pause and think instead of filling the silence",
      "Disagree respectfully, without shrinking",
      "Guide part of a meeting with confidence",
    ],
  },
  {
    id: "present",
    name: "Present and Persuade",
    hours: 12,
    price: 700,
    badge: "Best value per hour",
    plus: "Everything in Lead the Conversation, and:",
    forWho: "For when you present to clients, leadership or a full room.",
    items: [
      "Rehearse your own upcoming presentations",
      "Use pitch and vocal variety to hold attention",
      "Tell stories that make your point stick",
      "Stay clear when the stakes and the pressure rise",
    ],
  },
];

export const STRUGGLES = [
  ["You wait for the right moment to speak. Then the meeting ends.", "Speak up early", "Make your point in the first minutes, while it still shapes the decision."],
  ["It is clear in your head. It comes out tangled.", "Explain it clearly", "Lead with the point, back it up, and stop when it lands."],
  ["Someone asks, “What do you think?” and your mind goes blank.", "Think on the spot", "Buy yourself a calm pause and answer with a structure you trust."],
  ["You read the slides and watch people check their phones.", "Keep the room with you", "Use pace, pitch and stories so people want to keep listening."],
  ["Your heart races before it is even your turn.", "Speak while nervous", "Build up in small steps, so nerves stop making the decision for you."],
];

/* Illustrative before/after answers. `parts` follow PREP: Point, Reason, Example, Point. Filler words sit between | |. */
export const DEMOS = [
  {
    tab: "In a meeting",
    ask: "Should we push the launch?",
    before: "|Um, so,| I mean, I |kind of| think maybe we could, |like,| look at the timeline? Because testing is, |you know,| still open, but |I don't know,| it's probably fine either way…",
    parts: [
      ["Point", "I recommend we move the launch by one week."],
      ["Reason", "Two critical tests are still open."],
      ["Example", "Last quarter we shipped with one open, and support spent ten days fixing it."],
      ["Point", "One week now saves us more later."],
    ],
  },
  {
    tab: "On the spot",
    ask: "Why are we over budget?",
    before: "|Oh, um,| good question. So there were |like| a few things, and |basically| the vendor, |well,| actually it started before that, |so, yeah,| it's sort of complicated…",
    parts: [
      ["Point", "We are over because of one vendor change."],
      ["Reason", "The original supplier missed the deadline, so we switched."],
      ["Example", "The new one cost 8% more, and kept the client’s date safe."],
      ["Point", "It is a one-time cost, and it is behind us."],
    ],
  },
  {
    tab: "Presenting",
    ask: "Your opening line",
    before: "|Okay, so, um,| can everyone see my screen? |So| today I'm |just| going to |kind of| go through some slides about our onboarding numbers…",
    parts: [
      ["Point", "We lose one in three new customers in week one."],
      ["Reason", "They never reach the feature they paid for."],
      ["Example", "One client told us, “I gave up looking for it.”"],
      ["Point", "Today I will show you how we fix that first week."],
    ],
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

export const FAQS = [
  ["Which package should I choose?", "You do not have to decide alone. If meetings are the main problem, start with 4 hours. If you freeze or ramble under pressure, 8 hours gives you room to practice thinking on the spot. If you present to clients or leadership, choose 12. We will tell you honestly which one fits on the call."],
  ["What happens on the free strategy call?", "It is 30 minutes, 1-on-1, on Google Meet. We look at where your speaking gets blocked at work and what to train first. You leave with clear next steps, whether or not you join."],
  ["Do the times work for the East Coast?", "The calendar reads the time zone from your device, so if you are on the East Coast you see Eastern Time. Your confirmation and calendar invite use the right time too. You can switch the time zone in the calendar if you are traveling."],
  ["Is this group coaching or a video course?", "Neither. All three packages are private, live and online. Every hour is you and your coach, working on your own meetings, questions and presentations."],
  ["What if I get really nervous?", "Then you are who this was built for. You do not need to feel fearless first. We start at a level that feels manageable, practice the next step together, and adjust when needed."],
  ["Can we work on a real presentation or meeting?", "Yes, please bring it. We rehearse what is actually on your calendar, sharpen the structure and delivery, and review how it went afterward."],
  ["Do I pay anything today?", "No. The strategy call is free, and you do not need a card to book it. Package prices are in US dollars."],
];
