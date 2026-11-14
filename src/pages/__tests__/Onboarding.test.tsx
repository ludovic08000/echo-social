import { StrictMode, Fragment, createElement } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createOnboardingHarness } from '@/test/onboardingHarness';

const mock = vi.hoisted(() => ({
  user: null as any, createdUser: null as any, pending: false, loading: false,
  client: null as any, signUp: vi.fn(), toast: vi.fn(), getUser: vi.fn(),
}));
const profile = { email: 'signup-test@example.invalid', name: 'Test Example', dateOfBirth: '1990-01-01', phoneNumber: '' };
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: mock.user, signUp: mock.signUp, loading: mock.loading }) }));
vi.mock('@/lib/signupIntegrity', () => ({
  loadSignupDataRaw: () => mock.pending ? profile : null,
  hasSignupData: () => mock.pending,
  loadSignupData: async (password: string) => ({ ...profile, password }),
  clearSignupData: () => { mock.pending = false; },
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  rpc: (...args: any[]) => mock.client.rpc(...args),
  from: (table: string) => mock.client.from(table),
  auth: { getUser: (...args: any[]) => mock.getUser(...args), getSession: async () => ({ data: { session: { user: mock.user } }, error: null }) },
} }));
vi.mock('@/hooks/use-toast', () => ({ toast: mock.toast }));
vi.mock('@/hooks/useFriendships', () => ({ useSendFriendRequest: () => ({ mutateAsync: vi.fn() }) }));
vi.mock('@/components/BrandLogo', () => ({ default: () => null }));
vi.mock('@/components/UserAvatar', () => ({ UserAvatar: () => null }));
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => false } }));
vi.mock('framer-motion', async () => {
  const React = await import('react');
  const components = new Map<string, any>();
  return {
    AnimatePresence: ({ children }: any) => React.createElement(React.Fragment, null, children),
    motion: new Proxy({}, { get: (_target, tag: string) => {
      if (!components.has(tag)) components.set(tag, React.forwardRef(({ initial, animate, exit, transition, whileTap, children, ...props }: any, ref) => React.createElement(tag, { ...props, ref }, children)));
      return components.get(tag);
    } }),
  };
});

import Onboarding from '../Onboarding';
import AuthConfirm from '../AuthConfirm';
import { PublicOnlyRoute } from '@/components/ProtectedRoute';
import { signupProfileMetadata } from '@/lib/onboardingPreferences';

