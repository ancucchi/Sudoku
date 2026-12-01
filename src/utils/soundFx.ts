let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  durationSec: number,
  type: OscillatorType,
  gainPeak: number,
  delaySec = 0
) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Ignore audio context blocks in restricted environments
  }
}

export function playValidMoveSound(muted: boolean) {
  if (muted) return;
  playTone(587.33, 0.11, 'sine', 0.055);
  playTone(880, 0.14, 'sine', 0.04, 0.05);
}

export function playInvalidMoveSound(muted: boolean) {
  if (muted) return;
  playTone(196, 0.16, 'triangle', 0.06);
  playTone(155.56, 0.2, 'triangle', 0.05, 0.07);
}

export function playVictorySound(muted: boolean) {
  if (muted) return;
  playTone(523.25, 0.18, 'sine', 0.06, 0);
  playTone(659.25, 0.18, 'sine', 0.06, 0.09);
  playTone(783.99, 0.22, 'sine', 0.06, 0.18);
  playTone(1046.5, 0.36, 'sine', 0.07, 0.28);
}
