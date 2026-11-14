import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const mock = vi.hoisted(() => ({ getSession: vi.fn(), getUser: vi.fn(), rpc: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  auth: { getSession: mock.getSession, getUser: mock.getUser }, rpc: mock.rpc,
} }));
vi.mock('@/components/BrandLogo', () => ({ default: () => null }));
import AuthConfirm from '../AuthConfirm';

const user = { id: 'confirmed-user', email_confirmed_at: '2026-11-14T12:00:00Z' };
beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers();
  mock.getSession.mockResolvedValue({ data: { session: { user } }, error: null });
  mock.getUser.mockResolvedValue({ data: { user }, error: null });
  mock.rpc.mockResolvedValue({ data: { onboarding_completed: false, onboarding_step: 0 }, error: null });
});
afterEach(() => { cleanup(); vi.useRealTimers(); });
const open = () => render(<MemoryRouter initialEntries={['/auth/confirm']}><Routes>
  <Route path="/auth/confirm" element={<AuthConfirm />} />
  <Route path="/onboarding" element={<p>Onboarding repris</p>} />
  <Route path="/feed" element={<p>Feed</p>} />
  <Route path="/login" element={<p>Connexion</p>} />
</Routes></MemoryRouter>);

it('does not claim email confirmation without server-verified user data', async () => {
  mock.getUser.mockResolvedValue({ data: { user: { id: user.id, email_confirmed_at: null } }, error: null });
  open();
  await act(async () => { await vi.advanceTimersByTimeAsync(100); });
  expect(screen.queryByText('E-mail confirmé ✅')).not.toBeInTheDocument();
});

it('does not skip onboarding when its server lookup fails', async () => {
  mock.rpc.mockResolvedValueOnce({ data: null, error: new Error('offline') });
  open();
  await act(async () => { await vi.advanceTimersByTimeAsync(2200); });
  expect(screen.queryByText('Feed')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Réessayer' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
  await act(async () => { await vi.advanceTimersByTimeAsync(2200); });
  expect(screen.getByText('Onboarding repris')).toBeInTheDocument();
});

it('does not announce confirmed email when the callback has no session', async () => {
  mock.getSession.mockResolvedValue({ data: { session: null }, error: null });
  open();
  await act(async () => { await vi.advanceTimersByTimeAsync(10100); });
  expect(screen.queryByText('E-mail confirmé ✅')).not.toBeInTheDocument();
});

it('continues to the server-selected onboarding destination on manual continue', async () => {
  open();
  await act(async () => { await vi.advanceTimersByTimeAsync(100); });
  fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
  expect(screen.getByText('Onboarding repris')).toBeInTheDocument();
});

it('cancels redirect timers after leaving the confirmation page', async () => {
  const view = open();
  await act(async () => { await vi.advanceTimersByTimeAsync(100); });
  expect(vi.getTimerCount()).toBeGreaterThan(0);
  view.unmount();
  expect(vi.getTimerCount()).toBe(0);
});

it('allows retry after a network error without declaring that confirmation was refused', async () => {
  mock.getUser.mockRejectedValueOnce(new Error('Failed to fetch'));
  open();
  await act(async () => { await vi.advanceTimersByTimeAsync(100); });
  expect(screen.queryByText('E-mail confirmé ✅')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
  await act(async () => { await vi.advanceTimersByTimeAsync(2200); });
  expect(screen.getByText('Onboarding repris')).toBeInTheDocument();
});

it('rejects a changed account between session detection and server verification', async () => {
  mock.getUser.mockResolvedValue({ data: { user: { ...user, id: 'another-account' } }, error: null });
  open();
  await act(async () => { await vi.advanceTimersByTimeAsync(100); });
  expect(screen.getByText('Connexion nécessaire')).toBeInTheDocument();
  expect(mock.rpc).not.toHaveBeenCalled();
});
