export type TabId = 'home' | 'coach' | 'studio' | 'labs' | 'library';

export type PillarId =
  | 'greetings'
  | 'flow'
  | 'curiosity'
  | 'humility'
  | 'desi-bridge'
  | 'camera-reels'
  | 'negotiation-sales'
  | 'wealth-habits'
  | 'world-smarts';

export interface PhraseCard {
  id: string;
  pillar: PillarId;
  situation: string;
  harshOrDry: string;
  warmAndNatural: string;
  spokenGuide: string; // With *stress* and / pause markers
  hinglishWhy: string;
  followUpTip: string;
  tags: string[];
}

export interface PillarMeta {
  id: PillarId;
  title: string;
  hinglishSubtitle: string;
  description: string;
  accentColor: string;
  iconName: string;
  coreRule: string;
}

export interface DeadEndChallenge {
  id: string;
  context: string;
  otherPersonSaid: string;
  dryReply: string;
  options: {
    id: string;
    text: string;
    technique: string;
    score: 'great' | 'okay' | 'dead-end';
    feedback: string;
    hinglishTip: string;
  }[];
}

export interface HumilityChallenge {
  id: string;
  situation: string;
  bluntOrEgoPhrase: string;
  whyItHurts: string;
  betterOptions: {
    id: string;
    text: string;
    toneLabel: string;
    isBest: boolean;
    explanation: string;
  }[];
}

export interface WorldSmartChallenge {
  id: string;
  trapTitle: string;
  hinglishTag: string;
  whatTheySay: string;
  hiddenMotive: string;
  weakReply: string;
  vikramMoves: {
    id: string;
    text: string;
    strategy: string;
    isBest: boolean;
    breakdown: string;
  }[];
}

export interface NegotiationChallenge {
  id: string;
  category: 'Negotiation' | 'Sales' | 'Marketing' | 'Fast Leverage';
  scenario: string;
  prospectLine: string;
  commonMistake: string;
  options: {
    id: string;
    text: string;
    principle: string;
    isBest: boolean;
    whyItWorks: string;
  }[];
}

export interface HabitPlaybookItem {
  id: string;
  category: 'Daily Habit' | 'Money & Finance' | 'Smart Loophole / Leverage';
  title: string;
  hinglishHook: string;
  middleClassTrap: string;
  millionaireShift: string;
  actionToday: string;
}

export interface CuriosityFormula {
  id: string;
  name: string;
  hinglishName: string;
  boringVersion: string;
  magneticVersion: string;
  breakdown: string[];
  practicePrompt: string;
}

export interface ReelScript {
  id: string;
  title: string;
  vibe: string;
  durationSec: number;
  hook: string;
  body: string;
  outro: string;
  cameraTip: string;
}

export interface RoleplayScenario {
  id: string;
  title: string;
  hinglishTag: string;
  difficulty: 'Gentle' | 'Everyday' | 'Power Move';
  goal: string;
  partnerName: string;
  partnerRole: string;
  openingLine: string;
  openingHinglishHint: string;
  suggestedReplies: string[];
  focusPillar: PillarId;
}

export interface ChatMessage {
  id: string;
  sender: 'partner' | 'user';
  text: string;
  timestamp: number;
  coaching?: {
    warmthScore: number; // 1-100
    humilityNote: string;
    upgradedVersion: string;
    hasCorrection?: boolean;
    correctionSummary?: string;
    keepGoingHook: string;
    hinglishEncouragement: string;
  };
}

export interface UserProgress {
  comfortStreak: number;
  lastActiveDate: string;
  secondsSpoken: number;
  sessionsCompleted: number;
  cameraComfortLevel: number; // 1 to 5
  savedPhraseIds: string[];
  completedChallenges: string[];
  checkedHabitsToday: string[];
  dailyMood: string;
  theme: 'dark' | 'light';
  ttsRate: number;
  preferredVoiceURI: string;
  geminiApiKey: string;
  geminiVoiceName?: 'Charon' | 'Fenrir' | 'Orus' | 'Puck' | 'Kore';
}
