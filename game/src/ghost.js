// WISP — Don't Finish the Word.
// ghost.js: the Wisp's brain. Given the fragment and the trie, it picks
// the Wisp's next letter. Three minds, one per difficulty, all built on
// the same idea: never finish a word yourself if you can help it, and
// leave the human as few words to hide in as you can.

import {
  completions,
  continuingLetters,
  longestCompletion,
  safeLetters,
} from './trie.js';

// A move is { letter, bluff } — bluff means the letter starts no word and
// only wins if the human fails to challenge it.
export function chooseWispMove(trie, fragment, difficulty, rng) {
  const continuing = continuingLetters(trie, fragment);
  const safe = safeLetters(trie, fragment);

  // No safe letter at all: every continuation finishes a word. Bluffing is
  // the only escape — a bluff letter wins unless the human challenges it.
  if (safe.length === 0) {
    const bluffLetter = pickBluffLetter(continuing, rng);
    if (bluffLetter) return { letter: bluffLetter, bluff: true };
    // Nowhere to hide and nothing to bluff with: say the word and lose.
    return { letter: continuing[0], bluff: false };
  }

  // Sometimes the Wisp bluffs on purpose, hoping the human misses it.
  if (difficulty.bluff > 0 && rng() < difficulty.bluff) {
    const bluffLetter = pickBluffLetter(continuing, rng);
    if (bluffLetter) return { letter: bluffLetter, bluff: true };
  }

  // A friendly Wisp plays any safe letter. A tricky one squeezes: it takes
  // the safe letter that leaves the fewest words to hide in, and among
  // those, the one whose longest word runs furthest away.
  if (!difficulty.squeeze) {
    return { letter: safe[Math.floor(rng() * safe.length)], bluff: false };
  }
  let best = null;
  let bestCount = Infinity;
  let bestLongest = -1;
  for (const letter of safe) {
    const next = fragment + letter;
    const count = completions(trie, next);
    const longest = longestCompletion(trie, next);
    const longestLen = longest ? longest.length : 0;
    if (count < bestCount || (count === bestCount && longestLen > bestLongest)) {
      best = letter;
      bestCount = count;
      bestLongest = longestLen;
    }
  }
  return { letter: best, bluff: false };
}

// Should the Wisp challenge a bluff the human just played? The odds are
// the difficulty's challenge rate; an elder Wisp almost always spots one.
export function wispChallenges(difficulty, rng) {
  return rng() < difficulty.challenge;
}

// A bluff letter is any letter that does not continue the fragment.
function pickBluffLetter(continuing, rng) {
  const bluffs = [];
  for (let code = 65; code <= 90; code += 1) {
    const letter = String.fromCharCode(code);
    if (!continuing.includes(letter)) bluffs.push(letter);
  }
  if (bluffs.length === 0) return null;
  return bluffs[Math.floor(rng() * bluffs.length)];
}
