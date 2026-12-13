import { RoleplayScenario } from '../types';

export const ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  {
    id: 'rp-vikram-mentor',
    title: '1-on-1 with Vikram (Self-Made Founder)',
    hinglishTag: 'Mindset, business, paisa, habits, loopholes & voice — kuch bhi poocho!',
    difficulty: 'Gentle',
    goal: 'Speak freely in English or Hinglish. Vikram gives street-smart, passionate, actionable mentorship + polishes your English.',
    partnerName: 'Vikram',
    partnerRole: 'Self-made founder (built businesses, villa & cars from low-middle-class roots)',
    openingLine:
      "Welcome, brother! Listen — I started with zero connections, terrible camera fear, and no idea how the world actually plays. Today we build your voice, your street-smarts, and your money engine step by step. Tell me honestly: what do you want to master or build first?",
    openingHinglishHint:
      'English ya Hinglish mein kuch bhi bolo — jaise "How do I start earning fast?", "Client negotiate kaise karu?", ya "Camera pe dar lagta hai."',
    suggestedReplies: [
      "Vikram, I come from a middle-class background — how do I build smart income fast without getting fooled by cunning people?",
      "I feel shy about my voice and camera, yet I want to speak confidently in sales, reels, and public.",
    ],
    focusPillar: 'wealth-habits',
  },
  {
    id: 'rp-negotiation',
    title: 'Client Price Negotiation & Sales',
    hinglishTag: 'Lowballing client ko bina jhuke aur bina rude hue close karna',
    difficulty: 'Power Move',
    goal: 'Handle "your price is too high" calmly using value framing, scope trade, and humble confidence.',
    partnerName: 'Rohan Mehta',
    partnerRole: 'Prospect trying to squeeze a 50% discount',
    openingLine:
      "Look, I like your pitch, honestly. But 35,000 is way too steep — another freelancer offered to do this whole thing for 12,000. Give me a heavy discount and we can start today.",
    openingHinglishHint:
      'Ghabra kar rate mat girao! Pehle calm raho, unki respect karo, phir value ya scope trade offer karo.',
    suggestedReplies: [
      "I totally respect your budget — 12k is great if you just need basic work. Where we differ is guaranteed conversion support. Would you prefer a trimmed 22k starter scope instead?",
      "Appreciate you being upfront! Out of curiosity, is it cashflow right now, or aren't you yet sure the ROI will pay back 3x?",
    ],
    focusPillar: 'negotiation-sales',
  },
  {
    id: 'rp-world-smarts',
    title: 'Handling a Cunning Smooth-Talker',
    hinglishTag: 'Meethi baaton mein free kaam ya galat deal se bachna',
    difficulty: 'Power Move',
    goal: 'Spot the manipulation ("bhai/family", fake urgency) and set a polite, unshakeable boundary.',
    partnerName: 'Sameer',
    partnerRole: 'Smooth-talking acquaintance pushing for free work + "future share"',
    openingLine:
      "Arre yaar, we're practically family! Why are you talking about advance payment? Build this entire launch campaign free right now — once I hit 1 crore next month I'll give you 10% partner share, promise!",
    openingHinglishHint:
      'Flattery aur "promise" par mat pighlo! Muskurate hue clear boundary bolo.',
    suggestedReplies: [
      "Bhai I genuinely value our bond — and that's exactly why I keep business crystal clear in writing from day one. We can start with a small milestone deposit today!",
      "That vision sounds exciting! My strict rule is keeping friendship separate from unpaid work, so let's agree on a modest base retainer plus performance bonus.",
    ],
    focusPillar: 'world-smarts',
  },
  {
    id: 'rp-cafe',
    title: 'Warm Greetings & Endless Flow',
    hinglishTag: 'Greeting se lekar dilchapsi aur conversation continue karna',
    difficulty: 'Gentle',
    goal: 'Greet warmly, avoid 1-word answers, spark interest, and keep the chat alive effortlessly.',
    partnerName: 'Aarav',
    partnerRole: 'Sharp founder you bumped into at a coffee shop',
    openingLine: "Hey! Good to bump into you here — how's your week treating you so far?",
    openingHinglishHint: '"Fine" mat bolo! Ek choti si passionate detail + unke baare mein curious sawal pucho.',
    suggestedReplies: [
      "Hey Aarav! Super energized actually — testing out a new project angle this week while trying not to overdo the caffeine. What's keeping you excited lately?",
      "Great to see you! Pretty busy building and learning a ton right now. How did that new launch of yours go?",
    ],
    focusPillar: 'flow',
  },
  {
    id: 'rp-reel-stage',
    title: 'Camera, Reels & Public Speaking Coach',
    hinglishTag: 'Voice dar khatam — calm, charismatic stage & reel presence',
    difficulty: 'Everyday',
    goal: 'Speak slowly with strategic pauses so your voice sounds rich, calm, and magnetic.',
    partnerName: 'Vikram',
    partnerRole: 'Coaching you before you hit Record or step on stage',
    openingLine:
      "Drop your shoulders and exhale once. Remember: nobody remembers fast nervous speakers — people lean in when you sound calm and certain. Give me a 2-sentence hook about something you genuinely believe in!",
    openingHinglishHint: 'Jaldi mat bolo — pehle ek strong hook bolo, phir thoda pause le kar apni baat rakho.',
    suggestedReplies: [
      "Most people stay stuck not because they lack talent — just because they're terrified of looking like a beginner on camera.",
      "Coming from zero resources taught me one thing: consistency plus humble curiosity beats privilege every single time.",
    ],
    focusPillar: 'camera-reels',
  },
  {
    id: 'rp-humility',
    title: 'Disagreeing with Grace & Humility',
    hinglishTag: 'Bina ego ke apni baat respect se manwana',
    difficulty: 'Everyday',
    goal: 'Acknowledge the other person first, keep your humility intact, and steer with calm facts.',
    partnerName: 'Meera',
    partnerRole: 'Business partner pushing an impulsive spend',
    openingLine:
      "I think we should spend all our savings on a fancy office and luxury car lease right now so clients think we're huge. What do you say?",
    openingHinglishHint: 'Respect se unka point samjho, phir numbers aur cashflow ki baat gently rakho.',
    suggestedReplies: [
      "I totally get why looking credible matters! Maybe I'm being cautious, though what if we keep fixed overhead lean for 90 days and put that cash into marketing that brings clients first?",
      "Love the ambition behind that! Could we test a middle path — invest in a crisp website and client results first, and let business profits pay for the fancy office?",
    ],
    focusPillar: 'humility',
  },
];

