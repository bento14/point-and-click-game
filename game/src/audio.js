// audio.js — every sound is synthesized with WebAudio, so the game ships
// no audio files and makes no network request. Sounds only start after the
// player's first click, when the browser allows audio.

let audioCtx = null;

export function ensureAudio() {
  if (!audioCtx) {
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctor();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') void audioCtx.resume();
}

function tone(freq, duration, type, volume, delay = 0, slideTo = null) {
  if (!audioCtx) return;
  const start = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

export function playClick() {
  tone(620, 0.07, 'triangle', 0.12);
}

export function playPickup() {
  tone(523, 0.12, 'sine', 0.16);
  tone(784, 0.18, 'sine', 0.16, 0.09);
}

export function playChime() {
  tone(659, 0.16, 'sine', 0.14);
  tone(880, 0.2, 'sine', 0.14, 0.1);
  tone(1175, 0.28, 'sine', 0.12, 0.2);
}

export function playSnore() {
  tone(140, 0.5, 'sawtooth', 0.05, 0, 90);
  tone(110, 0.5, 'sawtooth', 0.04, 0.55, 80);
}

export function playBakeChord() {
  tone(392, 0.5, 'triangle', 0.14);
  tone(494, 0.5, 'triangle', 0.14, 0.12);
  tone(587, 0.7, 'triangle', 0.14, 0.24);
}

export function playStep() {
  tone(180, 0.05, 'sine', 0.05);
}
