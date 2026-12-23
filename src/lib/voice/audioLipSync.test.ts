import { describe, expect, it } from 'vitest';
import { lipSyncFrameFromSamples } from './audioLipSync';

describe('Realtime audio lip sync', () => {
  it('keeps the mouth closed for digital silence', () => {
    const frame = lipSyncFrameFromSamples(new Uint8Array(256).fill(128));
    expect(frame.open).toBe(false);
    expect(frame.intensity).toBe(0);
  });

  it('opens the mouth proportionally to real audio energy', () => {
    const samples = new Uint8Array(256);
    samples.forEach((_, index) => { samples[index] = index % 2 ? 190 : 66; });
    const frame = lipSyncFrameFromSamples(samples);
    expect(frame.open).toBe(true);
    expect(frame.intensity).toBeGreaterThan(0.5);
    expect(frame.intensity).toBeLessThanOrEqual(1);
  });

  it('closes progressively after speech instead of flickering', () => {
    const silence = new Uint8Array(256).fill(128);
    const frame = lipSyncFrameFromSamples(silence, 0.8);
    expect(frame.open).toBe(true);
    expect(frame.intensity).toBeGreaterThan(0);
    expect(frame.intensity).toBeLessThan(0.8);
  });

  it.each([30, 60, 120])('closes in 100 ms of silence at %i Hz', hz => {
    const silence = new Uint8Array(512).fill(128);
    let frame = { open: true, intensity: 1 };
    for (let i = 0; i < hz / 10; i++) {
      frame = lipSyncFrameFromSamples(silence, frame.intensity, 1000 / hz);
    }
    expect(frame.open).toBe(false);
    expect(frame.intensity).toBeCloseTo(Math.exp(-100 / 28), 5);
  });
});
