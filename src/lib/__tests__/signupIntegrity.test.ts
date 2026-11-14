import { webcrypto } from 'node:crypto';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { hasSignupData, loadSignupData, loadSignupDataRaw, storeSignupData } from '../signupIntegrity';

const signup = {
  email: 'test@example.invalid', name: 'Test Example', dateOfBirth: '1990-01-31',
  phoneNumber: '', password: 'Test-password-482!',
};
beforeEach(() => { sessionStorage.clear(); vi.stubGlobal('crypto', webcrypto); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it('round-trips the real HMAC-signed form without storing a plaintext password', async () => {
  await storeSignupData(signup);
  expect(hasSignupData()).toBe(true);
  expect(await loadSignupData(signup.password)).toEqual(signup);
  expect(loadSignupDataRaw()).toEqual({ email: signup.email, name: signup.name, dateOfBirth: signup.dateOfBirth, phoneNumber: '' });
  expect(sessionStorage.getItem('forsure_signup_pending')).not.toContain(signup.password);
});

it('rejects a wrong confirmation password and still allows the correct one', async () => {
  await storeSignupData(signup);
  expect(await loadSignupData('wrong-test-password')).toBeNull();
  expect(await loadSignupData(signup.password)).toEqual(signup);
});

it('rejects and clears a modified signup payload', async () => {
  await storeSignupData(signup);
  const stored = JSON.parse(sessionStorage.getItem('forsure_signup_pending')!);
  stored.payload = JSON.stringify({ ...JSON.parse(stored.payload), name: 'Changed' });
  sessionStorage.setItem('forsure_signup_pending', JSON.stringify(stored));
  expect(await loadSignupData(signup.password)).toBeNull();
  expect(hasSignupData()).toBe(false);
});

it('clears a partial write instead of reusing an old nonce on retry', async () => {
  await storeSignupData(signup);
  const original = Storage.prototype.setItem;
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (key, value) {
    if (key === 'forsure_signup_nonce') throw new Error('quota');
    original.call(this, key, value);
  });
  await expect(storeSignupData(signup)).rejects.toThrow('quota');
  expect(hasSignupData()).toBe(false);
  expect(sessionStorage.getItem('forsure_signup_nonce')).toBeNull();
});

it('does not crash the wizard if browser storage reads are blocked', async () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
  expect(hasSignupData()).toBe(false);
  expect(loadSignupDataRaw()).toBeNull();
  expect(await loadSignupData(signup.password)).toBeNull();
});
