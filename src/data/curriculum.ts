import {
  CuriosityFormula,
  DeadEndChallenge,
  HabitPlaybookItem,
  HumilityChallenge,
  NegotiationChallenge,
  PhraseCard,
  PillarMeta,
  ReelScript,
  WorldSmartChallenge,
} from '../types';

export const PILLARS: PillarMeta[] = [
  {
    id: 'greetings',
    title: 'Warm Greetings & Presence',
    hinglishSubtitle: 'Sirf "Hi" nahi — pehle 5 second mein warmth & confidence',
    description:
      'Open conversations with calm authority and genuine warmth so strangers, clients, and friends immediately respect and like you.',
    accentColor: '#E89D6C',
    iconName: 'Sun',
    coreRule: 'Calm Smile + Warm Greeting + Easy Hook = Instant Likability',
  },
  {
    id: 'flow',
    title: 'Keep Conversations Alive',
    hinglishSubtitle: 'Conversation ko continue kaise rakhe (zero awkward silence)',
    description:
      'Master Echo + Hook, FORD topics, and Dead-End Rescues so talks flow effortlessly in social, networking, and client rooms.',
    accentColor: '#86B89A',
    iconName: 'Waves',
    coreRule: 'Never drop a 1-word answer — always leave a small door open for the other person.',
  },
  {
    id: 'curiosity',
    title: 'Spark Interest & Curiosity',
    hinglishSubtitle: 'Baaton aur pitches mein dilchapsi kaise paida kre',
    description:
      'Turn plain updates into captivating stories and marketing hooks using contrast, pacing pauses, and curiosity gaps.',
    accentColor: '#D9A760',
    iconName: 'Sparkles',
    coreRule: 'Slow down by 15%, pause right before the twist, and make people ask "Wait, how?"',
  },
  {
    id: 'humility',
    title: 'Humility & Grounded Grace',
    hinglishSubtitle: 'Samne walo ke liye humble aur respectful kaise bane',
    description:
      'True millionaire polish: disagree without ego, stay grateful, make others feel heard, and keep soft power without shrinking.',
    accentColor: '#9AB4D6',
    iconName: 'HeartHandshake',
    coreRule: 'Humble on the outside, crystal-clear on the inside — never mistake softness for weakness.',
  },
  {
    id: 'negotiation-sales',
    title: 'Negotiation, Sales & Marketing',
    hinglishSubtitle: 'Bina gidgidaye deal close karna, pitch & persuasion',
    description:
      'Value framing, anchoring, strategic silence, handling price objections, and marketing hooks that make people want to buy from you.',
    accentColor: '#E2B059',
    iconName: 'Briefcase',
    coreRule: 'People never buy features — they buy certainty, status, or relief from a painful problem.',
  },
  {
    id: 'world-smarts',
    title: 'Street-Smarts & World Cunningness',
    hinglishSubtitle: 'Duniya ki chalaki samajhna aur shanti se khud ko bachana',
    description:
      'Spot flattery traps, free-work leeches, fake urgency, and manipulative "bhai" discounts — and shut them down politely.',
    accentColor: '#D67D7D',
    iconName: 'ShieldAlert',
    coreRule: 'Watch actions, incentives, and contracts — never fall for sweet words alone.',
  },
  {
    id: 'wealth-habits',
    title: 'Millionaire Habits, Finance & Leverage',
    hinglishSubtitle: 'Low-middle-class mindset se high-scale builder & smart loopholes',
    description:
      'Daily operating habits, money rules, buying assets before luxury cars, and legal leverage shortcuts to build & scale 10x faster.',
    accentColor: '#76C1A0',
    iconName: 'TrendingUp',
    coreRule: 'Poor habits trade time for pennies; builders create systems, distribution, and assets first — luxury comes from asset cashflow.',
  },
  {
    id: 'desi-bridge',
    title: 'Desi-to-Natural English',
    hinglishSubtitle: 'Hindi soch ko polished, effortless English mein badalna',
    description:
      'Fix direct Indian-English phrases that sound rigid or bossy, turning them into polished global founder & conversational English.',
    accentColor: '#C998B8',
    iconName: 'Languages',
    coreRule: 'Swap blunt commands ("Do one thing", "Revert fast") for warm, high-status English.',
  },
  {
    id: 'camera-reels',
    title: 'Public Speaking, Camera & Reels',
    hinglishSubtitle: 'Voice fear aur camera dar khatam — stage & reel charisma',
    description:
      'Overcome feeling your voice is "harsh", command a camera lens or stage with calm cadence, and enjoy filming reels effortlessly.',
    accentColor: '#E07A5F',
    iconName: 'Video',
    coreRule: 'Authority is calm slowness + clear pauses — shouting or rushing signals insecurity.',
  },
];

