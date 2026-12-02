// WISP — Don't Finish the Word.
// game.js: the game's state machine. It owns the fragment, whose turn it
// is, the GHOST letters, the score and the bluff. Rendering lives in
// render.js; this file only decides what happens when a letter is played,
// a bluff is challenged, or the Wisp whispers a hint.

import { GHOST_LETTERS, MIN_WORD_LEN, SEANCE_PER_ROUND } from './config.js';
import { chooseWispMove, wispChallenges } from './ghost.js';
import { makeRandom } from './random.js';
import { completions, isPrefix, isWord, safeLetters } from './trie.js';

// A fresh game, waiting on the title screen.
export function createGame(trie, difficulty, seed) {
  return {
    trie,
    difficulty,
    rng: makeRandom(seed),
    screen: 'title',
    fragment: '',
    turn: 'you',
    round: 1,
    roundStarter: 'you',
    youGhost: 0,
    wispGhost: 0,
    wins: 0,
    losses: 0,
    streak: 0,
    bestStreak: 0,
    longestFragment: 0,
    lettersPlayed: 0,
    seanceLeft: SEANCE_PER_ROUND,
    log: [],
    message: '',
    bluff: null,
    roundLoser: null,
    roundReason: '',
    gameWinner: null,
    muted: false,
    wispTimer: null,
    onChange: null,
  };
}

// Start a new match: everything back to zero, round one begins.
export function startGame(game) {
  cancelWisp(game);
  game.screen = 'play';
  game.fragment = '';
  game.round = 1;
  game.roundStarter = 'you';
  game.youGhost = 0;
  game.wispGhost = 0;
  game.wins = 0;
  game.losses = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.longestFragment = 0;
  game.lettersPlayed = 0;
  game.log = [];
  game.gameWinner = null;
  game.roundLoser = null;
  game.roundReason = '';
  startRound(game);
  emit(game);
}

// Begin one round: an empty fragment, a fresh séance, and the starter's turn.
export function startRound(game) {
  game.fragment = '';
  game.bluff = null;
  game.seanceLeft = SEANCE_PER_ROUND;
  game.turn = game.roundStarter;
  game.log.push({ who: 'round', text: `Round ${game.round}` });
  game.message =
    game.turn === 'you'
      ? 'Your move — add the first letter.'
      : 'The Wisp starts this round…';
  if (game.turn === 'wisp') scheduleWisp(game);
}

// The one way a letter enters the fragment, for either side.
export function playLetter(game, letter, who) {
  if (game.screen !== 'play' || game.turn !== who) return;
  cancelWisp(game);

  // A bluff is standing and it is not yours: playing a letter instead of
  // challenging means you walked straight past it.
  if (game.bluff && game.bluff.by !== who) {
    logMove(game, who, letter);
    endRound(
      game,
      who,
      `You missed the bluff! “${game.fragment}” starts no word.`,
    );
    emit(game);
    return;
  }

  game.fragment += letter;
  game.lettersPlayed += 1;
  if (game.fragment.length > game.longestFragment) {
    game.longestFragment = game.fragment.length;
  }
  logMove(game, who, letter);

  // Completing a real word loses the round on the spot.
  if (game.fragment.length >= MIN_WORD_LEN && isWord(game.trie, game.fragment)) {
    const name = who === 'you' ? 'You' : 'The Wisp';
    endRound(game, who, `${name} said the word “${game.fragment}”!`);
    emit(game);
    return;
  }

  // A letter that starts no word is a bluff. The game does not call it
  // out — the meter dropping to zero is the only tell.
  if (!isPrefix(game.trie, game.fragment)) {
    game.bluff = { by: who };
    game.turn = who === 'you' ? 'wisp' : 'you';
    game.message =
      who === 'you'
        ? 'Hmm… that starts no word. Will the Wisp notice?'
        : 'Hmm… that starts no word. Challenge it — or play on?';
    if (game.turn === 'wisp') scheduleWisp(game);
    emit(game);
    return;
  }

  game.bluff = null;
  game.turn = who === 'you' ? 'wisp' : 'you';
  game.message =
    game.turn === 'you'
      ? 'Your move — add a letter.'
      : 'The Wisp is thinking…';
  if (game.turn === 'wisp') scheduleWisp(game);
  emit(game);
}

