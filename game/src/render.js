// WISP — Don't Finish the Word.
// render.js: everything the player sees. It never changes the game — it
// only reads the state from game.js and paints it into the page: the
// fragment tiles, the words-left meter, the GHOST trackers, the letter
// board, the move log and the title, round-end and game-over screens.

import { ALPHABET, DIFFICULTIES, GHOST_LETTERS, MAX_WORD_LEN, RULES } from './config.js';
import { canChallenge, canSeance, wordsLeft } from './game.js';

// Build the static parts of the page once: the rules list, the difficulty
// cards and the letter board. Called from main.js at boot.
export function buildStatic(onDifficulty, onLetter, onChallenge, onSeance, onNext, onAgain, onPlay, onMute) {
  const rulesList = document.getElementById('rules-list');
  for (const rule of RULES) {
    const item = document.createElement('li');
    const head = document.createElement('strong');
    head.textContent = rule.head;
    const body = document.createElement('span');
    body.textContent = ' — ' + rule.body;
    item.append(head, body);
    rulesList.append(item);
  }

  const cards = document.getElementById('difficulty-cards');
  for (const key of Object.keys(DIFFICULTIES)) {
    const d = DIFFICULTIES[key];
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'diff-card';
    card.dataset.difficulty = key;
    const name = document.createElement('span');
    name.className = 'diff-name';
    name.textContent = d.name;
    const title = document.createElement('span');
    title.className = 'diff-title';
    title.textContent = d.title;
    const blurb = document.createElement('span');
    blurb.className = 'diff-blurb';
    blurb.textContent = d.blurb;
    card.append(name, title, blurb);
    card.addEventListener('click', () => onDifficulty(key));
    cards.append(card);
  }

  const board = document.getElementById('letter-board');
  for (const letter of ALPHABET) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'letter-key';
    button.dataset.letter = letter;
    button.textContent = letter;
    button.addEventListener('click', () => onLetter(letter));
    board.append(button);
  }

  document.getElementById('challenge-btn').addEventListener('click', onChallenge);
  document.getElementById('seance-btn').addEventListener('click', onSeance);
  document.getElementById('next-round-btn').addEventListener('click', onNext);
  document.getElementById('again-btn').addEventListener('click', onAgain);
  document.getElementById('play-btn').addEventListener('click', onPlay);
  document.getElementById('mute-btn').addEventListener('click', onMute);
}

// Paint the whole page from the current state.
export function renderAll(game) {
  document.getElementById('title-screen').hidden = game.screen !== 'title';
  document.getElementById('play-screen').hidden = game.screen === 'title';
  document.getElementById('round-end').hidden = game.screen !== 'roundEnd';
  document.getElementById('game-over').hidden = game.screen !== 'gameOver';
  if (game.screen === 'title') {
    renderDifficultySelection(game);
    return;
  }
  renderTrackers(game);
  renderFragment(game);
  renderMeter(game);
  renderMessage(game);
  renderBoard(game);
  renderActions(game);
  renderScore(game);
  renderLog(game);
  if (game.screen === 'roundEnd') renderRoundEnd(game);
  if (game.screen === 'gameOver') renderGameOver(game);
  const mute = document.getElementById('mute-btn');
  mute.textContent = game.muted ? '🔇 Sound off' : '🔊 Sound on';
  mute.setAttribute('aria-pressed', game.muted ? 'true' : 'false');
}

function renderDifficultySelection(game) {
  for (const card of document.querySelectorAll('.diff-card')) {
    card.classList.toggle('selected', card.dataset.difficulty === game.difficulty.id);
  }
}

function renderTrackers(game) {
  paintGhostRow('you-ghost', game.youGhost);
  paintGhostRow('wisp-ghost', game.wispGhost);
}

function paintGhostRow(id, filled) {
  const row = document.getElementById(id);
  const slots = row.querySelectorAll('.ghost-letter');
  slots.forEach((slot, i) => {
    slot.classList.toggle('earned', i < filled);
  });
}

function renderFragment(game) {
  const tray = document.getElementById('fragment-tiles');
  tray.textContent = '';
  const lastMove = lastLetterMove(game);
  for (let i = 0; i < MAX_WORD_LEN; i += 1) {
    const tile = document.createElement('span');
    tile.className = 'tile';
    if (i < game.fragment.length) {
      tile.textContent = game.fragment[i];
      tile.classList.add('filled');
      if (i === game.fragment.length - 1 && lastMove) {
        tile.classList.add(lastMove.who === 'you' ? 'by-you' : 'by-wisp');
      }
    } else {
      tile.textContent = '·';
      tile.classList.add('empty');
    }
    tray.append(tile);
  }
  const hint = document.getElementById('fragment-hint');
  hint.textContent =
    game.fragment === ''
      ? 'No letters yet — the word is still a ghost.'
      : game.fragment.length < 4
        ? 'Too short to be a word — still safe.'
        : 'Four letters or more: the next letter could finish a word.';
}

function lastLetterMove(game) {
  for (let i = game.log.length - 1; i >= 0; i -= 1) {
    if (game.log[i].letter) return game.log[i];
  }
  return null;
}

