import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ZeuxRealtimeSession } from '@/lib/zeusRealtime';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: { functions: { invoke: async () => ({ data: { value: 'test' } }) } },
}));

describe('Zeus remote audio and avatar', () => {
  const stop = vi.fn();
  const stream = { getTracks: () => [{ stop }], getAudioTracks: () => [] };
  const getUserMedia = vi.fn(async () => stream);
  const onState = vi.fn();
  const onError = vi.fn();
  const onAssistantText = vi.fn();
  const resume = vi.fn(async () => {});
  const closeContext = vi.fn(async () => {});
  const frames: boolean[] = [];
  const listener = (event: Event) => frames.push((event as CustomEvent).detail.open);
  let sample: number;
  let nextFrame: FrameRequestCallback;
  let session: ZeuxRealtimeSession;
  let channel: { onmessage?: (event: { data: string }) => void; close: () => void };
  let track: (event: { streams: typeof stream[] }) => Promise<void>;
  const send = (type: string, fields: object = {}) =>
    channel.onmessage?.({ data: JSON.stringify({ type, ...fields }) });

  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    frames.length = 0;
    sample = 180;
    window.addEventListener('zeux-lipsync', listener);
    channel = { close: vi.fn() };
    vi.stubGlobal('RTCPeerConnection', class {
      set ontrack(handler: typeof track) { track = handler; }
      createDataChannel() { return channel; }
      createOffer() { return { sdp: 'offer' }; }
      setLocalDescription() {}
      setRemoteDescription() {}
      close() {}
    });
    vi.stubGlobal('fetch', async () => ({ ok: true, text: async () => 'answer' }));
    vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } });
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => { nextFrame = fn; return 100; });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.stubGlobal('AudioContext', class {
      state = 'suspended';
      resume = resume;
      close = closeContext;
      createAnalyser() {
        return { disconnect: vi.fn(), getByteTimeDomainData: (array: Uint8Array) => array.fill(sample) };
      }
      createMediaStreamSource() { return { connect: vi.fn(), disconnect: vi.fn() }; }
    });
    session = new ZeuxRealtimeSession({ onState, onError, onAssistantText });
  });

  afterEach(() => {
    session.close();
    window.removeEventListener('zeux-lipsync', listener);
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('primes audio in the tap, waits for playback, and preserves the audible tail after generation', async () => {
    const connecting = session.connect();
    expect(resume).toHaveBeenCalledOnce();
    await connecting;
    send('response.created');
    send('response.output_audio.delta');
    send('output_audio_buffer.started', { response_id: 'a' });
    expect(onState).not.toHaveBeenCalledWith('speaking');
    await track({ streams: [stream] });
    expect(onState).toHaveBeenLastCalledWith('speaking');
    nextFrame(0);
    expect(frames).toEqual([true]);
    send('response.done', { response: { id: 'a', status: 'completed' } });
    send('output_audio_buffer.stopped', { response_id: 'a' });
    expect(onState).toHaveBeenLastCalledWith('speaking');
    sample = 128;
    nextFrame(100);
    expect(frames).toEqual([true, false]);
    expect(onState).toHaveBeenLastCalledWith('listening');
    expect(vi.getTimerCount()).toBe(0);
  });

  it.each(['input_audio_buffer.speech_started', 'output_audio_buffer.cleared'])(
    'closes immediately at %s and ignores events from a previous reply', async type => {
      await session.connect();
      await track({ streams: [stream] });
      send('output_audio_buffer.started', { response_id: 'a' });
      nextFrame(0);
      send(type, type.startsWith('input') ? {} : { response_id: 'a' });
      expect(frames.at(-1)).toBe(false);
      expect(onState).toHaveBeenLastCalledWith('listening');
      send('output_audio_buffer.started', { response_id: 'a' });
      send('response.output_audio_transcript.done', { response_id: 'a', transcript: 'late' });
      expect(onAssistantText).not.toHaveBeenCalled();
      expect(onState).toHaveBeenLastCalledWith('listening');
      send('output_audio_buffer.started', { response_id: 'b' });
      send('output_audio_buffer.stopped', { response_id: 'a' });
      expect(onState).toHaveBeenLastCalledWith('speaking');
      session.close();
      send('output_audio_buffer.started', { response_id: 'c' });
      nextFrame(30);
      expect(onState).toHaveBeenLastCalledWith('closed');
      expect(frames.at(-1)).toBe(false);
      expect(stop).toHaveBeenCalledOnce();
      expect(closeContext).toHaveBeenCalledOnce();
    },
  );

  it('reports blocked playback without animating or leaving the microphone active', async () => {
    vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValueOnce(new Error('blocked'));
    await session.connect();
    send('output_audio_buffer.started');
    await track({ streams: [stream] });
    expect(onError).toHaveBeenCalledWith(expect.stringContaining('bloquée'));
    expect(onState).not.toHaveBeenCalledWith('speaking');
    expect(stop).toHaveBeenCalledOnce();
    expect(closeContext).toHaveBeenCalledOnce();
  });

  it('ignores a delayed first audio packet if generation was interrupted', async () => {
    await session.connect();
    await track({ streams: [stream] });
    send('response.created', { response: { id: 'a' } });
    send('input_audio_buffer.speech_started');
    send('output_audio_buffer.started', { response_id: 'a' });
    expect(onState).not.toHaveBeenCalledWith('speaking');
  });

  it('bounds playout if the display stops rendering during the last syllable', async () => {
    await session.connect();
    await track({ streams: [stream] });
    send('output_audio_buffer.started', { response_id: 'a' });
    nextFrame(0);
    send('output_audio_buffer.stopped', { response_id: 'a' });
    vi.advanceTimersByTime(500);
    expect(frames.at(-1)).toBe(false);
    expect(onState).toHaveBeenLastCalledWith('listening');
  });

  it('tracks separate syllables even when the browser throttles animation frames', async () => {
    await session.connect();
    await track({ streams: [stream] });
    send('output_audio_buffer.started', { response_id: 'a' });
    for (let i = 0; i < 3; i++) {
      sample = 180;
      vi.advanceTimersByTime(100);
      expect(frames.at(-1)).toBe(true);
      sample = 128;
      vi.advanceTimersByTime(150);
      expect(frames.at(-1)).toBe(false);
    }
    expect(frames.filter(open => !open)).toHaveLength(3);
    send('output_audio_buffer.stopped', { response_id: 'a' });
    expect(vi.getTimerCount()).toBe(0);
    expect(onState).toHaveBeenLastCalledWith('listening');
  });

  it('releases microphone access granted after pause', async () => {
    let grant!: (s: typeof stream) => void;
    getUserMedia.mockImplementationOnce(() => new Promise(resolve => { grant = resolve; }));
    const connecting = session.connect();
    await Promise.resolve();
    session.close();
    grant(stream);
    await connecting;
    expect(stop).toHaveBeenCalledOnce();
    expect(onState).toHaveBeenLastCalledWith('closed');
    expect(channel.onmessage).toBeUndefined();
  });
});
