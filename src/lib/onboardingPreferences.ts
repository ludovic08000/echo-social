import { isEligibleSignupBirthDate, normalizeSignupPhone } from './signupEligibility';

export const ONBOARDING_INTEREST_VALUES = [
  'gaming', 'music', 'sport', 'news', 'education', 'science', 'wellbeing',
  'cooking', 'tech', 'art', 'lifestyle', 'comedy', 'travel',
] as const;

export const MIN_ONBOARDING_INTERESTS = 3;

export interface OnboardingPreferences {
  interests: string[];
  aiName: string;
}

export function parseOnboardingPreferences(value: unknown): OnboardingPreferences | null {
  if (!value || typeof value !== 'object') return null;
  const { interests, aiName } = value as Partial<OnboardingPreferences>;
  if (!Array.isArray(interests) || typeof aiName !== 'string') return null;
  const topics = [...new Set(interests.filter((topic): topic is string => (
    typeof topic === 'string' && ONBOARDING_INTEREST_VALUES.some(value => value === topic)
  )))];
  const name = aiName.trim();
  if (topics.length < MIN_ONBOARDING_INTERESTS || !name || name.length > 20) return null;
  return { interests: topics, aiName: name };
}

/** Choix de personnalisation uniquement : ces métadonnées ne donnent aucun droit. */
export function signupProfileMetadata(name: string, dateOfBirth?: string, preferences?: OnboardingPreferences, phoneNumber?: string) {
  if (!isEligibleSignupBirthDate(dateOfBirth)) throw new Error('Vous devez avoir au moins 18 ans pour créer un compte personnel.');
  const parsed = preferences ? parseOnboardingPreferences(preferences) : null;
  if (preferences && !parsed) throw new Error('Choisis au moins trois thèmes et un nom pour ton IA.');
  return {
    name,
    date_of_birth: dateOfBirth,
    ...(parsed ? { onboarding_preferences: parsed } : {}),
    ...(phoneNumber?.trim() ? { signup_contact: { phone_number: normalizeSignupPhone(phoneNumber) } } : {}),
  };
}
