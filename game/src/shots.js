// WISP — Don't Finish the Word.
// shots.js: the deterministic states behind the screenshots. Opening the
// game with ?shot=start, ?shot=play, ?shot=challenge or ?shot=end (and an
// optional ?seed= number) puts it in a fixed, readable state, so the
// screenshots the entry is judged on are real renders of the game itself.

import { DIFFICULTIES } from './config.js';
import { createGame, playLetter, startGame } from './game.js';
import { buildTrie } from './trie.js';
import { WORDS } from './words.js';

// Read the shot and seed from the page's URL. Returns null when no shot
// was asked for, so normal play is untouched.
export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number(params.get('seed') || '7');
  return { shot, seed: Number.isFinite(seed) ? seed : 7 };
}

// Build a game already posed in the requested shot. The moves are played
// through the real game functions, so every tile, meter and log line on
// screen is exactly what a player would see.
export function gameForShot(shot, seed) {
  const trie = buildTrie(WORDS);
  const difficulty = DIFFICULTIES.mischief;
  const game = createGame(trie, difficulty, seed);

  if (shot === 'start') {
    game.screen = 'title';
    game.message = '';
    return game;
  }

  startGame(game);
  // Shots pose the state at once: never leave a Wisp timer running.
  if (game.wispTimer !== null) {
    clearTimeout(game.wispTimer);
    game.wispTimer = null;
  }

  if (shot === 'play') {
    // A round in full swing: S-T-R-A, two words left, your move.
    playLetter(game, 'S', 'you');
    playLetter(game, 'T', 'wisp');
    playLetter(game, 'R', 'you');
    playLetter(game, 'A', 'wisp');
    return game;
  }

  if (shot === 'challenge') {
    // The Wisp has just bluffed with Q: zero words left, CHALLENGE armed.
    playLetter(game, 'S', 'you');
    playLetter(game, 'T', 'wisp');
    playLetter(game, 'R', 'you');
    playLetter(game, 'A', 'wisp');
    // The bluff is the Wisp's move even though the turn just passed to you.
    game.turn = 'wisp';
    playLetter(game, 'Q', 'wisp');
    return game;
  }

  if (shot === 'end') {
    // A finished match: you beat the Wisp 5–2, with a best streak of 3.
    game.screen = 'gameOver';
    game.gameWinner = 'you';
    game.wins = 5;
    game.losses = 2;
    game.bestStreak = 3;
    game.streak = 3;
    game.longestFragment = 7;
    game.lettersPlayed = 41;
    game.youGhost = 2;
    game.wispGhost = 5;
    game.fragment = 'STRANGE';
    game.round = 7;
    return game;
  }

  // Unknown shot name: fall back to the title screen.
  game.screen = 'title';
  return game;
}