export const PHRASE_CARDS: PhraseCard[] = [
  // GREETINGS
  {
    id: 'gr-1',
    pillar: 'greetings',
    situation: 'Greeting someone warmly so they remember your energy',
    harshOrDry: 'Hi. How are you? Good.',
    warmAndNatural: "Hey! Great to see you — how has your week been treating you so far?",
    spokenGuide: "*Hey!* / *Great* to see you — / how has your *week* been treating you so far? ↓",
    hinglishWhy:
      '"How are you" par log auto-pilot mein "Fine" bol kar nikal jaate hain. "How has your week been treating you?" sun kar samne wala muskura kar asli baat batata hai.',
    followUpTip: 'Smile right before saying "Hey!" — your vocal warmth immediately doubles.',
    tags: ['Greeting', 'Warmth'],
  },
  {
    id: 'gr-2',
    pillar: 'greetings',
    situation: 'Introducing yourself at a business/networking event from humble roots',
    harshOrDry: 'I am Rohan. What is your good name?',
    warmAndNatural: "Hi, I'm Rohan — lovely to meet you! What's keeping you excited lately?",
    spokenGuide: "*Hi*, I'm Rohan — / *lovely* to meet you! / What's keeping you *excited* lately? ↓",
    hinglishWhy:
      '"What is your good name?" avoid karein. Apna naam confidence se lekar aage wale ki energy ke baare mein puchne se aap high-value aur humble dono lagte ho.',
    followUpTip: 'Keep your shoulders relaxed and look them warmly in the eyes for 2 seconds.',
    tags: ['Networking', 'First Impression'],
  },
  {
    id: 'gr-3',
    pillar: 'greetings',
    situation: 'Opening a public speech or video Reel with instant presence',
    harshOrDry: 'Hello guys welcome back to my channel today I will talk about...',
    warmAndNatural: "Quick honest question — have you ever noticed how one small habit silently decides your entire bank balance?",
    spokenGuide: "*Quick* honest question — / have you *ever* noticed / how one small *habit* / silently decides your entire bank balance? ↓",
    hinglishWhy:
      '"Hello guys" se log scroll kar dete hain. Seedhe ek sharp, relatable sawal se shuru karo — audience wahin ruk jaati hai.',
    followUpTip: 'Pause 0.6s after "question —" so listeners lean in.',
    tags: ['Public Speaking', 'Reels', 'Hook'],
  },

  // FLOW
  {
    id: 'fl-1',
    pillar: 'flow',
    situation: 'Keeping a chat flowing when someone says "Weekend was good"',
    harshOrDry: 'Oh nice. Okay.',
    warmAndNatural: "Honestly, a good weekend is underrated. Did you get time to recharge, or were you building something fun?",
    spokenGuide: "*Honestly*, a good weekend is *underrated*. / Did you get time to *recharge*, / or were you *building* something fun? ↓",
    hinglishWhy:
      '"Oh nice" baat khatam karta hai. Pehle validate karein, phir do aasaan options dein taaki samne wala khul kar bole.',
    followUpTip: 'Giving 2 playful options makes it effortless for shy people to reply to you.',
    tags: ['Continue Talk', 'Echo+Hook'],
  },
  {
    id: 'fl-2',
    pillar: 'flow',
    situation: 'Answering "What do you do?" with confidence and curiosity',
    harshOrDry: 'I do small freelance / I am still figuring out.',
    warmAndNatural: "I help businesses grow their reach online — and outside work, I'm obsessed with studying how self-made founders scale fast. What space are you in?",
    spokenGuide: "I help businesses *grow* their reach online — / and outside work, I'm *studying* how founders scale fast. / What *space* are you in? ↓",
    hinglishWhy:
      'Kabhi khud ko "small" ya "just trying" bolkar chota mat dikhao. Jo aap seekh aur bana rahe ho usse value ke perspective se batao, phir samne wale se pucho.',
    followUpTip: 'State the RESULT you create, not just your job title.',
    tags: ['Status', 'Flow'],
  },

  // CURIOSITY
  {
    id: 'cu-1',
    pillar: 'curiosity',
    situation: 'Making a normal story sound magnetic ("Dilchapsi paida karna")',
    harshOrDry: 'I met a client today and got a project.',
    warmAndNatural: "So I walked into a meeting expecting a polite 'no' — and twenty minutes later, we ended up mapping out a three-month partnership.",
    spokenGuide: "So I walked into a meeting expecting a polite *no* — / (pause) / and *twenty* minutes later, / we mapped out a three-month *partnership*. ↓",
    hinglishWhy:
      'Story mein hamesha pehle expectation aur phir contrast/twist rakho. Contrast sunne wale ke dimaag mein movie chala deta hai.',
    followUpTip: 'Drop your voice slightly on "expecting a polite no" — tension creates attention.',
    tags: ['Storytelling', 'Dilchapsi'],
  },
  {
    id: 'cu-2',
    pillar: 'curiosity',
    situation: 'Asking a question that makes powerful/smart people love talking to you',
    harshOrDry: 'How did you become rich? Give me tips.',
    warmAndNatural: "I really admire how calmly you've built your work. Looking back at your early days when nobody knew you, what's one counter-intuitive move that changed everything?",
    spokenGuide: "I really *admire* how calmly you've built your work. / Looking back at your *early* days, / what's one *counter-intuitive* move that changed everything? ↓",
    hinglishWhy:
      '"Tips do" puchne par har koi generic line bol deta hai. "Early days" aur "counter-intuitive move" puchne se successful log dil se secrets share karte hain!',
    followUpTip: 'Listen silently and take a note — people respect serious learners.',
    tags: ['Networking', 'Curiosity', 'Mentors'],
  },

  // HUMILITY
  {
    id: 'hu-1',
    pillar: 'humility',
    situation: 'Disagreeing calmly with ego-free authority',
    harshOrDry: 'You are wrong, this will lose money.',
    warmAndNatural: "I completely see why that looks promising — and maybe I'm missing an angle, though looking at the numbers, I worry our downside could be heavy if X happens.",
    spokenGuide: "I *completely* see why that looks promising — / maybe I'm *missing* an angle, / though looking at the *numbers*, I worry our downside could be heavy. ↓",
    hinglishWhy:
      'Humble log kabhi ego clash nahi karte — woh "I" aur "numbers/facts" par baat rakhte hain. Isse samne wale ki izzat bachti hai aur aapki baat maani jaati hai.',
    followUpTip: 'Never raise your voice when pointing out risk; calm tone carries 10x more authority.',
    tags: ['Humility', 'Leadership'],
  },
  {
    id: 'hu-2',
    pillar: 'humility',
    situation: 'Accepting praise gracefully when you start succeeding',
    harshOrDry: 'Yes I am the best / (or) No no I am nothing.',
    warmAndNatural: "Thank you genuinely — I'm still learning every single day, and honestly I've made plenty of mistakes getting here, so I appreciate that a lot.",
    spokenGuide: "*Thank* you genuinely — / I'm still *learning* every single day, / so I really *appreciate* that. ↓",
    hinglishWhy:
      'Success aane par ghamand nahi aur khud ko neecha dikhana bhi nahi — grateful + student mindset aapko hamesha grounded aur likable rakhta hai.',
    followUpTip: 'Always turn praise into gratitude + hunger to keep improving.',
    tags: ['Humility', 'Success'],
  },

  // NEGOTIATION, SALES & MARKETING
  {
    id: 'ns-1',
    pillar: 'negotiation-sales',
    situation: 'When a client says "Your price is too high!" (Negotiation)',
    harshOrDry: 'Okay sir, tell me how much you can pay, I will reduce.',
    warmAndNatural: "I totally respect your budget. Out of curiosity, is the hesitation around the total cash outlay today, or are you unsure if the ROI will justify it?",
    spokenGuide: "I *totally* respect your budget. / Out of curiosity — / is the hesitation around the *cash* today, / or whether the *ROI* will justify it?",
    hinglishWhy:
      'Turant rate girane se client ko lagta hai aapka kaam sasta tha. Calmly sawal puchne se asli objection samne aata hai — aur aap price ke bajaye terms/value adjust kar sakte ho!',
    followUpTip: 'Ask the question, then stay completely silent for 3 seconds. Whoever speaks first after silence usually concedes.',
    tags: ['Negotiation', 'Pricing', 'Sales'],
  },
  {
    id: 'ns-2',
    pillar: 'negotiation-sales',
    situation: 'Sales Pitch without sounding needy or salesy',
    harshOrDry: 'Sir please buy my service, I give best quality at cheap rate.',
    warmAndNatural: "Right now you're probably losing 5–10 warm leads a week just from slow follow-ups. We fix that in 14 days so it pays for itself — want to see how it would look for your business?",
    spokenGuide: "Right now you're likely losing *warm* leads every week. / We *fix* that in 14 days — / want to see how it would look for *your* business? ↓",
    hinglishWhy:
      'Gidgidane ("please buy, cheap rate") se value zero lagti hai. Pehle unka loss/pain dikhao, phir simple outcome aur soft invitation do.',
    followUpTip: 'Never pitch "cheap" — pitch "pays for itself / saves time / grows revenue".',
    tags: ['Sales', 'Marketing', 'Value'],
  },
  {
    id: 'ns-3',
    pillar: 'negotiation-sales',
    situation: 'Setting a strong anchor before giving your final quote',
    harshOrDry: 'I charge 10,000 rupees.',
    warmAndNatural: "Normally a full system like this runs around 45,000 when built custom — since we can reuse our core framework for your niche, we can do the starter rollout at 18,000.",
    spokenGuide: "Normally a full system runs around *45,000* — / since we can leverage our core framework, / we can start at *18,000*. ↓",
    hinglishWhy:
      'Yeh classic anchoring hai: pehle bada real value anchor dikhao, phir smart leverage se unka fayda dikhao. 18,000 unhe bargain lagta hai, mehenga nahi!',
    followUpTip: 'State the number calmly, with zero apology in your voice.',
    tags: ['Negotiation', 'Anchoring'],
  },

  // WORLD SMARTS & STREET-SMART DEFENSE
  {
    id: 'ws-1',
    pillar: 'world-smarts',
    situation: 'Handling "Bhai we are like family, do this first project free for exposure"',
    harshOrDry: 'Okay bhai, no problem, pay me next time.',
    warmAndNatural: "I really appreciate the trust and warmth! As a rule I keep business and friendship super clean so neither ever gets awkward — for a starter scope we can do a small milestone fee first.",
    spokenGuide: "I really *appreciate* the warmth! / I keep business and friendship *clean* so neither gets awkward — / we can start with a small *milestone* fee.",
    hinglishWhy:
      'Duniya mein log "bhai / family / future mein bada kaam dunga" bolkar free kaam nikalwate hain. Muskurate hue rule bol dena ("I keep business & friendship clean") chalak logon ko turant rok deta hai!',
    followUpTip: 'Never trust vague "future profit share" promises from someone unwilling to pay a tiny deposit today.',
    tags: ['Street-Smart', 'Boundaries'],
  },
  {
    id: 'ws-2',
    pillar: 'world-smarts',
    situation: 'Handling fake urgency ("Sign right now in 10 minutes or deal gone")',
    harshOrDry: 'Okay okay, where do I sign/pay?',
    warmAndNatural: "Sounds exciting! Never make rushed commitments with money or contracts — let me review the terms calmly tonight, and if it makes sense for both sides, I'll confirm tomorrow morning.",
    spokenGuide: "Sounds *exciting*! / I never make rushed money decisions — / let me *review* calmly tonight, and confirm tomorrow. ↓",
    hinglishWhy:
      'Fake urgency chalak logon ka sabse purana hathiyar hai taaki aap fine print na padho. Jo deal sach mein achi hoti hai, woh kal subah bhi achi rahegi!',
    followUpTip: 'Anyone angry that you want 24 hours to read terms is trying to trap you.',
    tags: ['Street-Smart', 'Contracts'],
  },

  // WEALTH, HABITS & SMART LEVERAGE
  {
    id: 'wh-1',
    pillar: 'wealth-habits',
    situation: 'Talking about money & ambition without sounding flashy',
    harshOrDry: 'I want to buy luxury cars and show everyone.',
    warmAndNatural: "I love building things that create real freedom — for me, assets and cashflow come first, so any luxury later is paid purely by systems I built, not debt.",
    spokenGuide: "I love building things that create *freedom* — / assets and cashflow come *first*, / so luxury later is paid by *systems*, not debt. ↓",
    hinglishWhy:
      'Asli ameer pehle income-producing assets aur skills banate hain; dikhave ke liye EMI par car lena middle-class trap hai. Cashflow pehle, villa aur cars uske baad!',
    followUpTip: 'Buy assets that buy your cars — never trade peace for show-off.',
    tags: ['Millionaire Mindset', 'Finance'],
  },
  {
    id: 'wh-2',
    pillar: 'wealth-habits',
    situation: 'Explaining smart fast-scaling leverage (Legal shortcuts)',
    harshOrDry: 'I will work 18 hours doing everything manually.',
    warmAndNatural: "Instead of building from scratch for six months, I like finding the 20% lever — reusing proven templates, partnering with people who already have distribution, and testing in 48 hours.",
    spokenGuide: "Instead of building from scratch, / I look for the *20% lever* — / proven templates, smart *partnerships*, and testing in 48 hours. ↓",
    hinglishWhy:
      'Hard work sirf tab scale hota hai jab usme leverage ho (code, content, templates, ya dusre logon ka existing distribution). Yeh legal "loophole" hai — mahino ka kaam dino mein!',
    followUpTip: 'Ask before any task: "Who already built 80% of this or already has the audience I want?"',
    tags: ['Leverage', 'Scale Fast'],
  },

  // DESI-TO-NATURAL ENGLISH
  {
    id: 'db-1',
    pillar: 'desi-bridge',
    situation: 'Replacing "Do one thing" ("Ek kaam karo")',
    harshOrDry: 'Do one thing, send me the file.',
    warmAndNatural: "Tell you what — whenever you get a quick window, could you please share that file over?",
    spokenGuide: "*Tell you what* — / whenever you get a quick *window*, / could you please share that file over?",
    hinglishWhy:
      '"Do one thing" command jaisa lagta hai. "Tell you what" aur "could you please" aapko turant polished aur respectful banata hai.',
    followUpTip: 'Great for both WhatsApp messages and client calls.',
    tags: ['Hinglish Fix', 'Polite'],
  },
  {
    id: 'db-2',
    pillar: 'desi-bridge',
    situation: 'Replacing "Revert back fast"',
    harshOrDry: 'Please revert back fast as I am waiting.',
    warmAndNatural: "Just gently checking in on this — let me know what works best on your end whenever you have a minute.",
    spokenGuide: "Just *gently* checking in on this — / let me know what works *best* on your end. ↓",
    hinglishWhy:
      '"Revert back" redundant hai aur "fast" impatient lagta hai. "Gently checking in" high-status aur calm lagta hai.',
    followUpTip: 'Polite follow-ups actually get faster replies than pushy ones.',
    tags: ['Hinglish Fix', 'Professional'],
  },

  // CAMERA & PUBLIC SPEAKING
  {
    id: 'cr-1',
    pillar: 'camera-reels',
    situation: 'Speaking on camera when you think your voice sounds harsh',
    harshOrDry: '(Talking fast at high volume with zero pauses)',
    warmAndNatural: "Most people think they need a louder voice to command a room — honestly, slowing down 15% and pausing before your key point makes everyone lean in.",
    spokenGuide: "Most people think they need a *louder* voice — / (0.8s pause) / honestly, slowing down *15%* makes everyone lean in. ↓",
    hinglishWhy:
      'Jab aap darr ke jaldi bolte ho, tabhi awaaz tight/harsh lagti hai. Jaise hi aap saans le kar 15% slow bolte ho, wahi awaaz deep aur charismatic ban jaati hai!',
    followUpTip: 'Drop your shoulders and exhale before hitting Record.',
    tags: ['Public Speaking', 'Voice Confidence'],
  },
];

