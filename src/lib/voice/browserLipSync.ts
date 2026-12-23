// SpeechSynthesis exposes word boundaries on some voices, but no PCM samples.
// Estimate the movement inside each word, re-anchoring to the voice when possible.
export function createBrowserLipSync(
  phrase: string,
  rate: number,
  emit: (open: boolean, intensity: number) => void,
) {
  const words = Array.from(phrase.matchAll(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu));
  const speed = Math.max(0.5, Math.min(2, rate));
  let timer: ReturnType<typeof setTimeout> | undefined;
  let wordIndex = 0;
  let beat = 0;
  let hasWordBoundaries = false;
  let paused = false;
  let waiting = false;
  let intensity = 0;

  function close() {
    clearTimeout(timer);
    intensity = 0;
    emit(false, 0);
  }

  function playBeat() {
    clearTimeout(timer);
    const word = words[wordIndex];
    if (paused || waiting || !word) return;
    const vowels = word[0].normalize('NFD').replace(/\p{M}/gu, '').match(/[aeiouyœ]+/gi);
    const beats = Math.max(1, vowels?.length ?? 0);
    const duration = Math.max(125, Math.min(220, (85 + word[0].length * 51) / beats)) / speed;
    const vowel = vowels?.[beat] ?? '';
    const peak = /a/i.test(vowel) ? 0.88 : /[ou]/i.test(vowel) ? 0.48 : 0.65;
    const from = intensity || peak * 0.3;
    const started = performance.now();
    const animate = () => {
      // Start promptly, then ease the jaw back down before the next beat.
      const progress = (performance.now() - started) / (duration * 0.82);
      if (progress < 1) {
        intensity = progress < 0.3
          ? from + (peak - from) * progress / 0.3
          : peak * (1 - progress) / 0.7;
        emit(true, intensity);
        if (!paused && !waiting) timer = setTimeout(animate, 16);
        return;
      }
      close();
      if (++beat < beats) {
        timer = setTimeout(playBeat, duration * 0.18);
        return;
      }
      // Once the engine sends words, never predict the next one across a pause.
      if (hasWordBoundaries || wordIndex + 1 >= words.length) {
        waiting = true;
        return;
      }
      const gap = phrase.slice(word.index! + word[0].length, words[wordIndex + 1].index);
      const pause = /[.!?…]/.test(gap) ? 320 : /[,;:]/.test(gap) ? 145 : 0;
      wordIndex++;
      beat = 0;
      timer = setTimeout(playBeat, duration * 0.18 + pause / speed);
    };
    animate();
  }

  return {
    start: playBeat,
    boundary(event: SpeechSynthesisEvent) {
      if (paused || (hasWordBoundaries && event.name === 'sentence')) return;
      const index = words.findIndex(word => word.index! + word[0].length > event.charIndex);
      if (index < 0) {
        waiting = true;
        close();
        return;
      }
      if (event.name !== 'sentence') hasWordBoundaries = true;
      wordIndex = index;
      beat = 0;
      waiting = false;
      playBeat();
    },
    pause() {
      paused = true;
      close();
    },
    resume() {
      if (!paused) return;
      paused = false;
      playBeat();
    },
    stop() {
      waiting = true;
      close();
    },
  };
}
