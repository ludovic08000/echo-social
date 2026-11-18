import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ForSureVoiceHud } from './ForSureVoiceHud';

class FakeRecognition {
  static current: FakeRecognition | null = null;
  continuous = false;
  interimResults = false;
  lang = '';
  maxAlternatives = 0;
  onend: (() => void) | null = null;
  onerror: ((event: { error?: string }) => void) | null = null;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null = null;
  abort = vi.fn();
  stop = vi.fn();
  start = vi.fn();

  constructor() {
    FakeRecognition.current = this;
  }
}

const callbacks = {
  onClose: vi.fn(),
  onSpeakIntro: vi.fn(),
  onPrepareListening: vi.fn(),
  onSubmitCommand: vi.fn(),
};

function renderHud(overrides: Partial<ComponentProps<typeof ForSureVoiceHud>> = {}) {
  return render(<ForSureVoiceHud assistantName="Zeus" {...callbacks} {...overrides} />);
}

afterEach(() => {
  delete (window as Window & { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
  FakeRecognition.current = null;
  vi.clearAllMocks();
  callbacks.onSubmitCommand.mockReset();
  vi.useRealTimers();
});

describe('ForSureVoiceHud', () => {
  it('explains the confirmation boundary before a voice command can act', () => {
    renderHud();

    expect(screen.getByRole('dialog', { name: 'Bonjour, je suis Zeus' })).toHaveClass('fixed', 'inset-0', 'z-[100]');
    expect(screen.getByText('Confirmation requise')).toBeInTheDocument();
    expect(screen.getByText('Micro sur demande')).toBeInTheDocument();
    expect(screen.getByText('Pas d’audio stocké')).toBeInTheDocument();
  });

  it('starts recognition only after a direct tap and sends the final transcript directly to Zeus', async () => {
    vi.useFakeTimers();
    let finishReply!:()=>void;
    callbacks.onSubmitCommand.mockImplementation(()=>new Promise<void>(resolve=>{finishReply=resolve;}));
    (window as Window & { webkitSpeechRecognition?: typeof FakeRecognition }).webkitSpeechRecognition = FakeRecognition;
    renderHud({ voiceAllowed: true, language: 'fr-FR' });

    fireEvent.click(screen.getByRole('button', { name: 'Parler à Zeus' }));

    expect(callbacks.onSpeakIntro).not.toHaveBeenCalled();
    expect(callbacks.onPrepareListening).toHaveBeenCalledOnce();
    expect(FakeRecognition.current?.start).toHaveBeenCalledTimes(1);
    expect(FakeRecognition.current?.lang).toBe('fr-FR');
    const firstTurn=FakeRecognition.current;

    await act(async () => {
      FakeRecognition.current?.onresult?.({ results: [Object.assign([{ transcript: 'Prépare une publication' }], { isFinal: true })] });
      expect(callbacks.onSubmitCommand).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1_500);
    });

    expect(screen.getByRole('textbox', { name: 'Votre demande à Zeus' })).toHaveValue('Prépare une publication');
    expect(callbacks.onSubmitCommand).toHaveBeenCalledWith('Prépare une publication', 'voice');
    expect(FakeRecognition.current).toBe(firstTurn);
    await act(async()=>finishReply());
    expect(FakeRecognition.current).not.toBe(firstTurn);
    expect(screen.getByText('Je vous écoute')).toBeInTheDocument();
  });

  it('keeps a typed fallback when browser dictation is unavailable', () => {
    const onSubmitCommand = vi.fn();
    renderHud({ onSubmitCommand });

    fireEvent.change(screen.getByRole('textbox', { name: 'Votre demande à Zeus' }), {
      target: { value: 'Montre-moi plus de science' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Envoyer à Zeus' }));

    expect(onSubmitCommand).toHaveBeenCalledWith('Montre-moi plus de science', 'text');
  });

  it('does not open the microphone for a non-creator and keeps text available', () => {
    (window as Window & { webkitSpeechRecognition?: typeof FakeRecognition }).webkitSpeechRecognition = FakeRecognition;
    const onUpgrade = vi.fn();
    renderHud({ voiceAllowed: false, onUpgrade });
    fireEvent.click(screen.getByRole('button', { name: 'Découvrir les commandes vocales Créateur' }));
    expect(onUpgrade).toHaveBeenCalledOnce();
    expect(FakeRecognition.current).toBeNull();
    expect(callbacks.onSpeakIntro).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox')).toBeEnabled();
  });

  it('releases an active microphone when the subscription is lost', () => {
    (window as Window & { webkitSpeechRecognition?: typeof FakeRecognition }).webkitSpeechRecognition = FakeRecognition;
    const { rerender } = renderHud({ voiceAllowed: true });
    fireEvent.click(screen.getByRole('button', { name: 'Parler à Zeus' }));
    const recognition = FakeRecognition.current;
    rerender(<ForSureVoiceHud assistantName="Zeus" {...callbacks} voiceAllowed={false} />);
    expect(recognition?.abort).toHaveBeenCalledOnce();
  });

  it('se ferme au clavier avec Échap', () => {
    const onClose = vi.fn();
    renderHud({ onClose });

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it.each(['error', 'end'])('keeps the conversation enabled after browser silence (%s), without sending an empty command', async event => {
    vi.useFakeTimers();
    (window as Window & { webkitSpeechRecognition?: typeof FakeRecognition }).webkitSpeechRecognition = FakeRecognition;
    renderHud({ voiceAllowed: true });
    fireEvent.click(screen.getByRole('button', { name: 'Parler à Zeus' }));
    const first = FakeRecognition.current;
    act(() => { if (event === 'end') first?.onend?.(); else first?.onerror?.({ error: 'no-speech' }); });
    expect(callbacks.onSubmitCommand).not.toHaveBeenCalled();
    await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
    expect(FakeRecognition.current).not.toBe(first);
    expect(FakeRecognition.current?.start).toHaveBeenCalledOnce();
    expect(screen.getByText('Je vous écoute')).toBeInTheDocument();
  });

  it('does not let refreshed callbacks tear down an active conversation', () => {
    (window as Window & { webkitSpeechRecognition?: typeof FakeRecognition }).webkitSpeechRecognition = FakeRecognition;
    const { rerender } = renderHud({ voiceAllowed: true, onClose: () => {} });
    fireEvent.click(screen.getByRole('button', { name: 'Parler à Zeus' }));
    const first = FakeRecognition.current;
    const onClose = vi.fn();
    rerender(<ForSureVoiceHud assistantName="Zeus" {...callbacks} voiceAllowed onClose={onClose} onPauseListening={() => {}} />);
    expect(first?.abort).not.toHaveBeenCalled();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('cancels a silence restart when the user pauses', async () => {
    vi.useFakeTimers();
    (window as Window & { webkitSpeechRecognition?: typeof FakeRecognition }).webkitSpeechRecognition = FakeRecognition;
    renderHud({ voiceAllowed: true });
    fireEvent.click(screen.getByRole('button', { name: 'Parler à Zeus' }));
    const first = FakeRecognition.current;
    act(() => first?.onerror?.({ error: 'no-speech' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mettre la conversation vocale en pause' }));
    await act(async () => { await vi.advanceTimersByTimeAsync(3000); });
    expect(FakeRecognition.current).toBe(first);
    expect(callbacks.onSubmitCommand).not.toHaveBeenCalled();
  });

  it('never reopens the microphone after a background transition or unmount during a silence', async () => {
    vi.useFakeTimers();
    (window as Window & { webkitSpeechRecognition?: typeof FakeRecognition }).webkitSpeechRecognition = FakeRecognition;
    const { unmount } = renderHud({ voiceAllowed: true });
    fireEvent.click(screen.getByRole('button', { name: 'Parler à Zeus' }));
    const first = FakeRecognition.current;
    act(() => first?.onend?.());
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    try {
      act(() => document.dispatchEvent(new Event('visibilitychange')));
      await act(async () => { await vi.advanceTimersByTimeAsync(3000); });
      expect(FakeRecognition.current).toBe(first);
      unmount();
      await act(async () => { await vi.advanceTimersByTimeAsync(3000); });
      expect(FakeRecognition.current).toBe(first);
    } finally { visibility.mockRestore(); }
  });

  it('never retries a microphone permission refusal automatically', async () => {
    vi.useFakeTimers();
    (window as Window & { webkitSpeechRecognition?: typeof FakeRecognition }).webkitSpeechRecognition = FakeRecognition;
    renderHud({ voiceAllowed: true });
    fireEvent.click(screen.getByRole('button', { name: 'Parler à Zeus' }));
    const first = FakeRecognition.current;
    act(() => first?.onerror?.({ error: 'not-allowed' }));
    await act(async () => { await vi.advanceTimersByTimeAsync(3000); });
    expect(FakeRecognition.current).toBe(first);
    expect(screen.getByText(/L’accès au microphone a été refusé/)).toBeInTheDocument();
  });
});
