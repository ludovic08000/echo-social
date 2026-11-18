import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const mock = vi.hoisted(() => ({ store: vi.fn(), toast: vi.fn(), fetch: vi.fn() }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/lib/i18n', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('@/hooks/use-toast', () => ({ toast: mock.toast }));
vi.mock('@/lib/signupIntegrity', () => ({ storeSignupData: mock.store }));
vi.mock('@/components/PasswordStrength', () => ({ default: () => null }));
vi.mock('@/components/ui/select', () => ({
  Select: ({ value, onValueChange, children }: any) => <select value={value} onChange={e => onValueChange(e.target.value)}>{children}</select>,
  SelectTrigger: () => null, SelectValue: () => null,
  SelectContent: ({ children }: any) => <>{children}</>,
  SelectItem: ({ value, children }: any) => <option value={value}>{children}</option>,
}));
vi.mock('@/components/ui/checkbox', () => ({ Checkbox: ({ checked, onCheckedChange, ...props }: any) => <input type="checkbox" checked={checked} onChange={e => onCheckedChange(e.target.checked)} {...props} /> }));
import Signup from '../Signup';

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-11-14T12:00:00Z'));
  mock.store.mockResolvedValue(undefined);
  mock.fetch.mockResolvedValue({ ok: true, json: async () => ({ valid: true }) });
  vi.stubGlobal('fetch', mock.fetch);
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });
function fillForm() {
  const view = render(<MemoryRouter initialEntries={['/signup']}><Routes>
    <Route path="/signup" element={<Signup />} />
    <Route path="/onboarding" element={<p>Choix des thèmes</p>} />
  </Routes></MemoryRouter>);
  fireEvent.change(screen.getByLabelText('Nom *'), { target: { value: 'Example' } });
  fireEvent.change(screen.getByLabelText('Prénom *'), { target: { value: 'Test' } });
  const [day, month, year] = screen.getAllByRole('combobox');
  fireEvent.change(day, { target: { value: '31' } });
  fireEvent.change(month, { target: { value: '1' } });
  fireEvent.change(year, { target: { value: '1990' } });
  fireEvent.change(screen.getByLabelText('signup.email *'), { target: { value: 'signup-test@example.invalid' } });
  fireEvent.change(screen.getByLabelText('signup.password *'), { target: { value: 'Test-password-482!' } });
  fireEvent.click(view.container.querySelector('#terms')!);
  fireEvent.click(view.container.querySelector('#privacy')!);
  vi.setSystemTime(new Date('2026-11-14T12:00:04Z'));
  return { ...view, form: view.container.querySelector('form')! };
}

it('opens the interests step once after the verified form is stored', async () => {
  const { form } = fillForm();
  fireEvent.submit(form);
  await screen.findByText('Choix des thèmes');
  expect(mock.fetch).toHaveBeenCalledTimes(1);
  expect(mock.store).toHaveBeenCalledTimes(1);
});

it('does not submit twice while signed browser storage is still pending', async () => {
  let resolve!: () => void;
  mock.store.mockImplementationOnce(() => new Promise<void>(done => { resolve = done; }));
  const { form } = fillForm();
  fireEvent.submit(form);
  await waitFor(() => expect(mock.store).toHaveBeenCalledTimes(1));
  fireEvent.submit(form);
  expect(mock.fetch).toHaveBeenCalledTimes(1);
  resolve();
  await screen.findByText('Choix des thèmes');
});

it('shows a recoverable error when the browser cannot save signup data', async () => {
  mock.store.mockRejectedValueOnce(new Error('Storage unavailable'));
  const { form } = fillForm();
  fireEvent.submit(form);
  await waitFor(() => expect(mock.toast).toHaveBeenCalledWith(expect.objectContaining({ title: 'Inscription non préparée' })));
  expect(screen.queryByText('Choix des thèmes')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Continuer' })).toBeEnabled();
});

it('rejects an impossible day retained after switching months', async () => {
  const { form } = fillForm();
  fireEvent.change(screen.getAllByRole('combobox')[1], { target: { value: '2' } });
  fireEvent.submit(form);
  await waitFor(() => expect(mock.toast).toHaveBeenCalled());
  expect(mock.fetch).not.toHaveBeenCalled();
  expect(mock.store).not.toHaveBeenCalled();
});

it('does not advance on an unavailable email-domain service', async () => {
  mock.fetch.mockResolvedValueOnce({ ok: false, json: async () => ({ valid: true }) });
  const { form } = fillForm();
  fireEvent.submit(form);
  await waitFor(() => expect(mock.toast).toHaveBeenCalledWith(expect.objectContaining({ title: 'Vérification impossible' })));
  expect(mock.store).not.toHaveBeenCalled();
});

it('keeps domain rejection enforced before saving or navigating', async () => {
  mock.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ valid: false, reason: 'no_mx_record' }) });
  const { form } = fillForm();
  fireEvent.submit(form);
  await waitFor(() => expect(mock.toast).toHaveBeenCalledWith(expect.objectContaining({ title: 'Adresse e-mail invalide' })));
  expect(mock.store).not.toHaveBeenCalled();
  expect(screen.queryByText('Choix des thèmes')).not.toBeInTheDocument();
});

it('regression: enforces the requested adult-only independent signup rule', async () => {
  const { form } = fillForm();
  fireEvent.change(screen.getAllByRole('combobox')[2], { target: { value: '2010' } });
  await act(async () => { fireEvent.submit(form); });
  expect(mock.store).not.toHaveBeenCalled();
  expect(screen.queryByText('Choix des thèmes')).not.toBeInTheDocument();
});