const choices = { interests: ['science', 'education', 'music'], aiName: 'Zeus' };
function LoginDestination() {
  const location = useLocation();
  return <p data-next={(location.state as { from?: string })?.from}>Connexion de test</p>;
}
function tree(path = '/onboarding', strict = false) {
  return createElement(strict ? StrictMode : Fragment, null,
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/auth/confirm" element={<AuthConfirm />} />
        <Route path="/login" element={<PublicOnlyRoute><LoginDestination /></PublicOnlyRoute>} />
        <Route path="/signup" element={<p>Inscription de test</p>} />
        <Route path="/feed" element={<p>Feed de test</p>} />
      </Routes>
    </MemoryRouter>);
}
const open = (path = '/onboarding', strict = false) => render(tree(path, strict));
async function chooseThemes() {
  await screen.findByRole('heading', { name: "Qu'est-ce qui t'intéresse ?" });
  for (const name of ['Science', 'Éducation', 'Musique']) fireEvent.click(screen.getByRole('button', { name: new RegExp(name) }));
  fireEvent.click(screen.getByRole('button', { name: /Suivant/ }));
  await screen.findByRole('heading', { name: 'Nomme ton IA personnelle' });
}
beforeEach(() => {
  vi.clearAllMocks();
  mock.client = createOnboardingHarness();
  mock.user = null;
  mock.createdUser = null;
  mock.pending = false;
  mock.loading = false;
  mock.getUser.mockImplementation(async () => ({ data: { user: mock.user }, error: null }));
  mock.signUp.mockImplementation(async (_email, _password, name, dob, preferences) => {
    mock.createdUser = { id: 'new-account', email: profile.email, email_confirmed_at: '2026-11-14', user_metadata: signupProfileMetadata(name, dob, preferences) };
    return { error: null };
  });
  sessionStorage.clear();
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('one interests screen for a signup', () => {
  it('keeps the chosen themes through signup, an email link in another browser and completion', async () => {
    mock.pending = true;
    const firstBrowser = open();
    await chooseThemes();
    fireEvent.click(screen.getByRole('button', { name: /Suivant/ }));
    fireEvent.change(screen.getByPlaceholderText('Votre mot de passe'), { target: { value: 'Test-password-482!' } });
    vi.useFakeTimers();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Créer mon compte' }));
      await vi.advanceTimersByTimeAsync(5500);
    });
    expect(mock.signUp).toHaveBeenCalledExactlyOnceWith(profile.email, 'Test-password-482!', profile.name, profile.dateOfBirth, choices);
    expect(screen.getByText('Connexion de test')).toBeInTheDocument();
    expect(screen.getByText('Connexion de test')).toHaveAttribute('data-next', '/onboarding');
    expect(mock.client.writes).not.toHaveBeenCalled();
    firstBrowser.unmount();

    // Le lien s'ouvre sans aucun stockage du premier navigateur.
    sessionStorage.clear();
    mock.user = mock.createdUser;
    open('/auth/confirm', true);
    await act(async () => { await vi.advanceTimersByTimeAsync(2100); });
    vi.useRealTimers();
    await screen.findByRole('heading', { name: 'Retrouve tes amis' });
    expect(screen.queryByRole('heading', { name: "Qu'est-ce qui t'intéresse ?" })).not.toBeInTheDocument();
    expect(mock.client.account('new-account')).toMatchObject({ step: 2, topics: choices.interests, feedTopics: choices.interests, aiName: 'Zeus' });
    fireEvent.click(screen.getByRole('button', { name: /C'est parti/ }));
    await screen.findByText('Feed de test');
    expect(mock.client.account('new-account').completed).toBe(true);
    expect(mock.signUp).toHaveBeenCalledTimes(1);
  });

  it('does not flash the choices for an already completed account while loading', async () => {
    mock.user = { id: 'done', user_metadata: { onboarding_preferences: choices } };
    Object.assign(mock.client.account('done'), { completed: true, step: 3 });
    let resolve!: (value: any) => void;
    mock.client.rpc.mockImplementationOnce(() => new Promise(r => { resolve = r; }));
    open();
    expect(screen.getByText('Reprise de ton inscription…')).toBeInTheDocument();
    expect(screen.queryByText("Qu'est-ce qui t'intéresse ?")).not.toBeInTheDocument();
    await act(async () => { resolve({ data: { onboarding_completed: true, onboarding_step: 3 }, error: null }); });
    await screen.findByText('Feed de test');
    expect(mock.client.writes).not.toHaveBeenCalled();
  });

  it('also saves the choices when signup immediately opens a confirmed session', async () => {
    mock.pending = true;
    mock.getUser.mockImplementation(async () => {
      mock.user = mock.createdUser;
      return { data: { user: mock.createdUser } };
    });
    open();
    await chooseThemes();
    fireEvent.click(screen.getByRole('button', { name: /Suivant/ }));
    fireEvent.change(screen.getByPlaceholderText('Votre mot de passe'), { target: { value: 'Test-password-482!' } });
    vi.useFakeTimers();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Créer mon compte' }));
      await vi.advanceTimersByTimeAsync(600);
    });
    expect(screen.getByRole('heading', { name: 'Retrouve tes amis' })).toBeInTheDocument();
    expect(mock.client.account('new-account').step).toBe(2);
    expect(mock.signUp).toHaveBeenCalledTimes(1);
  });

  it('does not write signup choices to another account if the session changes', async () => {
    mock.pending = true;
    mock.getUser.mockResolvedValue({ data: { user: { id: 'other', email: 'other@example.invalid' } } });
    open();
    await chooseThemes();
    fireEvent.click(screen.getByRole('button', { name: /Suivant/ }));
    fireEvent.change(screen.getByPlaceholderText('Votre mot de passe'), { target: { value: 'Test-password-482!' } });
    vi.useFakeTimers();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Créer mon compte' }));
      await vi.advanceTimersByTimeAsync(600);
    });
    expect(mock.client.writes).not.toHaveBeenCalled();
    expect(screen.getByText('Connexion de test')).toHaveAttribute('data-next', '/onboarding');
  });

  it('keeps the onboarding destination when an email link requires logging in again', async () => {
    vi.useFakeTimers();
    open('/auth/confirm');
    await act(async () => { await vi.advanceTimersByTimeAsync(12500); });
    expect(screen.getByText('Connexion de test')).toHaveAttribute('data-next', '/onboarding');
  });

  it('resumes original choices after a cross-browser callback without a PKCE session, followed by login', async () => {
    vi.useFakeTimers();
    const view = open('/auth/confirm');
    await act(async () => { await vi.advanceTimersByTimeAsync(12500); });
    expect(screen.getByText('Connexion de test')).toHaveAttribute('data-next', '/onboarding');
    sessionStorage.clear();
    mock.user = { id: 'cross-browser', email_confirmed_at: '2026-11-14', user_metadata: signupProfileMetadata('Test Example', undefined, choices) };
    vi.useRealTimers();
    view.rerender(tree('/auth/confirm'));
    await screen.findByRole('heading', { name: 'Retrouve tes amis' });
    expect(screen.queryByRole('heading', { name: "Qu'est-ce qui t'intéresse ?" })).not.toBeInTheDocument();
    expect(mock.client.account('cross-browser')).toMatchObject({ step: 2, topics: choices.interests });
  });

  it('retries a failed save without displaying the choices a second time', async () => {
    mock.user = { id: 'retry', user_metadata: { onboarding_preferences: choices } };
    mock.client.failures.set('user_feed_preferences', 'offline');
    open();
    await screen.findByRole('button', { name: 'Réessayer' });
    expect(screen.queryByText("Qu'est-ce qui t'intéresse ?")).not.toBeInTheDocument();
    expect(mock.client.account('retry').step).toBe(0);
    mock.client.failures.clear();
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    await screen.findByRole('heading', { name: 'Retrouve tes amis' });
    expect(mock.client.account('retry').step).toBe(2);
  });

  it('advances a confirmed account without metadata through the server checkpoints', async () => {
    mock.user = { id: 'older', user_metadata: {} };
    open();
    await chooseThemes();
    expect(mock.client.account('older').step).toBe(1);
    fireEvent.click(screen.getByRole('button', { name: /Suivant/ }));
    await screen.findByRole('heading', { name: 'Retrouve tes amis' });
    expect(mock.client.account('older').step).toBe(2);
    fireEvent.click(screen.getByRole('button', { name: /C'est parti/ }));
    await screen.findByText('Feed de test');
    expect(mock.signUp).not.toHaveBeenCalled();
  });

  it('keeps the current step on an auth refresh with the same account', async () => {
    mock.user = { id: 'stable', user_metadata: {} };
    const view = render(<MemoryRouter><Onboarding /></MemoryRouter>);
    await chooseThemes();
    mock.user = { ...mock.user };
    view.rerender(<MemoryRouter><Onboarding /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Nomme ton IA personnelle' })).toBeInTheDocument();
  });
});
