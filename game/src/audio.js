// audio.js — tiny WebAudio sound effects, synthesised, no audio files.
// Every sound is a few oscillators with an envelope; failures are silent.

let ctx = null;
let enabled = true;
let unlocked = false; // browsers only allow audio after a real user gesture
if (typeof window !== "undefined") {
  const unlock = () => { unlocked = true; };
  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });
}

export function setSoundEnabled(on) {
  enabled = on;
}

export function soundEnabled() {
  return enabled;
}

function ensureContext() {
  if (!enabled || !unlocked) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, start, dur, type = "sine", gain = 0.12) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(start, dur, gain = 0.05) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + start;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 900;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0, 0.07, "triangle", 0.06); },
  examine() { tone(520, 0, 0.1, "sine", 0.07); tone(780, 0.06, 0.12, "sine", 0.05); },
  pickup() { tone(740, 0, 0.1, "triangle", 0.1); tone(1108, 0.08, 0.16, "triangle", 0.1); },
  wrong() { tone(196, 0, 0.22, "sawtooth", 0.05); tone(185, 0.05, 0.26, "sawtooth", 0.04); },
  clunk() { noiseBurst(0, 0.12, 0.12); tone(120, 0, 0.2, "sine", 0.14); },
  screw() { noiseBurst(0, 0.3, 0.04); tone(340, 0, 0.3, "square", 0.025); },
  chime() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.5, "sine", 0.1)); },
  keypad() { tone(880, 0, 0.08, "square", 0.045); },
  dial() { tone(440, 0, 0.06, "triangle", 0.08); noiseBurst(0.02, 0.05, 0.05); },
  book() { noiseBurst(0, 0.18, 0.07); tone(300, 0.03, 0.12, "triangle", 0.05); },
  unlock() { noiseBurst(0, 0.08, 0.1); tone(392, 0.05, 0.16, "triangle", 0.1); tone(587, 0.16, 0.3, "triangle", 0.1); },
  win() { [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.16, 0.7, "sine", 0.11)); },
};