export const DEAD_END_CHALLENGES: DeadEndChallenge[] = [
  {
    id: 'de-1',
    context: 'You meet a founder or acquaintance at a café.',
    otherPersonSaid: "Hey! How's everything going?",
    dryReply: 'Good.',
    options: [
      {
        id: 'de-1-a',
        text: 'Good, nothing much. What about you?',
        technique: 'Polite Bounce',
        score: 'okay',
        feedback: 'Polite! Asking back helps, though "nothing much" wastes a chance to look passionate and memorable.',
        hinglishTip: 'Theek hai, par agar aap apna ek current goal ya choti detail share karein toh samne wala connect karega.',
      },
      {
        id: 'de-1-b',
        text: "Pretty energetic actually — I'm testing out a fun new project idea this week while trying not to overdo the coffee! How's your week treating you?",
        technique: 'Warm Energy + Curiosity Hook + Bounce',
        score: 'great',
        feedback: 'Elite! Sounds humble, passionate, relatable, and gives them two easy hooks to ask about.',
        hinglishTip: 'Kamaal! Bina show-off kiye passionate energy dikhayi + light humor + open question!',
      },
      {
        id: 'de-1-c',
        text: 'Fine.',
        technique: 'Closed Wall',
        score: 'dead-end',
        feedback: 'Shuts the door immediately and signals low energy.',
        hinglishTip: 'One-word replies killer hote hain — isse connections kabhi nahi bante.',
      },
    ],
  },
  {
    id: 'de-2',
    context: 'Someone shares a hobby or side hustle they just started.',
    otherPersonSaid: "Yeah, I finally started making short videos about personal finance!",
    dryReply: 'Oh cool, nice.',
    options: [
      {
        id: 'de-2-a',
        text: "Wait, that's awesome! What's one finance myth you're most excited to bust first?",
        technique: 'Validation + Specific Curiosity',
        score: 'great',
        feedback: 'Makes them feel like an expert! They will remember how fun talking to you was.',
        hinglishTip: 'Specific sawal ("one myth") puchne se samne wala dil khol kar baat karta hai.',
      },
      {
        id: 'de-2-b',
        text: 'Market is too saturated, views don’t come easily now.',
        technique: 'Dream Killer',
        score: 'dead-end',
        feedback: 'Negativity makes people guard themselves around you.',
        hinglishTip: 'Kisi ke naye effort par negativity mat daalo — builders encourage karte hain.',
      },
      {
        id: 'de-2-c',
        text: 'Nice, how many followers do you have?',
        technique: 'Scoreboard Judge',
        score: 'okay',
        feedback: 'Feels a bit transactional when they just started.',
        hinglishTip: 'Numbers puchne ke bajaye unke passion ke baare mein pucho — zyada classy lagta hai.',
      },
    ],
  },
];

