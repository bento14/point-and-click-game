// audio.js — every sound in the game, synthesized with WebAudio. No sound files, no
// network: a tiny helper builds short tones and sweeps on the fly. Sound starts only
// after the player's first click or key press, as browsers require.

let audioCtx = null;
let muted = false;

export function ensureAudio() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

// One note: a sine or triangle tone that fades out over `duration` seconds.
function note(freq, duration, type, volume, when = 0) {
  if (!audioCtx || muted) return;
  const t0 = audioCtx.currentTime + when;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

// A quick downward sweep — the sound of a footstep on wooden boards.
function footstep() {
  if (!audioCtx || muted) return;
  const t0 = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(140, t0);
  osc.frequency.exponentialRampToValueAtTime(70, t0 + 0.09);
  gain.gain.setValueAtTime(0.12, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.1);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(t0);
  osc.stop(t0 + 0.12);
}

export const SOUNDS = {
  click() { note(660, 0.07, 'triangle', 0.12); },
  pickup() { note(523, 0.12, 'sine', 0.16); note(784, 0.18, 'sine', 0.16, 0.09); },
  talk() { note(392, 0.1, 'triangle', 0.1); note(494, 0.1, 'triangle', 0.1, 0.08); },
  unlock() { note(220, 0.25, 'sawtooth', 0.07); note(330, 0.3, 'sawtooth', 0.07, 0.18); },
  pour() { note(300, 0.4, 'sine', 0.1); note(240, 0.4, 'sine', 0.08, 0.15); },
  error() { note(180, 0.2, 'square', 0.06); },
  step() { footstep(); },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => note(f, 0.5, 'sine', 0.16, i * 0.14));
  },
};

export function playSound(name) {
  ensureAudio();
  const fn = SOUNDS[name];
  if (fn) fn();
}
