// WISP — Don't Finish the Word.
// sound.js: every sound the game makes, synthesized with WebAudio — no
// audio files, no network. A context is created on the first user gesture,
// and every function is silent when the game is muted or the browser
// refuses audio.

let context = null;

function audio() {
  if (context === null) {
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      context = new Ctor();
    } catch {
      context = false;
    }
  }
  return context || null;
}

// One short tone: an oscillator that fades out so clicks never stack.
function tone(muted, frequency, seconds, type, volume, when = 0) {
  if (muted) return;
  const ctx = audio();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  } catch {
    // Audio is decoration: a failure here must never break the game.
  }
}

// A soft blip for the player's own letter.
export function soundLetterYou(muted) {
  tone(muted, 660, 0.12, 'sine', 0.12);
}

// A lower, breathier blip for the Wisp's letter.
export function soundLetterWisp(muted) {
  tone(muted, 330, 0.18, 'triangle', 0.1);
  tone(muted, 495, 0.14, 'sine', 0.06, 0.05);
}

// A rising chime when a round is won.
export function soundWin(muted) {
  tone(muted, 523, 0.16, 'sine', 0.12);
  tone(muted, 659, 0.16, 'sine', 0.12, 0.09);
  tone(muted, 784, 0.3, 'sine', 0.12, 0.18);
}

// A low slide when a round is lost.
export function soundLose(muted) {
  tone(muted, 220, 0.35, 'sawtooth', 0.05);
  tone(muted, 147, 0.5, 'sawtooth', 0.05, 0.12);
}

// A short drum-thump for a challenge.
export function soundChallenge(muted) {
  tone(muted, 98, 0.2, 'square', 0.08);
  tone(muted, 196, 0.12, 'sine', 0.08, 0.06);
}

// A shimmer for the séance whisper.
export function soundSeance(muted) {
  tone(muted, 880, 0.25, 'sine', 0.07);
  tone(muted, 1175, 0.35, 'sine', 0.05, 0.1);
}

// A tick for buttons and card picks.
export function soundClick(muted) {
  tone(muted, 440, 0.06, 'sine', 0.06);
}
