import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ForSureVoiceHud } from './ForSureVoiceHud';
import type { ZeuxRealtimeCallbacks } from '@/lib/zeusRealtime';

const live = vi.hoisted(() => ({ callbacks: null as ZeuxRealtimeCallbacks | null, close: vi.fn() }));
vi.mock('@/lib/zeusRealtime', () => ({
  ZeuxRealtimeSession: class {
    constructor(callbacks: ZeuxRealtimeCallbacks) { live.callbacks = callbacks; }
    connect() { live.callbacks?.onState('listening'); }
    close = live.close;
  },
}));

function enableLive() {
  vi.stubGlobal('RTCPeerConnection', class {});
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: vi.fn() } });
}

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
  live.callbacks = null;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.clearAllMocks();
  callbacks.onSubmitCommand.mockReset();
  vi.useRealTimers();
});

describe('ForSureVoiceHud', () => {
  it.each(['pause', 'hidden', 'revoked'])('stops Live and ignores its late events after %s', reason => {
    enableLive();
    const { rerender } = renderHud({ voiceAllowed: true });
    expect(live.callbacks).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Démarrer la conversation Live/ }));
    act(() => {
      live.callbacks?.onState('speaking');
      window.dispatchEvent(new CustomEvent('zeux-lipsync', { detail: { open: true, intensity: 1 } }));
    });
    expect(screen.getByRole('img')).toHaveAttribute('data-mouth-open', 'true');
    if (reason === 'pause') fireEvent.click(screen.getByRole('button', { name: /en pause/ }));
    if (reason === 'hidden') {
      vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
      fireEvent(document, new Event('visibilitychange'));
    }
    if (reason === 'revoked') rerender(<ForSureVoiceHud assistantName="Zeus" {...callbacks} voiceAllowed={false} />);
    expect(live.close).toHaveBeenCalledOnce();
    act(() => {
      live.callbacks?.onState('speaking');
      live.callbacks?.onAssistantText?.('Ancienne réponse');
      live.callbacks?.onError?.('Ancienne erreur');
    });
    expect(screen.getByRole('img')).toHaveAttribute('data-mouth-open', 'false');
    expect(screen.queryByText(/Ancienne/)).not.toBeInTheDocument();
    expect(screen.queryByText('Conversation Live active')).not.toBeInTheDocument();
  });

  it('releases Live before a typed voice reply and clears the previous transcript', async () => {
    enableLive();
    renderHud({ voiceAllowed: true });
    fireEvent.click(screen.getByRole('button', { name: /Démarrer la conversation Live/ }));
    act(() => live.callbacks?.onAssistantText?.('Réponse Live'));
    expect(screen.getByText('Réponse Live')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Bonjour' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Envoyer à Zeus' })); });
    expect(live.close).toHaveBeenCalledBefore(callbacks.onSubmitCommand);
    expect(callbacks.onSubmitCommand).toHaveBeenCalledWith('Bonjour', 'voice');
    expect(screen.queryByText('Réponse Live')).not.toBeInTheDocument();
  });

  it('offers the standard voice after Live playback fails without opening a second microphone', () => {
    enableLive();
    vi.stubGlobal('webkitSpeechRecognition', FakeRecognition);
    renderHud({ voiceAllowed: true });
    fireEvent.click(screen.getByRole('button', { name: /Démarrer la conversation Live/ }));
    act(() => {
      live.callbacks?.onState('closed');
      live.callbacks?.onError?.('Lecture bloquée.');
    });
    expect(screen.getByText(/Lecture bloquée/)).toBeInTheDocument();
    expect(FakeRecognition.current).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Parler à Zeus' }));
    expect(FakeRecognition.current?.start).toHaveBeenCalledOnce();
  });

  it('explains the confirmation boundary before a voice command can act', () => {
    renderHud();

    expect(screen.getByRole('dialog', { name: 'Bonjour, je suis Zeus' })).toHaveClass('fixed', 'inset-0', 'z-[100]');
    expect(screen.getByRole('img', { name: 'Zeus, Jovial et positif' })).toBeInTheDocument();
    expect(screen.getByText('Confirmation requise')).toBeInTheDocument();
    expect(screen.getByText('Micro sur demande')).toBeInTheDocument();
    expect(screen.getByText('Pas d’audio stocké')).toBeInTheDocument();
  });

  it('keeps the emotional character visible while Zeus is speaking', () => {
    renderHud({ mood: 'empathetic', speaking: true, processing: true });
    expect(screen.getByRole('img', { name: 'Zeus, Doux et rassurant, en train de parler' }))
      .toHaveAttribute('data-character-mood', 'empathetic');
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

  it('unlocks audio and reads typed commands aloud inside the voice experience', () => {
    const onSubmitCommand = vi.fn();
    renderHud({ onSubmitCommand, voiceAllowed: true });

    fireEvent.change(screen.getByRole('textbox', { name: 'Votre demande à Zeus' }), {
      target: { value: 'Réponds-moi à voix haute' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Envoyer à Zeus' }));

    expect(callbacks.onPrepareListening).toHaveBeenCalledOnce();
    expect(onSubmitCommand).toHaveBeenCalledWith('Réponds-moi à voix haute', 'voice');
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
});