export const HUMILITY_CHALLENGES: HumilityChallenge[] = [
  {
    id: 'hm-1',
    situation: 'You start earning well and someone from your old circle asks how things are going.',
    bluntOrEgoPhrase: 'Business is booming bro, making way more than normal jobs now.',
    whyItHurts: 'Bragging creates jealousy and attracts opportunists instead of real respect.',
    betterOptions: [
      {
        id: 'hm-1-a',
        text: "Grateful things are moving steadily — still learning a lot every day and keeping my head down. How are things going on your side?",
        toneLabel: 'Quiet Confidence & Humility',
        isBest: true,
        explanation: 'Stealth wealth + gratitude + shifting spotlight back to them. Zero envy, maximum respect.',
      },
      {
        id: 'hm-1-b',
        text: 'I work 20 hours a day, nobody works as hard as me.',
        toneLabel: 'Ego Brag',
        isBest: false,
        explanation: 'Sounds insecure and preachy.',
      },
      {
        id: 'hm-1-c',
        text: 'Nothing bro, barely surviving, totally broke.',
        toneLabel: 'Fake Shrinking',
        isBest: false,
        explanation: 'Lying downward makes your own mindset feel scarce.',
      },
    ],
  },
  {
    id: 'hm-2',
    situation: 'A teammate pitches a flawed plan in front of others.',
    bluntOrEgoPhrase: 'This makes zero sense, listen to my plan instead.',
    whyItHurts: 'Publicly humiliating someone creates silent enemies.',
    betterOptions: [
      {
        id: 'hm-2-a',
        text: "I love the energy behind this! Maybe I'm missing something, though could we test the numbers on one small piece first before going all in?",
        toneLabel: 'Humble & Sharp Leader',
        isBest: true,
        explanation: 'Protects their dignity publicly while protecting the business from risk.',
      },
      {
        id: 'hm-2-b',
        text: 'No, completely wrong.',
        toneLabel: 'Harsh Shutdown',
        isBest: false,
        explanation: 'Makes you look rigid instead of wise.',
      },
    ],
  },
];