function renderMeter(game) {
  const left = wordsLeft(game);
  const total = game.trie.wordsBelow;
  const count = document.getElementById('meter-count');
  const bar = document.getElementById('meter-bar');
  const label = document.getElementById('meter-label');
  count.textContent = left === 1 ? '1 word left' : `${left.toLocaleString('en-US')} words left`;
  const ratio = left <= 0 ? 0 : Math.log(left + 1) / Math.log(total + 1);
  bar.style.width = `${Math.round(ratio * 100)}%`;
  bar.classList.toggle('danger', left === 0);
  label.textContent =
    left === 0
      ? 'Zero words left — a bluff is in the air. CHALLENGE it!'
      : left <= 3
        ? 'Almost nowhere left to hide.'
        : 'Words this fragment could still become.';
  count.classList.toggle('danger-text', left === 0);
}

function renderMessage(game) {
  document.getElementById('status-line').textContent = game.message;
}

function renderBoard(game) {
  const playing = game.screen === 'play' && game.turn === 'you';
  for (const key of document.querySelectorAll('.letter-key')) {
    key.disabled = !playing;
  }
}

function renderActions(game) {
  const challenge = document.getElementById('challenge-btn');
  const seance = document.getElementById('seance-btn');
  challenge.disabled = !canChallenge(game);
  seance.disabled = !canSeance(game);
  seance.textContent =
    game.seanceLeft > 0 ? `🔮 Séance (${game.seanceLeft} left)` : '🔮 Séance (used)';
  challenge.classList.toggle('armed', canChallenge(game));
}

function renderScore(game) {
  document.getElementById('score-round').textContent = `Round ${game.round}`;
  document.getElementById('score-wins').textContent = `Rounds won ${game.wins}`;
  document.getElementById('score-streak').textContent =
    game.streak > 1 ? `Streak ${game.streak} 🔥` : 'Streak 0';
  document.getElementById('score-longest').textContent =
    `Longest fragment ${game.longestFragment} letters`;
}

function renderLog(game) {
  const list = document.getElementById('move-log');
  list.textContent = '';
  const shown = game.log.slice(-9);
  for (const entry of shown) {
    const item = document.createElement('li');
    if (entry.who === 'round') {
      item.className = 'log-round';
      item.textContent = entry.text;
    } else if (entry.who === 'seance') {
      item.className = 'log-seance';
      item.textContent = entry.text;
    } else {
      item.className = entry.who === 'you' ? 'log-you' : 'log-wisp';
      item.textContent = `${entry.who === 'you' ? 'You' : 'Wisp'} played “${entry.letter}”`;
    }
    list.append(item);
  }
  list.scrollTop = list.scrollHeight;
}

function renderRoundEnd(game) {
  const title = document.getElementById('round-end-title');
  const reason = document.getElementById('round-end-reason');
  const ghost = document.getElementById('round-end-ghost');
  if (game.roundLoser === 'you') {
    title.textContent = 'Round lost';
    ghost.textContent = `You now spell ${GHOST_LETTERS.slice(0, game.youGhost)} of GHOST.`;
  } else {
    title.textContent = 'Round won!';
    ghost.textContent = `The Wisp now spells ${GHOST_LETTERS.slice(0, game.wispGhost)} of GHOST.`;
  }
  reason.textContent = game.roundReason;
}

function renderGameOver(game) {
  const title = document.getElementById('game-over-title');
  const line = document.getElementById('game-over-line');
  const stats = document.getElementById('game-over-stats');
  if (game.gameWinner === 'you') {
    title.textContent = 'You beat the Wisp!';
    line.textContent = 'The Wisp spelled GHOST first — it fades back into the night.';
  } else {
    title.textContent = 'The Wisp haunts you!';
    line.textContent = 'You spelled GHOST first. The Wisp giggles and drifts away.';
  }
  stats.textContent = '';
  const rows = [
    `Rounds won: ${game.wins}`,
    `Rounds lost: ${game.losses}`,
    `Best streak: ${game.bestStreak}`,
    `Longest fragment: ${game.longestFragment} letters`,
    `Letters played: ${game.lettersPlayed}`,
  ];
  for (const row of rows) {
    const item = document.createElement('li');
    item.textContent = row;
    stats.append(item);
  }
}

// The little ghost mascot, drawn as inline SVG so the game needs no image
// files at all. Original art: a round wisp with two eyes and a wavy hem.
export const WISP_SVG = `
<svg viewBox="0 0 120 120" role="img" aria-label="Wisp, a small friendly ghost">
  <path d="M60 8 C32 8 16 30 16 58 L16 92 L28 82 L40 92 L52 82 L60 92 L68 82 L80 92 L92 82 L104 92 L104 58 C104 30 88 8 60 8 Z"
    fill="#eef3ff" stroke="#b9c8ff" stroke-width="2"/>
  <circle cx="46" cy="52" r="8" fill="#1b2340"/>
  <circle cx="74" cy="52" r="8" fill="#1b2340"/>
  <circle cx="49" cy="49" r="3" fill="#ffffff"/>
  <circle cx="77" cy="49" r="3" fill="#ffffff"/>
  <path d="M52 72 Q60 78 68 72" fill="none" stroke="#1b2340" stroke-width="3" stroke-linecap="round"/>
</svg>`;
