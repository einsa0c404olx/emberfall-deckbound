// Emberfall Deckbound — generated WebAudio sound, no audio files.
// Browsers require a user gesture before audio starts, so the context
// is created lazily on the first click or key press.

let context = null;
let muted = false;

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

function tone(freq, start, length, type, gainValue, slideTo) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + length);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainValue, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export function playSound(name) {
  if (muted) return;
  switch (name) {
    case "card":
      tone(520, 0, 0.12, "triangle", 0.08, 760);
      break;
    case "hit":
      tone(190, 0, 0.18, "sawtooth", 0.11, 70);
      tone(90, 0, 0.22, "square", 0.06, 45);
      break;
    case "block":
      tone(300, 0, 0.16, "sine", 0.1, 210);
      tone(620, 0.02, 0.12, "triangle", 0.05);
      break;
    case "hurt":
      tone(150, 0, 0.28, "sawtooth", 0.12, 60);
      break;
    case "burn":
      tone(880, 0, 0.3, "sawtooth", 0.035, 240);
      tone(1320, 0.05, 0.22, "triangle", 0.03, 420);
      break;
    case "heal":
      tone(523, 0, 0.22, "sine", 0.07);
      tone(659, 0.1, 0.22, "sine", 0.07);
      tone(784, 0.2, 0.34, "sine", 0.07);
      break;
    case "gold":
      tone(988, 0, 0.12, "square", 0.035);
      tone(1319, 0.08, 0.2, "square", 0.035);
      break;
    case "win":
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.42, "triangle", 0.09));
      break;
    case "lose":
      [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.2, 0.5, "triangle", 0.09));
      break;
    case "click":
      tone(700, 0, 0.07, "triangle", 0.045, 900);
      break;
    default:
      tone(440, 0, 0.1, "sine", 0.05);
  }
}
