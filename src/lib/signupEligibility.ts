export const MIN_SIGNUP_AGE = 18;

export function isEligibleSignupBirthDate(value: string | undefined, today = new Date()): boolean {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return false;
  const cutoffYear = today.getUTCFullYear() - MIN_SIGNUP_AGE;
  return year < cutoffYear || (year === cutoffYear && (
    month < today.getUTCMonth() + 1 || (month === today.getUTCMonth() + 1 && day <= today.getUTCDate())
  ));
}

export function normalizeSignupPhone(raw: string): string {
  let phone = raw.replace(/[\s\-().]/g, '');
  if (phone.startsWith('0') && phone.length === 10) phone = '+33' + phone.slice(1);
  if (!phone.startsWith('+')) phone = '+' + phone;
  if (raw.length > 25 || !/^\+[1-9]\d{6,14}$/.test(phone)) throw new Error('Numéro de téléphone invalide.');
  return phone;
}
