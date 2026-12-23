import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  getPendingZeusAnnouncement,
  isZeusVoiceUnlockedForSession,
  prepareBrowserVoiceInput,
  prepareSpokenAssistantReply,
  savePendingZeusAnnouncement,
  speakWithBrowserVoice,
  speakAndWaitWithBrowserVoice,
  setZeusMicrophoneActive,
  unlockZeusVoiceForSession,
} from '@/lib/zeusVoice';

class TestUtterance {
  lang = '';
  rate = 1;
  pitch = 1;
  volume = 1;
  voice: SpeechSynthesisVoice | null = null;
  onstart:((event:SpeechSynthesisEvent)=>void)|null=null;
  onboundary:((event:SpeechSynthesisEvent)=>void)|null=null;

  constructor(readonly text: string) {}
}

describe('Zeus browser voice', () => {
  const speak = vi.fn();
  const cancel = vi.fn();
  const frames: { open: boolean; intensity: number }[] = [];
  const record = (event: Event) => frames.push((event as CustomEvent).detail);

  beforeEach(() => {
    frames.length = 0;
    window.addEventListener('zeux-lipsync', record);
    setZeusMicrophoneActive(false);
    sessionStorage.clear();
    speak.mockReset();
    cancel.mockReset();
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        cancel,
        getVoices: () => [],
        speak,
      },
    });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: TestUtterance,
    });
  });
  afterEach(() => {
    window.removeEventListener('zeux-lipsync', record);
    setZeusMicrophoneActive(false);
    prepareBrowserVoiceInput();
    vi.useRealTimers();
  });

  it('waits for the real speech end event before allowing the next turn', async () => {
    vi.useFakeTimers();
    const done = vi.fn();
    const result = speakAndWaitWithBrowserVoice('Bonjour.').then(done);
    await Promise.resolve();
    expect(done).not.toHaveBeenCalled();
    const utterance = speak.mock.calls[0][0] as SpeechSynthesisUtterance;
    utterance.onstart?.({} as SpeechSynthesisEvent);
    utterance.onend?.({} as SpeechSynthesisEvent);
    await result;
    expect(done).toHaveBeenCalledWith(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it.each(['end', 'timeout'])('does not confirm a silent utterance without a start event (%s)', async mode => {
    vi.useFakeTimers();
    const result = speakAndWaitWithBrowserVoice('Allô ?');
    const utterance = speak.mock.calls[0][0] as SpeechSynthesisUtterance;
    if (mode === 'end') utterance.onend?.({} as SpeechSynthesisEvent);
    else vi.advanceTimersByTime(10_000);
    expect(await result).toBe(false);
    utterance.onstart?.({} as SpeechSynthesisEvent);
    expect(frames.some(frame => frame.open)).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('stops a reply when the user pauses and ignores a late end event', async () => {
    vi.useFakeTimers();
    const controller = new AbortController();
    const result = speakAndWaitWithBrowserVoice('Bonjour.', {}, controller.signal);
    const utterance = speak.mock.calls[0][0] as SpeechSynthesisUtterance;
    utterance.onstart?.({} as SpeechSynthesisEvent);
    controller.abort();
    expect(frames.at(-1)).toEqual({ open: false, intensity: 0 });
    const frameCount = frames.length;
    utterance.onboundary?.({ charIndex: 0 } as SpeechSynthesisEvent);
    utterance.onend?.({} as SpeechSynthesisEvent);
    expect(await result).toBe(false);
    expect(frames).toHaveLength(frameCount);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('waits for audible start and holds silence between reported words', async () => {
    vi.useFakeTimers();
    const onStart = vi.fn();
    const result = speakAndWaitWithBrowserVoice('Ah, oui !', { onStart });
    const utterance = speak.mock.calls[0][0] as SpeechSynthesisUtterance;
    vi.advanceTimersByTime(600);
    expect(onStart).not.toHaveBeenCalled();
    expect(frames).toHaveLength(0);
    utterance.onstart?.({} as SpeechSynthesisEvent);
    expect(onStart).toHaveBeenCalledTimes(1);
    utterance.onboundary?.({ name: 'word', charIndex: 0 } as SpeechSynthesisEvent);
    expect(frames.at(-1)?.open).toBe(true);
    vi.advanceTimersByTime(300);
    expect(frames.at(-1)?.open).toBe(false);
    const count = frames.length;
    vi.advanceTimersByTime(1_000);
    expect(frames).toHaveLength(count);
    utterance.onboundary?.({ name: 'word', charIndex: 4 } as SpeechSynthesisEvent);
    expect(frames.at(-1)?.open).toBe(true);
    utterance.onend?.({} as SpeechSynthesisEvent);
    expect(await result).toBe(true);
    expect(frames.at(-1)?.open).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('paces a voice without word events using rate and punctuation and freezes on pause', async () => {
    vi.useFakeTimers();
    const result = speakAndWaitWithBrowserVoice('Ah. Oui !', { rate: 2 });
    const utterance = speak.mock.calls[0][0] as SpeechSynthesisUtterance;
    utterance.onstart?.({} as SpeechSynthesisEvent);
    utterance.onboundary?.({ name: 'sentence', charIndex: 0 } as SpeechSynthesisEvent);
    utterance.onpause?.({} as SpeechSynthesisEvent);
    const count = frames.length;
    vi.advanceTimersByTime(1_000);
    expect(frames).toHaveLength(count);
    expect(frames.at(-1)?.open).toBe(false);
    utterance.onresume?.({} as SpeechSynthesisEvent);
    expect(frames.at(-1)?.open).toBe(true);
    vi.advanceTimersByTime(200);
    expect(frames.at(-1)?.open).toBe(false);
    vi.advanceTimersByTime(70);
    expect(frames.at(-1)?.open).toBe(true);
    utterance.onerror?.({} as SpeechSynthesisErrorEvent);
    expect(await result).toBe(false);
    expect(frames.at(-1)?.open).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('retires old speech before a new reply and ignores late callbacks from the old engine', async () => {
    vi.useFakeTimers();
    const old = speakAndWaitWithBrowserVoice('Ancienne réponse.');
    const previous = speak.mock.calls[0][0] as SpeechSynthesisUtterance;
    previous.onstart?.({} as SpeechSynthesisEvent);
    const current = speakAndWaitWithBrowserVoice('Nouvelle réponse.');
    expect(await old).toBe(false);
    const next = speak.mock.calls[1][0] as SpeechSynthesisUtterance;
    next.onstart?.({} as SpeechSynthesisEvent);
    const count = frames.length;
    previous.onend?.({} as SpeechSynthesisEvent);
    previous.onstart?.({} as SpeechSynthesisEvent);
    expect(frames).toHaveLength(count);
    expect(frames.at(-1)?.open).toBe(true);
    prepareBrowserVoiceInput();
    expect(await current).toBe(false);
    expect(frames.at(-1)?.open).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not play proactive speech into an active dictation microphone', async () => {
    setZeusMicrophoneActive(true);
    expect(speakWithBrowserVoice('Vous avez un message.')).toBe(false);
    expect(await speakAndWaitWithBrowserVoice('Bonjour.')).toBe(false);
    expect(speak).not.toHaveBeenCalled();
  });

  it('keeps the audio unlock scoped to the current browser session', () => {
    expect(isZeusVoiceUnlockedForSession()).toBe(false);
    expect(unlockZeusVoiceForSession()).toBe(true);
    expect(isZeusVoiceUnlockedForSession()).toBe(true);
  });

  it('keeps only a bounded, non-audio pending announcement in session storage', () => {
    savePendingZeusAnnouncement('Bonjour, vous avez 2 messages non lus.');
    expect(getPendingZeusAnnouncement()).toBe('Bonjour, vous avez 2 messages non lus.');
  });

  it('speaks only a non-empty phrase with the requested safe browser settings', () => {
    expect(speakWithBrowserVoice('   ')).toBe(false);
    expect(speak).not.toHaveBeenCalled();

    expect(speakWithBrowserVoice('Bonjour, je suis Zeus.', {
      lang: 'fr-FR',
      rate: 1.1,
      volume: 0.6,
    })).toBe(true);

    expect(cancel).toHaveBeenCalledTimes(1);
    expect(speak).toHaveBeenCalledWith(expect.objectContaining({
      text: 'Bonjour, je suis Zeus.',
      lang: 'fr-FR',
      rate: 1.1,
      volume: 0.6,
    }));
  });

  it('emits mouth animation boundaries while browser speech is playing', () => {
    const listener=vi.fn();window.addEventListener('zeux-lipsync',listener);
    expect(speakWithBrowserVoice('Bonjour.')).toBe(true);
    const utterance=speak.mock.calls[0][0] as SpeechSynthesisUtterance;
    utterance.onstart?.({} as SpeechSynthesisEvent);
    utterance.onboundary?.({charIndex:3} as SpeechSynthesisEvent);
    utterance.onend?.({} as SpeechSynthesisEvent);
    expect(listener).toHaveBeenCalled();
    expect((listener.mock.calls.at(-1)?.[0] as CustomEvent).detail.open).toBe(false);
    window.removeEventListener('zeux-lipsync',listener);
  });

  it('keeps assistant speech human-readable and never narrates action payloads', () => {
    expect(prepareSpokenAssistantReply(
      'Voici une idée.\n```forsure-action\n{"type":"publish_post","body":"x"}\n```',
      'fallback',
    )).toBe('Voici une idée.');
    expect(prepareSpokenAssistantReply('```json\n{}\n```', 'fallback')).toBe('fallback');
  });
});
