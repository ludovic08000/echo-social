import type { ZeusMood } from '@/lib/zeusPersona';

const EMPATHY = /\b(désolé|triste|difficile|douleur|mal|angoiss|stress|seul|courage|je comprends|prends soin)\b/i;
const EXCITEMENT = /\b(génial|excellent|incroyable|super|bravo|félicitations|formidable|allons-y)\b|[🎉🚀⚡]/iu;
const FIRMNESS = /\b(insulte|menace|respect|je coupe|j'arrête|conversation est terminée|pas acceptable)\b/i;
const WARMTH = /\b(merci|avec plaisir|heureux|content|bienvenue|sympa|sourire)\b|[😊😄🥰💛💙✨]/iu;

export function inferZeusMood(text: string, fallback: ZeusMood = 'calm'): ZeusMood {
  const spoken = text.replace(/```[\s\S]*?```/g, ' ').trim();
  if (!spoken) return fallback;
  if (FIRMNESS.test(spoken)) return /je coupe|j'arrête|terminée/i.test(spoken) ? 'ended' : 'annoyed';
  if (EMPATHY.test(spoken)) return 'empathetic';
  if (EXCITEMENT.test(spoken)) return 'excited';
  if (WARMTH.test(spoken)) return 'joyful';
  return fallback === 'thinking' || fallback === 'speaking' ? 'calm' : fallback;
}

export function voiceExpressionForMood(mood: ZeusMood): { rateMultiplier: number; pitch: number } {
  switch (mood) {
    case 'excited': return { rateMultiplier: 1.06, pitch: 1.08 };
    case 'joyful': return { rateMultiplier: 1.02, pitch: 1.04 };
    case 'empathetic': return { rateMultiplier: 0.88, pitch: 0.96 };
    case 'annoyed':
    case 'ended': return { rateMultiplier: 0.92, pitch: 0.9 };
    case 'thinking': return { rateMultiplier: 0.95, pitch: 1 };
    default: return { rateMultiplier: 1, pitch: 1 };
  }
}