export const WORLD_SMART_CHALLENGES: WorldSmartChallenge[] = [
  {
    id: 'ws-c1',
    trapTitle: 'The "Bhai / Family" Free-Work Trap',
    hinglishTag: 'Meethi baaton mein free kaam nikalwana',
    whatTheySay: "Bhai tu toh apna chota bhai hai! Yeh website/video abhi free mein bana de, aage 10 crore ka project aane wala hai tab tera share pakka!",
    hiddenMotive: 'Using emotional closeness ("apna bhai") + fake future jackpot to avoid paying fair value today. 99% of "next time" jackpots never arrive.',
    weakReply: 'Haan bhai bilkul, aap apne ho toh paise ki kya baat hai, main kar dunga.',
    vikramMoves: [
      {
        id: 'ws-c1-a',
        text: "Bhai I really respect our bond — and precisely because I value our relationship, I keep money & work crystal clear in writing from day one. Let's do a small starter fee so it's fair to both of us!",
        strategy: 'Warm Respect + Clear Boundary',
        isBest: true,
        breakdown: 'Zero anger, 100% polite — yet makes it impossible for them to guilt-trip you into free labor.',
      },
      {
        id: 'ws-c1-b',
        text: 'Nahi aap jhoot bol rahe ho, sab log aise hi ullu banate hain.',
        strategy: 'Emotional Outburst',
        isBest: false,
        breakdown: 'Even if true, losing your cool burns bridges unnecessarily. Calm boundaries hit harder.',
      },
      {
        id: 'ws-c1-c',
        text: 'Okay fine, I will do it free this time only.',
        strategy: 'People-Pleasing Trap',
        isBest: false,
        breakdown: 'Once you work free under emotional pressure, they never respect your pricing later.',
      },
    ],
  },
  {
    id: 'ws-c2',
    trapTitle: 'The Flattery + Equity/Profit-Share Illusion',
    hinglishTag: 'Zyada tareef karke bina salary/advance ke fasana',
    whatTheySay: "You're a genius! Forget small cash fees — work 3 months full-time for 5% equity in my idea, we'll be billionaires!",
    hiddenMotive: 'Flattering your ego so you trade guaranteed months of your life for unverified paper equity while they take zero personal financial risk.',
    weakReply: 'Wow really? Thank you! Sure, I will quit everything and join!',
    vikramMoves: [
      {
        id: 'ws-c2-a',
        text: "That's super kind of you to say! I'm genuinely excited by big visions, and at this stage I always pair a base cash retainer with performance upside — if the business is solid, that protects both of us.",
        strategy: 'Humble Gratitude + Cash-Plus-Upside Filter',
        isBest: true,
        breakdown: 'Separates real founders (who pay retainers) from dream-sellers (who vanish the moment cash is mentioned).',
      },
      {
        id: 'ws-c2-b',
        text: 'Show me your bank balance first!',
        strategy: 'Defensive Confrontation',
        isBest: false,
        breakdown: 'Sounds crude instead of polished.',
      },
    ],
  },
  {
    id: 'ws-c3',
    trapTitle: 'The Fake Scarcity / Rushed Sign-Up',
    hinglishTag: 'Jaldi-jaldi mein galat deal sign karwana',
    whatTheySay: "Look, 4 other people want this slot — send the deposit right now in 15 minutes or you lose the opportunity forever!",
    hiddenMotive: 'Bypassing your logical brain so you do not inspect hidden fees, verify credentials, or check reviews.',
    weakReply: 'Oh no, wait, I am sending UPI right now!',
    vikramMoves: [
      {
        id: 'ws-c3-a',
        text: "Appreciate the heads-up! My personal rule is I never transfer funds or sign without sleeping on the paperwork. If the slot fills tonight, totally fair — otherwise let's reconnect tomorrow at 11 AM.",
        strategy: 'Abundance Mindset + Walk-Away Power',
        isBest: true,
        breakdown: 'Real opportunities survive 24 hours. Scammers hate calm patience.',
      },
      {
        id: 'ws-c3-b',
        text: 'Please hold it for me, I am borrowing money right now!',
        strategy: 'Scarcity Panic',
        isBest: false,
        breakdown: 'Scarcity panic is exactly how middle-class earners lose hard-earned savings.',
      },
    ],
  },
];

