export interface LipSyncFrame {
  open: boolean;
  intensity: number;
}

const LIP_SYNC_EVENT = 'zeux-lipsync';

export function lipSyncFrameFromSamples(samples: Uint8Array, previous = 0, elapsedMs = 1000 / 60): LipSyncFrame {
  if (samples.length === 0) return { open: false, intensity: 0 };
  let energy = 0;
  for (const sample of samples) {
    const centered = (sample - 128) / 128;
    energy += centered * centered;
  }
  const rms = Math.sqrt(energy / samples.length);
  const target = Math.min(1, Math.max(0, (rms - 0.018) * 8.5));
  // Use elapsed time so a 30 Hz phone closes the jaw as quickly as a 120 Hz screen.
  const smoothing = 1 - Math.exp(-elapsedMs / (target > previous ? 12 : 28));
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
  private sampleDeadline: ReturnType<typeof setTimeout> | null = null;
  private intensity = 0;
  private active = false;
  private lastFrame: number | null = null;
  private samples = new Uint8Array(512);

  constructor(private readonly onSilence?: () => void) {}

  get open(): boolean { return this.intensity > 0; }

  // Called in the microphone click, before the first network or permission await.
  prepare(): void {
    const AudioContextConstructor = window.AudioContext
      || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextConstructor) return;
    try {
      this.context ??= new AudioContextConstructor();
      if (this.context.state === 'suspended') void this.context.resume().catch(() => undefined);
    } catch {
      // Audio playback remains independent of optional Web Audio support.
      this.stop();
    }
  }

  attach(stream: MediaStream): void {
    this.setActive(false);
    this.source?.disconnect();
    this.analyser?.disconnect();
    this.prepare();
    if (!this.context) return;
    try {
      this.analyser = this.context.createAnalyser();
      this.analyser.fftSize = this.samples.length;
      this.source = this.context.createMediaStreamSource(stream);
      this.source.connect(this.analyser);
    } catch {
      this.stop();
    }
  }

  // Only sample the remote track while the player and the audio buffer are active.
  setActive(active: boolean): void {
    if (this.active === active) return;
    this.active = active;
    if (active && this.analyser) {
      this.scheduleSample();
      return;
    }
    this.cancelSample();
    this.lastFrame = null;
    const wasOpen = this.open;
    this.intensity = 0;
    if (wasOpen && typeof window !== 'undefined') emitLipSync({ open: false, intensity: 0 });
  }

  private scheduleSample() {
    // Some webviews throttle animation frames to 1 Hz even during playback.
    // The first callback samples the track and cancels the other one.
    this.animationFrame = requestAnimationFrame(this.analyse);
    this.sampleDeadline = setTimeout(() => this.analyse(performance.now()), 34);
  }

  private cancelSample() {
    if (this.animationFrame !== null) cancelAnimationFrame(this.animationFrame);
    if (this.sampleDeadline !== null) clearTimeout(this.sampleDeadline);
    this.animationFrame = null;
    this.sampleDeadline = null;
  }

  private analyse = (time: number) => {
    if (!this.active || !this.analyser) return;
    this.cancelSample();
    this.analyser.getByteTimeDomainData(this.samples);
    const elapsed = this.lastFrame === null ? undefined : Math.max(0, time - this.lastFrame);
    this.lastFrame = time;
    const frame = lipSyncFrameFromSamples(this.samples, this.intensity, elapsed);
    const wasOpen = this.open;
    this.intensity = frame.open ? frame.intensity : 0;
    if (frame.open || wasOpen) emitLipSync({ open: frame.open, intensity: this.intensity });
    if (wasOpen && !frame.open) this.onSilence?.();
    if (this.active) this.scheduleSample();
  };

  stop(): void {
    this.setActive(false);
    this.source?.disconnect();
    this.source = null;
    this.analyser?.disconnect();
    this.analyser = null;
    const context = this.context;
    this.context = null;
    if (context && context.state !== 'closed') void context.close().catch(() => undefined);
  }
}
