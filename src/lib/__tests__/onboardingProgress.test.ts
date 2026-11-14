import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createOnboardingHarness } from '@/test/onboardingHarness';

const mock = vi.hoisted(() => ({ client: null as any }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { rpc: (...args: any[]) => mock.client.rpc(...args), from: (table: string) => mock.client.from(table) },
}));
import { parseOnboardingPreferences, signupProfileMetadata } from '../onboardingPreferences';
import { advanceOnboardingTo, resumeOnboarding } from '../onboardingProgress';

const choices = { interests: ['science', 'education', 'music'], aiName: 'Nova' };
beforeEach(() => { mock.client = createOnboardingHarness(); });

describe('signup preferences survive email confirmation', () => {
  it('carries only validated personalisation in account metadata, never credentials or permissions', () => {
    expect(signupProfileMetadata('Test Example', '1990-01-01', choices)).toEqual({
      name: 'Test Example', date_of_birth: '1990-01-01', onboarding_preferences: choices,
    });
    expect(signupProfileMetadata('Existing caller')).toEqual({ name: 'Existing caller', date_of_birth: undefined });
    expect(parseOnboardingPreferences({ ...choices, interests: ['science', 'science', 'admin', 'education'] })).toBeNull();
    expect(parseOnboardingPreferences({ ...choices, aiName: 'a'.repeat(21) })).toBeNull();
    expect(() => signupProfileMetadata('Test', undefined, { ...choices, interests: [] })).toThrow();
  });

  it('saves the original choices after confirmation in a clean browser and resumes at friends', async () => {
    const metadata = signupProfileMetadata('Test Example', undefined, choices);
    sessionStorage.clear();
    const result = await resumeOnboarding('new-user', parseOnboardingPreferences(metadata.onboarding_preferences));
    expect(result.state.onboarding_step).toBe(2);
    expect(result.preferences).toEqual(choices);
    expect(mock.client.account('new-user')).toMatchObject({ topics: choices.interests, feedTopics: choices.interests, aiName: 'Nova' });
    expect(mock.client.rpc.mock.calls.filter(([name]: any[]) => name === 'advance_onboarding_step').map(([, args]: any[]) => args._expected_step)).toEqual([0, 1]);
  });

  it('never overwrites a completed account with stale signup metadata', async () => {
    Object.assign(mock.client.account('done'), { completed: true, step: 3, topics: ['sport'], aiName: 'Atlas' });
    await resumeOnboarding('done', choices);
    expect(mock.client.writes).not.toHaveBeenCalled();
    expect(mock.client.account('done').aiName).toBe('Atlas');
  });

  it.each(['user_interests', 'user_feed_preferences', 'zeus_user_settings'])('stops on a %s save failure and allows retry without losing the choices', async table => {
    mock.client.failures.set(table, 'offline');
    await expect(resumeOnboarding('retry', choices)).rejects.toThrow('offline');
    expect(mock.client.account('retry').step).toBe(0);
    mock.client.failures.clear();
    expect((await resumeOnboarding('retry', choices)).state.onboarding_step).toBe(2);
    expect(mock.client.account('retry').aiName).toBe('Nova');
  });

  it('keeps progress and edited choices if interrupted between the two checkpoints', async () => {
    Object.assign(mock.client.account('partial'), { step: 1, topics: choices.interests, aiName: 'Atlas' });
    const result = await resumeOnboarding('partial', choices);
    expect(result.state.onboarding_step).toBe(2);
    expect(result.preferences?.aiName).toBe('Atlas');
    expect(mock.client.writes).not.toHaveBeenCalled();
  });

  it('resumes older accounts with saved themes after the interests screen', async () => {
    mock.client.account('older').topics = choices.interests;
    const result = await resumeOnboarding('older', null);
    expect(result.state.onboarding_step).toBe(1);
    expect(result.preferences?.interests).toEqual(choices.interests);
  });

  it('does not advance when the server rejects the checkpoint', async () => {
    mock.client.failures.set('advance_onboarding_step', 'forbidden');
    await expect(advanceOnboardingTo('owner', 2)).rejects.toThrow('forbidden');
    expect(mock.client.account('owner').step).toBe(0);
  });

  it('does not replace a failed state lookup with a new onboarding', async () => {
    mock.client.failures.set('get_onboarding_state', 'offline');
    await expect(resumeOnboarding('unknown-state', choices)).rejects.toThrow('offline');
    expect(mock.client.writes).not.toHaveBeenCalled();
    mock.client.failures.clear();
    expect((await resumeOnboarding('unknown-state', choices)).state.onboarding_step).toBe(2);
  });

  it('accepts a concurrent checkpoint only after rereading server progress', async () => {
    mock.client.rpc.mockImplementationOnce(async () => ({ data: { onboarding_step: 0, onboarding_completed: false }, error: null }))
      .mockImplementationOnce(async () => {
        mock.client.account('concurrent').step = 2;
        return { data: null, error: new Error('Step mismatch') };
      });
    await expect(advanceOnboardingTo('concurrent', 2)).resolves.toBeUndefined();
  });

  it('deduplicates concurrent resumes and keeps accounts separate', async () => {
    const first = resumeOnboarding('alice', choices);
    const second = resumeOnboarding('alice', choices);
    expect(first).toBe(second);
    await first;
    expect((await resumeOnboarding('bob', null)).state.onboarding_step).toBe(0);
    expect(mock.client.account('bob').topics).toEqual([]);
  });
});