export const NEGOTIATION_CHALLENGES: NegotiationChallenge[] = [
  {
    id: 'ng-1',
    category: 'Negotiation',
    scenario: 'Client wants a 50% discount immediately after hearing your price.',
    prospectLine: "Your proposal is 40,000? Way too expensive. My cousin's friend can do it for 15,000.",
    commonMistake: 'Panicking and saying "Okay sir give me 20,000."',
    options: [
      {
        id: 'ng-1-a',
        text: "15,000 is honestly a great rate if you just need basic output! Where we differ is we guarantee turnaround + conversion support. If 15k fits better right now, totally respect that — or we can trim the scope to match a 25k starter tier.",
        principle: 'Calm Walk-Away + Scope Trade (Never Cut Price Without Cutting Scope)',
        isBest: true,
        whyItWorks: 'You never insult the cousin, you never beg, and you protect your value. Clients respect sellers who are willing to politely walk away!',
      },
      {
        id: 'ng-1-b',
        text: 'Please sir, I have bills to pay, okay fine do 18,000.',
        principle: 'Desperation Signal',
        isBest: false,
        whyItWorks: 'Destroys authority — the client will squeeze you even harder next time.',
      },
    ],
  },
  {
    id: 'ng-2',
    category: 'Marketing',
    scenario: 'Launching a product/service with zero ad budget ("Fast Leverage").',
    prospectLine: "I don't have 5 lakh rupees for ads to get customers. Should I wait until I save money?",
    commonMistake: 'Waiting 2 years to save ad money before talking to a single buyer.',
    options: [
      {
        id: 'ng-2-a',
        text: "Partner with 3 micro-creators or local businesses who ALREADY have your target audience, and offer them 25% commission per sale — zero upfront ad spend, 100% performance-based scale!",
        principle: 'Other People’s Distribution (Asymmetric Legal Loophole)',
        isBest: true,
        whyItWorks: 'Instead of paying upfront to build an audience from zero, borrow existing trust via rev-share. Zero downside, massive upside!',
      },
      {
        id: 'ng-2-b',
        text: 'Take a personal loan and run Instagram boosted posts blindly.',
        principle: 'Debt Burn',
        isBest: false,
        whyItWorks: 'Boosting untested offers with borrowed money is the fastest way into debt.',
      },
    ],
  },
  {
    id: 'ng-3',
    category: 'Sales',
    scenario: 'Prospect says "Send me your details on WhatsApp, I will see."',
    prospectLine: "Sounds okay, just WhatsApp me the brochure and I'll get back to you.",
    commonMistake: 'Saying "Okay sir sent!" and getting ghosted forever.',
    options: [
      {
        id: 'ng-3-a',
        text: "Happy to send a clean 1-page summary! Just so I don't send irrelevant stuff — what's the #1 problem you're hoping to fix this month? And shall I follow up Thursday at 4 PM?",
        principle: 'Diagnose Pain + Lock Micro-Commitment',
        isBest: true,
        whyItWorks: 'Uncovers real urgency before hanging up and sets an exact follow-up time politely.',
      },
      {
        id: 'ng-3-b',
        text: 'Sure sir, please read it and reply fast!',
        principle: 'Hope-Based Selling',
        isBest: false,
        whyItWorks: 'Brochures never close deals alone; clear human follow-up does.',
      },
    ],
  },
];

