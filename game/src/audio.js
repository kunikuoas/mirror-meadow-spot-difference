// Tiny original chimes made with WebAudio oscillators — no audio files, no network.
// The context is created on the first user gesture, as browsers require.

let context = null;
let enabled = true;

function ensureContext() {
  if (context === null) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

function tone(freq, start, length, type, gain) {
  const ctx = ensureContext();
  if (!ctx || !enabled) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ctx.currentTime + start;
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

export function setSoundEnabled(value) {
  enabled = value;
  return enabled;
}

export function playFound(combo) {
  const base = 660 + Math.min(combo, 6) * 60;
  tone(base, 0, 0.22, "sine", 0.16);
  tone(base * 1.5, 0.09, 0.3, "sine", 0.14);
}

export function playMiss() {
  tone(196, 0, 0.25, "triangle", 0.12);
  tone(147, 0.1, 0.3, "triangle", 0.1);
}

export function playHint() {
  tone(880, 0, 0.18, "sine", 0.1);
  tone(1175, 0.12, 0.24, "sine", 0.09);
}

export function playComplete() {
  [523, 659, 784, 1047].forEach((freq, i) => tone(freq, i * 0.13, 0.42, "sine", 0.15));
  tone(1319, 0.56, 0.6, "sine", 0.12);
}
