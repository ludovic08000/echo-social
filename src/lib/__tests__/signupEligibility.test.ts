import { describe, expect, it } from 'vitest';
import { isEligibleSignupBirthDate, normalizeSignupPhone } from '../signupEligibility';
import { signupProfileMetadata } from '../onboardingPreferences';

describe('independent account eligibility', () => {
  it.each([
    ['2008-11-17','2026-11-17',true], ['2008-11-18','2026-11-17',false],
    ['2010-01-01','2026-11-17',false], ['1990-01-01','2026-11-17',true],
    ['2008-02-29','2026-02-28',false], ['2008-02-29','2026-03-01',true],
    ['2010-03-01','2028-02-29',false], ['2010-02-28','2028-02-29',true],
    ['1990-02-30','2026-11-17',false], ['2030-01-01','2026-11-17',false],
    ['','2026-11-17',false], ['2000-1-1','2026-11-17',false],
  ])('checks %s on %s using the server UTC calendar', (dob, today, eligible) => {
    expect(isEligibleSignupBirthDate(dob as string, new Date(`${today}T12:00:00Z`))).toBe(eligible);
  });
  it('normalizes the contact at signup without retaining credentials in metadata', () => {
    expect(normalizeSignupPhone('06 00 00 00 11')).toBe('+33600000011');
    expect(() => normalizeSignupPhone('javascript:invalid')).toThrow();
    const data = signupProfileMetadata('Test','1990-01-01',undefined,'06 00 00 00 11');
    expect(data.signup_contact).toEqual({phone_number:'+33600000011'});
    expect(data).not.toHaveProperty('password');
  });
});
