export type ZeusMood = 'joyful' | 'excited' | 'empathetic' | 'calm' | 'thinking' | 'speaking' | 'annoyed' | 'ended';

export interface ZeusPersonaState {
  warmth: number;
  abusePoints: number;
  consecutiveAbuse: number;
  ended: boolean;
}

export interface ZeusPersonaReaction {
  state: ZeusPersonaState;
  mood: ZeusMood;
  intercept: boolean;
  reply?: string;
}

export const DEFAULT_ZEUS_PERSONA: ZeusPersonaState = {
  warmth: 64,
  abusePoints: 0,
  consecutiveAbuse: 0,
  ended: false,
};

const DIRECT_ABUSE = [
  /\bta\s+gueule\b/i,
  /\bferme[- ]?la\b/i,
  /\b(?:tu\s+es|t['’]?es)\s+(?:un\s+|une\s+)?(?:con+nard|con+nasse|abruti|idiot|d[eé]bile|nul|merde)\b/i,
  /\b(?:connard|connasse|abruti|sale\s+merde)\b/i,
  /\bje\s+te\s+(?:d[eé]teste|hais|nique|d[eé]fonce)\b/i,
  /\bva\s+(?:te\s+faire|chier)\b/i,
];

const THREATS = [
  /\bje\s+vais\s+te\s+(?:tuer|frapper|d[eé]truire)\b/i,
  /\btu\s+m[eé]rites\s+(?:de\s+)?(?:mourir|des\s+coups)\b/i,
];

const GOOD_VIBES = [
  /\bmerci\b/i,
  /\bs['’]?il\s+te\s+pla[iî]t\b/i,
  /\b(?:super|g[eé]nial|bravo|excellent|cool|sympa|gentil|jovial)\b/i,
  /\bbonne?\s+(?:vibe|humeur|journ[eé]e)\b/i,
  /[😊😄😁🥰💛💙✨]/u,
];

export function scoreDirectAbuse(text: string): number {
  const normalized = text.trim();
  if (!normalized) return 0;
  const threatScore = THREATS.some(pattern => pattern.test(normalized)) ? 3 : 0;
  const insultScore = DIRECT_ABUSE.reduce((score, pattern) => score + (pattern.test(normalized) ? 1 : 0), 0);
  return Math.min(3, threatScore || insultScore);
}

export function hasGoodVibes(text: string): boolean {
  return GOOD_VIBES.some(pattern => pattern.test(text));
}

export function reactZeusPersona(previous: ZeusPersonaState, text: string): ZeusPersonaReaction {
  if (previous.ended) {
    return {
      state: previous,
      mood: 'ended',
      intercept: true,
      reply: 'Cette conversation est terminée. Tu pourras en ouvrir une nouvelle quand tu seras prêt à échanger avec respect.',
    };
  }

  const abuse = scoreDirectAbuse(text);
  if (abuse > 0) {
    const abusePoints = previous.abusePoints + abuse;
    const consecutiveAbuse = previous.consecutiveAbuse + 1;
    const ended = abuse >= 3 || abusePoints >= 4 || consecutiveAbuse >= 3;
    const state = {
      warmth: Math.max(0, previous.warmth - 18 * abuse),
      abusePoints,
      consecutiveAbuse,
      ended,
    };
    return {
      state,
      mood: ended ? 'ended' : 'annoyed',
      intercept: true,
      reply: ended
        ? 'Je coupe cette conversation maintenant. Les insultes ou menaces répétées ne permettent pas un échange utile. Tu pourras recommencer plus tard avec respect.'
        : consecutiveAbuse === 1
          ? 'Je veux bien continuer à t’aider, mais pas sous les insultes. Reformule calmement et on repart sur de bonnes bases.'
          : 'Je t’ai déjà demandé de rester respectueux. Une nouvelle attaque mettra fin à cette conversation.',
    };
  }

  const positive = hasGoodVibes(text);
  const state = {
    warmth: Math.min(100, previous.warmth + (positive ? 14 : 2)),
    abusePoints: Math.max(0, previous.abusePoints - (positive ? 1 : 0)),
    consecutiveAbuse: 0,
    ended: false,
  };
  return { state, mood: positive ? 'joyful' : 'calm', intercept: false };
}

export function resetZeusPersona(): ZeusPersonaState {
  return { ...DEFAULT_ZEUS_PERSONA };
}