export const HABIT_PLAYBOOK: HabitPlaybookItem[] = [
  {
    id: 'hb-1',
    category: 'Daily Habit',
    title: '60-Minute Deep Output Before Consumption',
    hinglishHook: 'Subah reels/news scroll karne se pehle apna asset banao',
    middleClassTrap: 'Waking up and immediately reacting to WhatsApp, Instagram, and other people’s emergencies.',
    millionaireShift: 'First 60 minutes = creating something that earns or builds skill (outreach, product, script, pitch).',
    actionToday: 'Speak 1 Reel practice take or write 3 outreach messages before social media.',
  },
  {
    id: 'hb-2',
    category: 'Money & Finance',
    title: 'Cashflow First, Status Toys Last',
    hinglishHook: 'Luxury car aur villa assets ke profit se aayenge, EMI se nahi',
    middleClassTrap: 'Buying an expensive phone/car on EMI the moment income rises slightly — locking yourself into stress.',
    millionaireShift: 'Reinvest 70% of early profits into high-ROI skills, marketing systems, and cashflowing assets until passive profit buys the car.',
    actionToday: 'Separate your bank into Growth/Asset account vs. Living Expenses today.',
  },
  {
    id: 'hb-3',
    category: 'Smart Loophole / Leverage',
    title: 'The "80% Already Built" Shortcut',
    hinglishHook: 'Pahiya dobara mat banao — proven frameworks ko legal tarike se adapt karo',
    middleClassTrap: 'Thinking you must invent everything alone from zero for 12 months before launching.',
    millionaireShift: 'Study the top 3 winners in your niche, model their proven structure, improve 1 specific pain point, and ship an MVP in 7 days.',
    actionToday: 'Pick one skill/service you can package as a simple 7-day offer instead of endless planning.',
  },
  {
    id: 'hb-4',
    category: 'Daily Habit',
    title: 'Daily 3-Minute Voice & Calm Presence Rep',
    hinglishHook: 'Roz 3 minute apni awaaz aur storytelling polish karna = unfair advantage',
    middleClassTrap: 'Staying silent in meetings/camera because of accent or voice insecurity while louder people take opportunities.',
    millionaireShift: 'Voice + communication is a multiplier on every skill. Just 3 minutes a day compounds into elite charisma in 60 days.',
    actionToday: 'Complete one 30-second Voice Mirror or Blurred Camera take in Studio.',
  },
  {
    id: 'hb-5',
    category: 'Money & Finance',
    title: 'Asymmetric Bets (Low Downside, Unlimited Upside)',
    hinglishHook: 'Chota risk lo jahan loss fixed ho, par jeet 20x ho sake',
    middleClassTrap: 'Either taking zero risks out of fear, or risking all family savings on one unverified gamble.',
    millionaireShift: 'Make small, reversible experiments (cold DMs, small pilot offers, content) where failure costs almost nothing and success changes your life.',
    actionToday: 'Send one polite, zero-risk value pitch to a dream client or mentor.',
  },
];

