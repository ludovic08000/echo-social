import { describe, expect, it } from 'vitest';
import { inferZeusMood, voiceExpressionForMood } from '@/lib/zeusEmotion';

describe('Zeus synchronized emotion', () => {
  it.each([
    ['Je comprends, cette situation est difficile. Prends soin de toi.', 'empathetic'],
    ['Bravo, c’est génial ! 🎉', 'excited'],
    ['Merci, je suis heureux de t’aider 😊', 'joyful'],
    ['Cette insulte n’est pas acceptable. Restons respectueux.', 'annoyed'],
    ["Je coupe cette conversation maintenant.", 'ended'],
  ])('maps the reply to the matching face and voice emotion', (reply, mood) => {
    expect(inferZeusMood(reply)).toBe(mood);
  });

  it('uses a slower, softer delivery for support than celebration', () => {
    const support = voiceExpressionForMood('empathetic');
    const celebration = voiceExpressionForMood('excited');
    expect(support.rateMultiplier).toBeLessThan(celebration.rateMultiplier);
    expect(support.pitch).toBeLessThan(celebration.pitch);
  });

  it('does not inspect hidden action payloads as spoken emotion', () => {
    expect(inferZeusMood('```forsure-action\n{"body":"génial"}\n```', 'calm')).toBe('calm');
  });
});
