import { supabase } from '@/integrations/supabase/client';
import { parseOnboardingPreferences, type OnboardingPreferences } from './onboardingPreferences';

export interface OnboardingState {
  onboarding_completed: boolean;
  onboarding_step: number;
}

export async function readOnboardingState(userId: string): Promise<OnboardingState> {
  const { data, error } = await supabase.rpc('get_onboarding_state', { _user_id: userId });
  if (error) throw error;
  const state = data as unknown as OnboardingState | null;
  if (!state || typeof state.onboarding_completed !== 'boolean'
    || !Number.isInteger(state.onboarding_step) || state.onboarding_step < 0) {
    throw new Error('Impossible de retrouver les étapes de ton inscription. Réessaie.');
  }
  return state;
}

export async function advanceOnboardingTo(userId: string, target: 1 | 2): Promise<void> {
  let state = await readOnboardingState(userId);
  while (!state.onboarding_completed && state.onboarding_step < target) {
    const expected = state.onboarding_step;
    const { error } = await supabase.rpc('advance_onboarding_step', {
      _user_id: userId, _expected_step: expected,
    });
    // Une autre fenêtre peut avoir avancé : seule la relecture serveur fait foi.
    state = await readOnboardingState(userId);
    if (state.onboarding_step <= expected && !state.onboarding_completed) {
      throw error || new Error('Ton inscription n’a pas pu être enregistrée. Réessaie.');
    }
  }
}

export async function readSavedOnboardingPreferences(userId: string): Promise<OnboardingPreferences | null> {
  const [interests, settings] = await Promise.all([
    supabase.from('user_interests').select('interest_value')
      .eq('user_id', userId).eq('interest_type', 'category').eq('explicit', true),
    supabase.from('zeus_user_settings').select('custom_name').eq('user_id', userId).maybeSingle(),
  ]);
  if (interests.error) throw interests.error;
  if (settings.error) throw settings.error;
  return parseOnboardingPreferences({
    interests: (interests.data || []).map(row => row.interest_value),
    aiName: settings.data?.custom_name || 'Zeus',
  });
}

export async function persistOnboardingPreferences(userId: string, preferences: OnboardingPreferences): Promise<void> {
  const parsed = parseOnboardingPreferences(preferences);
  if (!parsed) throw new Error('Choisis au moins trois thèmes et un nom pour ton IA.');
  const { data, error } = await supabase.rpc('save_onboarding_preferences' as any, {
    p_user_id: userId, p_interests: parsed.interests, p_ai_name: parsed.aiName,
  });
  if (error) throw error;
  if (data !== true) throw new Error('La sauvegarde des choix n’a pas été confirmée.');
}

export async function finalizeSignupContact(userId: string, phoneNumber?: string, skip = false): Promise<'none' | 'saved' | 'conflict'> {
  const { data, error } = await supabase.rpc('finalize_signup_contact' as any, {
    p_user_id: userId, p_phone_number: phoneNumber ?? null, p_skip: skip,
  });
  if (error) throw error;
  const status = (data as { status?: string } | null)?.status;
  if (status !== 'none' && status !== 'saved' && status !== 'conflict') throw new Error('La sauvegarde du contact n’a pas été confirmée.');
  return status;
}

export interface ResumedOnboarding {
  state: OnboardingState;
  preferences: OnboardingPreferences | null;
  contactConflict?: boolean;
}

const pendingResumes = new Map<string, Promise<ResumedOnboarding>>();

/** Reprise liée au compte confirmé, pas au stockage du navigateur du lien e-mail. */
export function resumeOnboarding(userId: string, signupPreferences: OnboardingPreferences | null): Promise<ResumedOnboarding> {
  const pending = pendingResumes.get(userId);
  if (pending) return pending;
  const resume = (async () => {
    let state = await readOnboardingState(userId);
    if (state.onboarding_completed) return { state, preferences: null };
    const contactStatus = await finalizeSignupContact(userId);
    if (contactStatus === 'conflict') return { state, preferences: null, contactConflict: true };
    let preferences = await readSavedOnboardingPreferences(userId);
    if (state.onboarding_step < 2 && signupPreferences) {
      // À l'étape 1, les choix déjà sauvés priment sur le brouillon d'inscription.
      if (state.onboarding_step === 0 || !preferences) {
        preferences = signupPreferences;
        await persistOnboardingPreferences(userId, preferences);
      }
      await advanceOnboardingTo(userId, 2);
      state = await readOnboardingState(userId);
    } else if (state.onboarding_step === 0 && preferences) {
      // Reprendre aussi les anciens comptes dont les thèmes étaient déjà sauvés.
      await advanceOnboardingTo(userId, 1);
      state = await readOnboardingState(userId);
    }
    return { state, preferences };
  })().finally(() => { pendingResumes.delete(userId); });
  pendingResumes.set(userId, resume);
  return resume;
}
