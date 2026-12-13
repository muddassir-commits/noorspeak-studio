import { ChatMessage, RoleplayScenario } from '../types';

// --- Text-to-Speech (Gemini Neural Human Voice + Natural Browser Fallback) & iOS Audio Unlock ---
let speechPrimed = false;
let singletonAudio: HTMLAudioElement | null = null;
let silentUnlockUrl: string | null = null;
let activeSpeakId = 0;
const geminiAudioCache = new Map<string, string>();

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!singletonAudio) {
    singletonAudio = new Audio();
    singletonAudio.setAttribute('playsinline', 'true');
  }
  return singletonAudio;
}

export function primeSpeechSynthesis(): void {
  if (typeof window === 'undefined') return;
  try {
    const audio = getSharedAudio();
    if (audio && !speechPrimed) {
      if (!silentUnlockUrl) {
        // 48 bytes (24 silent 16-bit PCM samples) so Chrome/iOS never hits range errors
        silentUnlockUrl = pcmBase64ToWavUrl('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA', 8000);
      }
      audio.src = silentUnlockUrl;
      audio.volume = 0.01;
      audio.play().catch(() => {});
    }
    if (!speechPrimed && 'speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      u.rate = 2;
      window.speechSynthesis.speak(u);
    }
    speechPrimed = true;
  } catch {
    // ignore
  }
}

