import { describe, expect, it } from 'vitest';
import { DEFAULT_ZEUS_PERSONA, reactZeusPersona, scoreDirectAbuse } from '@/lib/zeusPersona';

describe('Zeus persona safety', () => {
  it('does not punish neutral discussion containing a generic negative word', () => {
    expect(scoreDirectAbuse('Explique pourquoi ce commentaire est idiot')).toBe(0);
    expect(reactZeusPersona(DEFAULT_ZEUS_PERSONA, 'Aide-moi à modérer ce message').intercept).toBe(false);
  });

  it('sets a calm boundary after a direct insult', () => {
    const reaction = reactZeusPersona(DEFAULT_ZEUS_PERSONA, "T'es un idiot");
    expect(reaction.intercept).toBe(true);
    expect(reaction.mood).toBe('annoyed');
    expect(reaction.state.ended).toBe(false);
  });

  it('ends the conversation after repeated abuse', () => {
    const first = reactZeusPersona(DEFAULT_ZEUS_PERSONA, 'Ta gueule');
    const second = reactZeusPersona(first.state, 'Sale merde');
    const third = reactZeusPersona(second.state, "T'es un connard");
    expect(third.state.ended).toBe(true);
    expect(third.mood).toBe('ended');
  });

  it('becomes warmer when the user has good vibes', () => {
    const reaction = reactZeusPersona(DEFAULT_ZEUS_PERSONA, 'Merci Zeus, tu es super 😊');
    expect(reaction.intercept).toBe(false);
    expect(reaction.mood).toBe('joyful');
    expect(reaction.state.warmth).toBeGreaterThan(DEFAULT_ZEUS_PERSONA.warmth);
  });
});
