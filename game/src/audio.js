// audio.js — tiny synthesized sound effects, no audio files needed.
// One clear job: turn game events into short WebAudio blips.

let audioContext = null;

function context() {
  if (typeof window === 'undefined') return null;
  try {
    if (!audioContext) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      audioContext = new Ctor();
    }
    if (audioContext.state === 'suspended') void audioContext.resume();
    return audioContext;
  } catch (err) {
    return null;
  }
}

function tone(freq, startAt, length, type, volume) {
  const ctx = context();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, ctx.currentTime + startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startAt + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + startAt);
    osc.stop(ctx.currentTime + startAt + length + 0.02);
  } catch (err) {
    // Sound is garnish; a failure here must never break the game.
  }
}

// A soft splash: several quick descending notes.
function waterSound() {
  for (let i = 0; i < 5; i += 1) {
    tone(520 - i * 70, i * 0.05, 0.09, 'sine', 0.08);
  }
}

export function playSound(name) {
  if (name === 'plant') {
    tone(330, 0, 0.12, 'triangle', 0.12);
    tone(440, 0.08, 0.14, 'triangle', 0.1);
  } else if (name === 'water') {
    waterSound();
  } else if (name === 'harvest') {
    tone(523, 0, 0.1, 'triangle', 0.12);
    tone(659, 0.09, 0.1, 'triangle', 0.12);
    tone(784, 0.18, 0.16, 'triangle', 0.12);
  } else if (name === 'coin') {
    tone(988, 0, 0.1, 'sine', 0.12);
    tone(1319, 0.08, 0.18, 'sine', 0.1);
  } else if (name === 'weed') {
    tone(220, 0, 0.08, 'sawtooth', 0.05);
    tone(180, 0.07, 0.1, 'sawtooth', 0.05);
  } else if (name === 'error') {
    tone(140, 0, 0.15, 'square', 0.05);
  } else if (name === 'day') {
    tone(392, 0, 0.12, 'triangle', 0.1);
    tone(523, 0.1, 0.2, 'triangle', 0.1);
  }
}