function cleanTextForNaturalSpeech(text: string): string {
  return text
    .replace(/[*↓/]/g, '')
    .replace(/\s*—\s*/g, ', ')
    .replace(/\s+-\s+/g, ', ')
    .replace(/\.{3,}/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function scoreBrowserVoice(v: SpeechSynthesisVoice): number {
  const n = v.name.toLowerCase();
  let score = 0;
  if (/natural|neural|online/i.test(n)) score += 120;
  if (/siri|enhanced|premium/i.test(n)) score += 100;
  if (/google.*english|google us|google uk/i.test(n)) score += 80;
  if (/prabhat|andrew|ryan|steffan|guy|aria|jenny|rishi|daniel|samantha|ava|nicky|aaron|evan/i.test(n)) {
    score += 45;
  }
  if (/en-in|en-gb|en-us/i.test(v.lang)) score += 15;
  if (/david|zira|mark|espeak|fred|albert|compact/i.test(n)) score -= 60;
  return score;
}

export function getAvailableEnglishVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const pool = english.length > 0 ? english : voices;
  return [...pool].sort((a, b) => scoreBrowserVoice(b) - scoreBrowserVoice(a));
}

function pcmBase64ToWavUrl(base64Pcm: string, sampleRate = 24000): string {
  const bin = atob(base64Pcm);
  const pcmLen = bin.length;
  const buffer = new ArrayBuffer(44 + pcmLen);
  const view = new DataView(buffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + pcmLen, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeStr(36, 'data');
  view.setUint32(40, pcmLen, true);

  const bytes = new Uint8Array(buffer, 44);
  for (let i = 0; i < pcmLen; i++) {
    bytes[i] = bin.charCodeAt(i);
  }

  const blob = new Blob([buffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

async function fetchGeminiNeuralSpeechUrl(
  text: string,
  apiKey: string,
  voiceName = 'Charon'
): Promise<string | null> {
  const cacheKey = `${voiceName}::${text}`;
  const cached = geminiAudioCache.get(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(
        apiKey.trim()
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Speak naturally, warmly, and conversationally at an easy human rhythm (like a calm founder sitting across a coffee table, never robotic or stiff): ${text}`,
                },
              ],
            },
          ],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName,
                },
              },
            },
          },
        }),
      }
    );

    if (!res.ok) return null;
    const data = await res.json();
    const part = data?.candidates?.[0]?.content?.parts?.find((p: any) => p?.inlineData?.data);
    const b64 = part?.inlineData?.data;
    if (!b64) return null;

    const mime: string = part?.inlineData?.mimeType || '';
    const rateMatch = mime.match(/rate=(\d+)/i);
    const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
    const wavUrl = pcmBase64ToWavUrl(b64, sampleRate);

    if (geminiAudioCache.size > 24) {
      const firstKey = geminiAudioCache.keys().next().value;
      if (firstKey) {
        URL.revokeObjectURL(geminiAudioCache.get(firstKey)!);
        geminiAudioCache.delete(firstKey);
      }
    }
    geminiAudioCache.set(cacheKey, wavUrl);
    return wavUrl;
  } catch {
    return null;
  }
}

function speakWithBrowserTTS(
  cleaned: string,
  speakId: number,
  options?: { rate?: number; voiceURI?: string; onEnd?: () => void }
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(cleaned);
  // Keep browser TTS around natural conversational cadence (1.0) unless slow demo requested
  utterance.rate = options?.rate ?? 1.0;
  utterance.pitch = 1.02;

  try {
    const voices = getAvailableEnglishVoices();
    if (options?.voiceURI) {
      const match = voices.find((v) => v.voiceURI === options.voiceURI);
      if (match) utterance.voice = match;
    } else if (voices[0]) {
      utterance.voice = voices[0];
    }
  } catch {
    // Some WebViews disallow assigning custom voice objects
  }

  let finished = false;
  const finish = () => {
    if (finished || speakId !== activeSpeakId) return;
    finished = true;
    options?.onEnd?.();
  };

  utterance.onend = finish;
  utterance.onerror = finish;
  window.speechSynthesis.speak(utterance);
}

export async function speakText(
  text: string,
  options?: {
    rate?: number;
    voiceURI?: string;
    geminiApiKey?: string;
    geminiVoiceName?: string;
    onAudioReady?: (engine: 'gemini-tts' | 'browser-tts') => void;
    onEnd?: () => void;
  }
): Promise<void> {
  const speakId = ++activeSpeakId;
  stopSpeaking(false);

  const cleaned = cleanTextForNaturalSpeech(text);
  if (!cleaned) {
    options?.onEnd?.();
    return;
  }

  const key = options?.geminiApiKey?.trim();
  const audioEl = getSharedAudio();

  if (key && key.length > 10 && audioEl) {
    const wavUrl = await fetchGeminiNeuralSpeechUrl(
      cleaned,
      key,
      options?.geminiVoiceName || 'Charon'
    );
    if (speakId !== activeSpeakId) return; // Cancelled while fetching

    if (wavUrl) {
      try {
        audioEl.src = wavUrl;
        audioEl.volume = 1;
        audioEl.playbackRate = options?.rate ? Math.max(0.8, Math.min(1.25, options.rate)) : 1.0;
        let finished = false;
        const finish = () => {
          if (finished || speakId !== activeSpeakId) return;
          finished = true;
          options?.onEnd?.();
        };
        audioEl.onended = finish;
        audioEl.onerror = () => {
          if (speakId !== activeSpeakId) return;
          options?.onAudioReady?.('browser-tts');
          speakWithBrowserTTS(cleaned, speakId, options);
        };
        options?.onAudioReady?.('gemini-tts');
        await audioEl.play();
        return;
      } catch {
        // Fall through smoothly to upgraded browser voice
      }
    }
  }

  options?.onAudioReady?.('browser-tts');
  speakWithBrowserTTS(cleaned, speakId, options);
}

export function stopSpeaking(bumpId = true): void {
  if (bumpId) activeSpeakId++;
  try {
    if (singletonAudio) {
      singletonAudio.pause();
      singletonAudio.currentTime = 0;
    }
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

// --- Speech Recognition (STT) ---
export interface SpeechRecognizerHandle {
  stop: () => void;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
}

export function startSpeechRecognition(callbacks: {
  continuous?: boolean;
  onResult: (transcript: string, isFinal: boolean) => void;
  onComplete?: (finalTranscript: string) => void;
  onError: (msg: string) => void;
  onEnd: () => void;
}): SpeechRecognizerHandle | null {
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SR) {
    callbacks.onError('Speech recognition is not supported in this browser. You can type or use the Voice Studio recorder!');
    return null;
  }

  const recognition = new SR();
  recognition.lang = 'en-IN';
  recognition.interimResults = true;
  // iOS Safari works much more reliably with continuous=false per turn
  recognition.continuous = callbacks.continuous ?? false;

  let fullFinal = '';
  let latestText = '';
  let stoppedManually = false;
  let completedCalled = false;

  recognition.onresult = (event: any) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const piece = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        fullFinal += piece + ' ';
      } else {
        interim += piece;
      }
    }
    latestText = (fullFinal + interim).trim();
    const isFinalChunk = Boolean(fullFinal.trim() && !interim);
    callbacks.onResult(latestText, isFinalChunk);
  };

  recognition.onerror = (e: any) => {
    if (e.error === 'aborted' && stoppedManually) return;
    const msg =
      e.error === 'not-allowed'
        ? 'Microphone permission was blocked. Please allow microphone access in Safari/Browser settings.'
        : e.error === 'no-speech'
        ? 'No speech detected — tap Speak and talk at a comfortable pace.'
        : `Voice input note: ${e.error}`;
    callbacks.onError(msg);
  };

  recognition.onend = () => {
    if (!completedCalled && latestText.trim()) {
      completedCalled = true;
      callbacks.onComplete?.(latestText.trim());
    }
    callbacks.onEnd();
  };

  try {
    recognition.start();
  } catch {
    callbacks.onError('Could not start microphone. Please tap again.');
    return null;
  }

  return {
    stop: () => {
      stoppedManually = true;
      try {
        recognition.stop();
      } catch {
        // ignore
      }
    },
  };
}

export interface CoachResponsePayload {
  partnerReply: string;
  coaching: NonNullable<ChatMessage['coaching']>;
  source: 'gemini' | 'local';
  modelUsed?: string;
  geminiError?: string;
}

const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];

function extractJsonObject(raw: string): any {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

export async function testGeminiConnection(apiKey: string): Promise<{
  ok: boolean;
  model?: string;
  error?: string;
}> {
  const key = apiKey.trim();
  if (!key) return { ok: false, error: 'Please paste a Gemini API key first.' };

  let lastError = 'Connection failed.';
  for (const model of GEMINI_MODELS) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: 'Reply with OK' }] }],
            generationConfig: { maxOutputTokens: 8 },
          }),
        }
      );
      if (res.ok) {
        return { ok: true, model };
      }
      const errBody = await res.json().catch(() => null);
      const msg = errBody?.error?.message || `HTTP ${res.status}`;
      lastError = `${model}: ${msg}`;
      if (res.status === 400 || res.status === 401 || res.status === 403) {
        if (/api key/i.test(msg)) return { ok: false, error: msg };
      }
    } catch (e: any) {
      lastError = e?.message || 'Network error';
    }
  }
  return { ok: false, error: lastError };
}

interface PatternRule {
  pattern: RegExp;
  replacement: string | ((...args: string[]) => string);
  note: string;
  reason: string;
}

const GRAMMAR_AND_TONE_RULES: PatternRule[] = [
  {
    pattern: /\bmyself\s+([a-z]+)/i,
    replacement: (_m, name) => `I'm ${name.charAt(0).toUpperCase() + name.slice(1)} —`,
    note: 'Use "I\'m [Name]" instead of "Myself [Name]" — it sounds natural and confident globally.',
    reason: 'Replaced "Myself" with "I\'m"',
  },
  {
    pattern: /\bwhat is your good name\b/i,
    replacement: "I'd love to catch your name",
    note: '"Good name" is a direct Hindi translation. "I\'d love to catch your name" sounds warm and polished.',
    reason: 'Polished "good name"',
  },
  {
    pattern: /\bdo one thing\b/i,
    replacement: 'tell you what,',
    note: '"Do one thing" sounds commanding in English. "Tell you what" or "How about we..." sounds collaborative.',
    reason: 'Softened "do one thing"',
  },
  {
    pattern: /\brevert back\b/i,
    replacement: 'get back to me',
    note: '"Get back to me" or "let me know" sounds much smoother than "revert back".',
    reason: 'Fixed "revert back"',
  },
  {
    pattern: /\bi am having\b/i,
    replacement: 'I have',
    note: 'Use "I have" for possessions, skills, or time ("I have a question") instead of "I am having".',
    reason: 'Changed "I am having" to "I have"',
  },
  {
    pattern: /\bdidn'?t\s+knew\b/i,
    replacement: "didn't know",
    note: 'After "didn\'t", always use the base verb ("didn\'t know", not "didn\'t knew").',
    reason: 'Fixed "didn\'t knew" → "didn\'t know"',
  },
  {
    pattern: /\bdidn'?t\s+went\b/i,
    replacement: "didn't go",
    note: 'After "didn\'t", use the base verb ("didn\'t go", not "didn\'t went").',
    reason: 'Fixed "didn\'t went" → "didn\'t go"',
  },
  {
    pattern: /\bdidn'?t\s+got\b/i,
    replacement: "didn't get",
    note: 'After "didn\'t", use "get" ("didn\'t get").',
    reason: 'Fixed "didn\'t got" → "didn\'t get"',
  },
  {
    pattern: /\bdiscuss about\b/i,
    replacement: 'discuss',
    note: '"Discuss" already includes "about" — simply say "discuss this", not "discuss about this".',
    reason: 'Removed extra "about" after "discuss"',
  },
  {
    pattern: /\bexplain me\b/i,
    replacement: 'explain to me',
    note: 'Say "explain to me" or "walk me through".',
    reason: 'Added "to" ("explain to me")',
  },
  {
    pattern: /\bcousin\s+(brother|sister)\b/i,
    replacement: 'cousin',
    note: 'In natural English, simply say "cousin" (no need for brother/sister).',
    reason: 'Simplified "cousin brother/sister"',
  },
  {
    pattern: /\btoday morning\b/i,
    replacement: 'this morning',
    note: 'Say "this morning" instead of "today morning".',
    reason: 'Changed "today morning" → "this morning"',
  },
  {
    pattern: /\byesterday night\b/i,
    replacement: 'last night',
    note: 'Say "last night" instead of "yesterday night".',
    reason: 'Changed "yesterday night" → "last night"',
  },
  {
    pattern: /\byou are wrong\b|\bno you're wrong\b/i,
    replacement: 'I see your angle — though another side is',
    note: 'Acknowledging their angle first keeps humility intact while making your point stronger.',
    reason: 'Softened disagreement humbly',
  },
  {
    pattern: /\bplease sir\b|\bsir please\b/i,
    replacement: 'I really respect your time —',
    note: 'Never shrink or say "please sir" in business. Stay respectful, equal, and calm.',
    reason: 'Removed shrinking phrasing for equal-footing respect',
  },
];

function polishTextGrammar(text: string): {
  polished: string;
  fixesApplied: string[];
  notes: string[];
} {
  let out = text.trim();
  const fixesApplied: string[] = [];
  const notes: string[] = [];

  for (const rule of GRAMMAR_AND_TONE_RULES) {
    if (rule.pattern.test(out)) {
      out = out.replace(rule.pattern, rule.replacement as any);
      fixesApplied.push(rule.reason);
      notes.push(rule.note);
    }
  }

  // Light contraction & pronoun polish
  out = out
    .replace(/\bi\b/g, 'I')
    .replace(/\bim\b/gi, "I'm")
    .replace(/\bdont\b/gi, "don't")
    .replace(/\bcant\b/gi, "can't")
    .replace(/\bwont\b/gi, "won't")
    .replace(/([.!?]){2,}/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  if (out.length > 0) {
    out = out.charAt(0).toUpperCase() + out.slice(1);
    if (!/[.!?]$/.test(out)) out += '.';
  }

  return { polished: out, fixesApplied, notes };
}

function analyzeUserMessageLocally(
  userText: string,
  scenario: RoleplayScenario,
  historyCount: number
): CoachResponsePayload {
  const trimmed = userText.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  const hasQuestion = trimmed.includes('?');
  const hasWarmWord = /\b(please|thank|thanks|appreciate|grateful|love|nice|lovely|respect|value|understand|honestly|genuinely|glad|happy|great|awesome|calm|exciting|curious)\b/i.test(
    trimmed
  );
  const hasHinglish = /\b(bhai|yaar|kya|kaise|nahi|haan|acha|matlab|karo|bolo|hoon|hai|mera|mujhe|samne|ek|thoda|paisa|duniya|chalak|dar|btao|samjhao|sikhao)\b/i.test(
    trimmed
  );

  const { polished, fixesApplied, notes } = polishTextGrammar(trimmed);

  let warmthScore = 70;
  if (words.length >= 8) warmthScore += 9;
  if (words.length >= 16) warmthScore += 6;
  if (hasWarmWord) warmthScore += 10;
  if (hasQuestion) warmthScore += 7;
  if (fixesApplied.length > 0) warmthScore -= Math.min(14, fixesApplied.length * 6);
  if (words.length <= 3) warmthScore -= 12;
  warmthScore = Math.max(48, Math.min(98, warmthScore));

  let humilityNote = 'Solid, grounded energy — humble on the outside and clear in your intent.';
  let upgradedVersion = polished;
  let hasCorrection = fixesApplied.length > 0;
  let correctionSummary = fixesApplied.join(' • ');

  if (notes.length > 0) {
    humilityNote = notes[0];
  } else if (hasHinglish) {
    hasCorrection = true;
    correctionSummary = 'Translated Hinglish thought into smooth English';
    upgradedVersion =
      "Honestly, I'm eager to learn and build step by step — could you walk me through the smartest way to approach this?";
    humilityNote = 'Great expressing yourself naturally! Try speaking the clean English version aloud once.';
  } else if (words.length <= 4) {
    hasCorrection = true;
    correctionSummary = 'Expanded short reply so conversation flows';
    upgradedVersion = `Appreciate you asking! ${polished.replace(/[.!?]+$/, '')} — how are things moving on your end lately?`;
    humilityNote = 'Short replies end conversations fast. Adding 1 warm detail + 1 open question keeps doors open.';
  } else if (!hasWarmWord && !hasQuestion) {
    hasCorrection = true;
    correctionSummary = 'Added warmth + open conversation hook';
    upgradedVersion = `Honestly, ${polished.charAt(0).toLowerCase() + polished.slice(1).replace(/[.!?]+$/, '')} — curious how you see it from your side?`;
    humilityNote = 'Adding a gentle opener ("Honestly") and closing question makes you sound both humble and charismatic.';
  } else if (hasQuestion) {
    humilityNote = 'Awesome! Asking thoughtful questions gives you quiet control of the conversation while honoring the listener.';
  }

  let keepGoingHook = 'Echo one key word they reply with, add a short story or insight, and ask a curious follow-up.';
  if (scenario.focusPillar === 'negotiation-sales') {
    keepGoingHook = 'State your terms calmly, then hold 3 seconds of comfortable silence.';
  } else if (scenario.focusPillar === 'world-smarts') {
    keepGoingHook = 'Smile warmly and repeat your written-milestone boundary without getting defensive.';
  } else if (scenario.focusPillar === 'wealth-habits') {
    keepGoingHook = 'Ask Vikram for a 7-day execution step, marketing shortcut, or finance habit.';
  } else if (scenario.focusPillar === 'camera-reels') {
    keepGoingHook = 'Repeat the polished sentence aloud 15% slower with a 0.5s pause in the middle.';
  }

  let hinglishEncouragement =
    'Shandaar koshish! Dheere aur shanti se bolne par aapki awaaz naturally classy aur confident lagti hai.';
  if (hasHinglish) {
    hinglishEncouragement =
      'Hinglish mein bolna bilkul theek hai — ab upar wala polished English sentence ek baar bol kar practice karein!';
  } else if (!hasCorrection && warmthScore >= 85) {
    hinglishEncouragement =
      'Zabardast! Bilkul saaf English, sahi humility aur zabardast flow — aise hi bolte raho!';
  }

  const partnerReply = buildContextualReply(trimmed, scenario, historyCount, hasQuestion);

  return {
    partnerReply,
    source: 'local',
    coaching: {
      warmthScore,
      humilityNote,
      upgradedVersion,
      hasCorrection,
      correctionSummary,
      keepGoingHook,
      hinglishEncouragement,
    },
  };
}

function buildContextualReply(
  userText: string,
  scenario: RoleplayScenario,
  turn: number,
  hasQuestion: boolean
): string {
  const lower = userText.toLowerCase();

  if (scenario.id === 'rp-vikram-mentor') {
    if (/money|earn|rich|millionaire|car|villa|business|scale|loophole|shortcut|middle|paisa|kama/i.test(lower)) {
      return `Listen closely, brother — coming from a middle-class home is actually your hunger advantage once you avoid show-off EMIs. Here is the fast legal leverage path: pick one high-value pain local businesses already pay to solve, deliver a 7-day pilot using proven templates, partner on revenue share with someone who already has customers, and reinvest 70% into assets. What skill or niche excites you most right now?`;
    }
    if (/cunning|world|fool|cheat|chalak|people|scam|manipulat|duniya/i.test(lower)) {
      return `Good that you want to master this early. Cunning people test kind folks with fake "bhai" guilt, flattery to get free labor, and fake urgency ("sign in 10 minutes"). Always stay warm and humble in tone, yet keep money, scope, and deadlines in writing. Watch actions, never just sweet promises. Want to practice shutting down a real trap?`;
    }
    if (/voice|camera|reel|shy|scared|harsh|public|speak|fluen|dar|awaa?z/i.test(lower)) {
      return `I used to hate hearing my own voice too! Your voice only sounds tense when you rush. Drop your shoulders, breathe out once, and speak 15% slower like you're guiding a close friend over chai. Even right now, you sounded clear and real! Tell me — what's one thing you want to talk about on camera?`;
    }
    if (/habit|routine|discipline|mindset|sales|negotiat|market/i.test(lower)) {
      return `My core rule: spend the first 60 minutes every morning creating value or pitching before scrolling social media. In sales and negotiation, diagnose the client's pain first, anchor high value, and never cut price without trimming scope. Want to roleplay a live sales pitch right now?`;
    }
    return `Love your energy! Remember: humble heart, sharp eyes, calm voice, and daily execution. Ask me anything about earning faster, reading cunning people, negotiating, or speaking confidently!`;
  }

  if (scenario.id === 'rp-negotiation') {
    if (turn <= 1) {
      return /scope|roi|budget|starter|value|differ/i.test(lower)
        ? "Fair point — nobody else even mentioned ROI. If we start with a trimmed starter scope, how quickly could we test results?"
        : "I hear you, though 35k still feels steep. Why should I pick you over the 12k freelancer?";
    }
    return "You stay so calm and respectful without begging — honestly, that confidence makes me trust your work. Send over the starter agreement!";
  }

  if (scenario.id === 'rp-world-smarts') {
    if (turn <= 1) {
      return /clear|writing|rule|deposit|milestone|retainer|separate|boundary/i.test(lower)
        ? "Arre yaar, you're very sharp! Okay fine... what's the minimum milestone deposit you'd need to start?"
        : "Come on yaar, trust me! Why ask for an advance when big profits are coming next month?";
    }
    return "Alright, I respect that you stick to clean business rules without getting rude. Let's put a milestone scope in writing.";
  }

  if (scenario.id === 'rp-cafe') {
    if (turn <= 1) {
      return hasQuestion
        ? "Haha, totally relate! I'm actually testing a new growth idea this week. What's keeping you excited lately?"
        : "Haha nice! Good vibe. Anything fun or creative you're working on this week?";
    }
    return "Honestly, chatting with you is super refreshing — you actually listen and keep the conversation interesting!";
  }

  if (scenario.id === 'rp-reel-stage') {
    if (turn <= 1) {
      return "Yes! Feel how grounded and authoritative that sounded when you slowed down? Now give me a calm one-sentence closing thought for your audience!";
    }
    return "Clean, warm, and zero fake hype! That is exact camera authority right there.";
  }

  if (scenario.id === 'rp-humility') {
    if (turn <= 1) {
      return "You know what, you're completely right. Cashflow and results first, luxury office after. Appreciate how respectfully you brought that up!";
    }
    return "Ego stays zero, clarity stays 100% — let's execute lean!";
  }

  return "Strong point! How would you follow that up next?";
}

export async function generateCoachReply(params: {
  userText: string;
  scenario: RoleplayScenario;
  history: ChatMessage[];
  geminiApiKey?: string;
}): Promise<CoachResponsePayload> {
  const { userText, scenario, history, geminiApiKey } = params;

  let lastGeminiError: string | undefined;

  if (geminiApiKey && geminiApiKey.trim().length > 10) {
    const systemPrompt = `You are ${scenario.partnerName} (${scenario.partnerRole}).
You are mentoring a passionate learner from a low-middle-class background who wants voice-to-voice English coaching, grammar/tone polishing, confidence to overcome voice & camera anxiety, warm humble communication, keeping conversations interesting, public speaking, negotiation, sales, marketing, millionaire habits, smart legal leverage, and street-smart awareness of world cunningness.
Scenario: ${scenario.title} — Goal: ${scenario.goal}
Respond strictly in valid JSON with this exact shape:
{
  "partnerReply": "Warm, passionate, sharp 2-3 sentence spoken-friendly reply in character from ${scenario.partnerName}.",
  "coaching": {
    "warmthScore": 88,
    "humilityNote": "1 concise note on grammar, tone, humility, or street-smarts.",
    "upgradedVersion": "The corrected, polished, natural English version of what the user just said (fix any grammar, Hinglish, or bluntness).",
    "hasCorrection": true,
    "correctionSummary": "Short 4-8 word label of what was fixed or improved.",
    "keepGoingHook": "One specific next move to keep the conversation or deal winning.",
    "hinglishEncouragement": "1 short energetic Hinglish coaching note."
  }
}`;

    const recentHistory = history
      .slice(-6)
      .map((m) => `${m.sender === 'partner' ? scenario.partnerName : 'User'}: ${m.text}`)
      .join('\n');

    for (const model of GEMINI_MODELS) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
            geminiApiKey.trim()
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: `${systemPrompt}\n\nRecent conversation:\n${recentHistory}\n\nUser just said: "${userText}"`,
                    },
                  ],
                },
              ],
              generationConfig: {
                temperature: 0.72,
                responseMimeType: 'application/json',
              },
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsed = extractJsonObject(rawText);
            if (parsed?.partnerReply && parsed?.coaching) {
              return {
                partnerReply: parsed.partnerReply,
                coaching: parsed.coaching,
                source: 'gemini',
                modelUsed: model,
              };
            }
          }
        } else {
          const errBody = await res.json().catch(() => null);
          lastGeminiError = errBody?.error?.message || `HTTP ${res.status}`;
          if (res.status === 400 || res.status === 401 || res.status === 403) {
            if (/api key/i.test(lastGeminiError || '')) break;
          }
        }
      } catch (e: any) {
        lastGeminiError = e?.message || 'Network error';
      }
    }
  }

  const local = analyzeUserMessageLocally(userText, scenario, history.length);
  return { ...local, geminiError: lastGeminiError };
}
