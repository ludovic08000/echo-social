export interface LipSyncFrame {
  open: boolean;
  intensity: number;
}

const LIP_SYNC_EVENT = 'zeux-lipsync';

export function lipSyncFrameFromSamples(samples: Uint8Array, previous = 0): LipSyncFrame {
  if (samples.length === 0) return { open: false, intensity: 0 };
  let energy = 0;
  for (const sample of samples) {
    const centered = (sample - 128) / 128;
    energy += centered * centered;
  }
  const rms = Math.sqrt(energy / samples.length);
  const target = Math.min(1, Math.max(0, (rms - 0.018) * 8.5));
  // Open quickly on speech, but close more gently so the jaw does not flicker.
  const smoothing = target > previous ? 0.62 : 0.28;
  const intensity = previous + (target - previous) * smoothing;
  return { open: intensity > 0.055, intensity };
}

function emitLipSync(frame: LipSyncFrame): void {
  window.dispatchEvent(new CustomEvent(LIP_SYNC_EVENT, { detail: frame }));
}

export class AudioLipSync {
  private context: AudioContext | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private animationFrame: number | null = null;
  private intensity = 0;
  private stopped = false;

  async attach(stream: MediaStream): Promise<void> {
    this.stop();
    this.stopped = false;
    const AudioContextConstructor = window.AudioContext
      || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextConstructor) return;

    const context = new AudioContextConstructor();
    const analyser = context.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.32;
    const source = context.createMediaStreamSource(stream);
    source.connect(analyser);
    this.context = context;
    this.source = source;
    this.analyser = analyser;
    if (context.state === 'suspended') await context.resume().catch(() => undefined);

    const samples = new Uint8Array(analyser.fftSize);
    const analyse = () => {
      if (this.stopped || this.analyser !== analyser) return;
      analyser.getByteTimeDomainData(samples);
      const frame = lipSyncFrameFromSamples(samples, this.intensity);
      this.intensity = frame.intensity;
      emitLipSync(frame);
      this.animationFrame = requestAnimationFrame(analyse);
    };
    analyse();
  }

  stop(): void {
    this.stopped = true;
    if (this.animationFrame !== null) cancelAnimationFrame(this.animationFrame);
    this.animationFrame = null;
    this.source?.disconnect();
    this.source = null;
    this.analyser?.disconnect();
    this.analyser = null;
    const context = this.context;
    this.context = null;
    if (context && context.state !== 'closed') void context.close().catch(() => undefined);
    this.intensity = 0;
    if (typeof window !== 'undefined') emitLipSync({ open: false, intensity: 0 });
  }
}
