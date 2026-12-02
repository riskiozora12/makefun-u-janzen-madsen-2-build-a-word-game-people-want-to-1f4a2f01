// WISP — Don't Finish the Word.
// main.js: the boot file. It builds the word trie, opens either a normal
// game or a posed screenshot state, wires the buttons and the keyboard,
// and turns each state change into the right sound.

import { DIFFICULTIES } from './config.js';
import {
  challenge,
  createGame,
  nextRound,
  playLetter,
  seance,
  startGame,
} from './game.js';
import { buildStatic, renderAll, WISP_SVG } from './render.js';
import { gameForShot, shotFromUrl } from './shots.js';
import {
  soundChallenge,
  soundClick,
  soundLose,
  soundLetterWisp,
  soundLetterYou,
  soundSeance,
  soundWin,
} from './sound.js';
import { buildTrie } from './trie.js';
import { WORDS } from './words.js';

const trie = buildTrie(WORDS);
const requested = shotFromUrl();
const game = requested
  ? gameForShot(requested.shot, requested.seed)
  : createGame(trie, DIFFICULTIES.pip, (Date.now() % 2147483647) + 1);

// Exposed for the maker's own play-tests (and nothing else): the live game.
window.__game = game;

// The mascot appears on the title screen and beside the fragment.
for (const slot of document.querySelectorAll('.wisp-mascot')) {
  slot.innerHTML = WISP_SVG;
}

// What the last rendered state looked like, so a change can ring once.
let prev = snapshot(game);

game.onChange = (current) => {
  ringForChange(prev, current);
  prev = snapshot(current);
  renderAll(current);
};

buildStatic(
  (key) => {
    game.difficulty = DIFFICULTIES[key];
    soundClick(game.muted);
    renderAll(game);
  },
  (letter) => {
    if (game.screen !== 'play' || game.turn !== 'you') return;
    playLetter(game, letter, 'you');
  },
  () => {
    if (game.screen !== 'play') return;
    soundChallenge(game.muted);
    challenge(game);
  },
  () => {
    if (game.screen !== 'play') return;
    soundSeance(game.muted);
    seance(game);
  },
  () => {
    soundClick(game.muted);
    nextRound(game);
  },
  () => {
    soundClick(game.muted);
    startGame(game);
  },
  () => {
    soundClick(game.muted);
    startGame(game);
  },
  () => {
    game.muted = !game.muted;
    renderAll(game);
  },
);

window.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const key = event.key.toUpperCase();
  if (game.screen === 'play' && game.turn === 'you' && /^[A-Z]$/.test(key)) {
    playLetter(game, key, 'you');
    return;
  }
  if (key === 'ENTER') {
    if (game.screen === 'roundEnd') nextRound(game);
    else if (game.screen === 'gameOver') startGame(game);
    else if (game.screen === 'title') startGame(game);
  }
});

renderAll(game);

// ---- change sounds: one ring per real change, never twice ----

function snapshot(g) {
  return {
    screen: g.screen,
    fragment: g.fragment,
    turn: g.turn,
    roundLoser: g.roundLoser,
    gameWinner: g.gameWinner,
    logLength: g.log.length,
  };
}

function ringForChange(before, after) {
  if (after.fragment.length > before.fragment.length) {
    const last = after.log[after.log.length - 1];
    if (last && last.who === 'you') soundLetterYou(after.muted);
    else if (last && last.who === 'wisp') soundLetterWisp(after.muted);
    return;
  }
  if (after.screen === 'roundEnd' && before.screen !== 'roundEnd') {
    if (after.roundLoser === 'you') soundLose(after.muted);
    else soundWin(after.muted);
    return;
  }
  if (after.screen === 'gameOver' && before.screen !== 'gameOver') {
    if (after.gameWinner === 'you') soundWin(after.muted);
    else soundLose(after.muted);
  }
}
