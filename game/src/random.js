// WISP — Don't Finish the Word.
// random.js: one small seeded random generator, so a game played from a
// screenshot link (?seed=…) always unfolds the same way, and so the wisp's
// choices stay fair without reaching for anything outside this file.

// mulberry32: a tiny, fast seeded generator with a full 32-bit period.
export function makeRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  return function next() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A random integer from 0 up to (but not including) n.
export function randomInt(rng, n) {
  return Math.floor(rng() * n);
}

// One random item from an array, or null when it is empty.
export function randomPick(rng, items) {
  if (items.length === 0) return null;
  return items[randomInt(rng, items.length)];
}

// A shuffled copy of an array, using the seeded generator.
export function shuffled(rng, items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomInt(rng, i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}