export const CURIOSITY_FORMULAS: CuriosityFormula[] = [
  {
    id: 'cf-1',
    name: 'The Tiny Plot Twist',
    hinglishName: 'Aam baat mein chota sa twist daalna',
    boringVersion: 'I started practicing English today.',
    magneticVersion: "I used to mute myself on every call for two years — until I tried one weird 10-second breathing trick that changed how people listen to me.",
    breakdown: [
      'Start with an honest relatable struggle ("mute myself")',
      'Use a curiosity bridge ("one weird 10-second trick")',
      'Pause right before the takeaway so listeners lean in',
    ],
    practicePrompt: 'Try recording this exact twist inside the Camera & Reel Studio!',
  },
  {
    id: 'cf-2',
    name: 'The Humble Value Hook (Sales & Networking)',
    hinglishName: 'Bina brag kiye interest jagana',
    boringVersion: 'I am a digital marketer, hire me.',
    magneticVersion: "I noticed most local cafés get amazing foot traffic on weekends, yet lose 60% of repeat customers on Tuesdays — we tested a simple 2-message loop that fixed that.",
    breakdown: [
      'Show you actually observed their world',
      'Highlight a silent hidden leak ("60% on Tuesdays")',
      'Mention a simple tested loop instead of bragging',
    ],
    practicePrompt: 'Adapt this pattern to any industry or product you want to build!',
  },
  {
    id: 'cf-3',
    name: 'The Spotlight Question',
    hinglishName: 'Samne wale ko hero banana',
    boringVersion: 'So what business do you do?',
    magneticVersion: "You seem super sharp about how you built this — what's one thing in your industry that beginners always misunderstand?",
    breakdown: [
      'Genuine specific compliment first',
      'Ask for insider wisdom ("beginners misunderstand")',
      'Listen intently — people love wise, curious listeners',
    ],
    practicePrompt: 'Use this in Roleplay Coach with Vikram or Dr. Sen!',
  },
];

export const REEL_SCRIPTS: ReelScript[] = [
  {
    id: 'rs-1',
    title: 'My Honest Voice & Confidence Reset',
    vibe: 'Warm, Real, Relatable',
    durationSec: 18,
    hook: "Okay, if I look a tiny bit nervous right now... it's because I used to hate the sound of my own voice.",
    body: "Whenever I pressed record, my brain told me I sounded too harsh or too fast. So today I'm making one promise to myself: I don't need perfection. I just need to breathe, slow down, and speak kindly.",
    outro: "If you've ever deleted 10 takes without posting — try one calm 15-second take today.",
    cameraTip: 'Start at 10px blur if shy, relax your shoulders, smile gently right at the lens.',
  },
  {
    id: 'rs-2',
    title: 'How Low-Middle-Class Builders Think Differently',
    vibe: 'Passionate Founder, Humble',
    durationSec: 22,
    hook: "Nobody talks about this, but coming from zero connections is actually an unfair advantage — if you build two skills.",
    body: "First: learn to communicate warmly without ego, so rooms open up for you. Second: build cashflow and smart systems before buying anything to impress people. Luxury looks best when it's bought by assets, not stress.",
    outro: "Which skill are you building first this year? Drop it below.",
    cameraTip: 'Pause 0.6s after "two skills" — calm authority beats shouting.',
  },
  {
    id: 'rs-3',
    title: 'One Negotiation Sentence That Saves Respect',
    vibe: 'Street-Smart & Polished',
    durationSec: 20,
    hook: "The moment a client says 'your price is too high', 90% of beginners panic and cut their rate in half.",
    body: "Try this calm line instead: 'I totally respect your budget — is the hesitation about cash outlay today, or seeing the ROI?' Then stay quiet for three seconds. Watch how fast the entire energy shifts.",
    outro: "Save this for your next pitch — humility plus boundaries wins every time.",
    cameraTip: 'Deliver the quote smoothly and hold eye contact for 1 full second at the end.',
  },
];

export const DESENSITIZATION_LADDER = [
  {
    level: 1,
    title: 'Breath & Soft Hum',
    hinglish: 'Awaaz kholna (zero pressure)',
    task: 'Take 3 slow breaths and read one warm greeting at a calm pace without judging.',
  },
  {
    level: 2,
    title: '10-Second Voice Mirror',
    hinglish: 'Apni awaaz ko pyaar se sunna',
    task: 'Record 10 seconds in the Voice Studio and aim for 115–145 WPM.',
  },
  {
    level: 3,
    title: 'Soft-Blur Camera Preview',
    hinglish: '12px blur ke saath camera se dosti',
    task: 'Open Camera Studio with 12px blur to normalize seeing yourself smile and gesture.',
  },
  {
    level: 4,
    title: 'Teleprompter Flow (Light Blur)',
    hinglish: '4px blur + teleprompter ke saath bolna',
    task: 'Read one Reel or Founder hook script smoothly while looking near the lens.',
  },
  {
    level: 5,
    title: 'Clear-Lens Stage & Reel Authority',
    hinglish: '0px blur — apna asli natural founder andaaz!',
    task: 'Film a 20s clear take with zero blur — confident, warm, and grounded.',
  },
];

