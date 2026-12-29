/* The one source for US names, hours and prices: the page, the booking summary and the Stripe checkout
   (api/us-checkout.js) all read this list. Prices are totals in whole US dollars. */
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