// Challenge the Wisp's last letter. Only legal on your turn, right after
// the Wisp played. A true bluff wins you the round; a false one costs it.
export function challenge(game) {
  if (game.screen !== 'play' || game.turn !== 'you') return;
  if (!game.bluff || game.bluff.by !== 'wisp') return;
  cancelWisp(game);
  endRound(
    game,
    'wisp',
    `You caught the bluff! “${game.fragment}” starts no word.`,
  );
  emit(game);
}

// Ask the Wisp to whisper a safe letter. Once per round, on your turn.
export function seance(game) {
  if (game.screen !== 'play' || game.turn !== 'you') return null;
  if (game.seanceLeft <= 0 || game.bluff) return null;
  game.seanceLeft -= 1;
  const safe = safeLetters(game.trie, game.fragment);
  if (safe.length === 0) {
    game.message = 'The Wisp whispers: no safe letter left — bluff, or say the word.';
    emit(game);
    return null;
  }
  const letter = safe[Math.floor(game.rng() * safe.length)];
  game.message = `The Wisp whispers: try “${letter}”.`;
  game.log.push({ who: 'seance', text: `Séance whispered “${letter}”` });
  emit(game);
  return letter;
}

// Move on to the next round after a round-end screen.
export function nextRound(game) {
  if (game.screen !== 'roundEnd') return;
  game.round += 1;
  game.roundStarter = game.round % 2 === 1 ? 'you' : 'wisp';
  game.roundLoser = null;
  game.roundReason = '';
  game.screen = 'play';
  startRound(game);
  emit(game);
}

// How many words the fragment could still become — the meter's number.
export function wordsLeft(game) {
  if (game.fragment === '') return game.trie.wordsBelow;
  return completions(game.trie, game.fragment);
}

// Is the CHALLENGE button live right now?
export function canChallenge(game) {
  return (
    game.screen === 'play' &&
    game.turn === 'you' &&
    game.bluff !== null &&
    game.bluff.by === 'wisp'
  );
}

// Is the SÉANCE button live right now?
export function canSeance(game) {
  return (
    game.screen === 'play' &&
    game.turn === 'you' &&
    game.seanceLeft > 0 &&
    game.bluff === null
  );
}

// ---- the Wisp's turn, and the end of a round ----

function scheduleWisp(game) {
  cancelWisp(game);
  game.wispTimer = setTimeout(() => {
    game.wispTimer = null;
    wispTakeTurn(game);
  }, 650);
}

function cancelWisp(game) {
  if (game.wispTimer !== null) {
    clearTimeout(game.wispTimer);
    game.wispTimer = null;
  }
}

function wispTakeTurn(game) {
  if (game.screen !== 'play' || game.turn !== 'wisp') return;

  // You bluffed: the Wisp either calls it out or walks into it.
  if (game.bluff && game.bluff.by === 'you') {
    if (wispChallenges(game.difficulty, game.rng)) {
      endRound(game, 'you', `The Wisp caught your bluff! “${game.fragment}” starts no word.`);
    } else {
      const letter = String.fromCharCode(65 + Math.floor(game.rng() * 26));
      logMove(game, 'wisp', letter);
      endRound(game, 'wisp', `The Wisp missed your bluff! “${game.fragment}” starts no word.`);
    }
    emit(game);
    return;
  }

  const move = chooseWispMove(game.trie, game.fragment, game.difficulty, game.rng);
  playLetter(game, move.letter, 'wisp');
}

function endRound(game, loser, reason) {
  cancelWisp(game);
  game.roundLoser = loser;
  game.roundReason = reason;
  if (loser === 'you') {
    game.youGhost += 1;
    game.losses += 1;
    game.streak = 0;
  } else {
    game.wispGhost += 1;
    game.wins += 1;
    game.streak += 1;
    if (game.streak > game.bestStreak) game.bestStreak = game.streak;
  }
  const youDone = game.youGhost >= GHOST_LETTERS.length;
  const wispDone = game.wispGhost >= GHOST_LETTERS.length;
  if (youDone || wispDone) {
    game.gameWinner = youDone ? 'wisp' : 'you';
    game.screen = 'gameOver';
  } else {
    game.screen = 'roundEnd';
  }
}

function logMove(game, who, letter) {
  game.log.push({ who, letter });
}

function emit(game) {
  if (typeof game.onChange === 'function') game.onChange(game);
}
