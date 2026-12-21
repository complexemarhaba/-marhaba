// In-page alert sounds. Browsers keep audio blocked until the visitor touches the
// page, so one shared AudioContext is unlocked on the first tap and then reused.

let ctx: AudioContext | null = null;
const listeners = new Set<(ready: boolean) => void>();

export function isSoundReady(): boolean {
  return ctx?.state === 'running';
}

function notifyListeners() {
  listeners.forEach((listener) => listener(isSoundReady()));
}

export function onSoundReadyChange(listener: (ready: boolean) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Must be called from a tap or key press. */
export function unlockSound(): void {
  try {
    if (!ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      ctx = new AudioCtx();
      ctx.onstatechange = notifyListeners;
    }
    if (ctx.state !== 'running') {
      ctx.resume().then(notifyListeners, () => undefined);
    }
  } catch {
    // Sound is optional: the on-screen alert still appears.
  }
}

/** Unlocks sound on every tap, because phones suspend it again in the background. */
export function installSoundUnlock(): () => void {
  const events = ['pointerup', 'touchend', 'click', 'keydown'] as const;
  events.forEach((name) => window.addEventListener(name, unlockSound, { passive: true }));
  return () => events.forEach((name) => window.removeEventListener(name, unlockSound));
}

function playNotes(notes: number[], volume: number) {
  if (!ctx || ctx.state !== 'running') return;
  const start = ctx.currentTime + 0.02;
  notes.forEach((frequency, index) => {
    if (!ctx) return;
    const at = start + index * 0.2;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequency, at);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.19);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(at);
    osc.stop(at + 0.2);
  });
}

export function playNewOrderSound() {
  playNotes([784, 1047, 784, 1047, 1319], 0.5);
}

export function playStatusSound() {
  playNotes([660, 880], 0.3);
}
