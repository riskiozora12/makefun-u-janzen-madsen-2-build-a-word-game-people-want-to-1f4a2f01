// WISP — Don't Finish the Word.
// config.js: the game's constants, difficulties and the rules text shown
// on the how-to-play screen. One job: hold the numbers and words that
// describe the game, so the other files never hard-code them.

// A round is lost by the player who finishes a real word. Words shorter
// than this never count, so the first three letters of a fragment are safe.
export const MIN_WORD_LEN = 4;
// The word list holds no word longer than this, so a fragment can never
// grow past it without being a dead end.
export const MAX_WORD_LEN = 8;

// Lose a round, earn a letter. Spell the whole word and the game is over.
export const GHOST_LETTERS = 'GHOST';

// One hint per round: the séance whispers a safe letter.
export const SEANCE_PER_ROUND = 1;

// The three wisps you can play against. `challenge` is how often the wisp
// calls out a bluff letter you play; `bluff` is how often it plays a bluff
// letter of its own; `squeeze` makes it pick the letter that leaves you
// the fewest words to hide in.
export const DIFFICULTIES = {
  pip: {
    id: 'pip',
    name: 'Pip',
    title: 'the Friendly Wisp',
    blurb: 'Plays safe letters at random. A gentle first haunting.',
    challenge: 0.4,
    bluff: 0.0,
    squeeze: false,
  },
  mischief: {
    id: 'mischief',
    name: 'Mischief',
    title: 'the Tricky Wisp',
    blurb: 'Squeezes you toward dead ends — and sometimes bluffs.',
    challenge: 0.75,
    bluff: 0.15,
    squeeze: true,
  },
  elder: {
    id: 'elder',
    name: 'Elder',
    title: 'the Old Wisp',
    blurb: 'Plays the longest traps and almost always spots a bluff.',
    challenge: 0.95,
    bluff: 0.3,
    squeeze: true,
  },
};

// The letters a player can press. Shown as on-screen buttons and bound to
// the keyboard, A through Z.
export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

// The rules, exactly as the how-to-play panel shows them.
export const RULES = [
  {
    head: 'Build a word — together',
    body: 'You and the Wisp take turns adding ONE letter to a shared fragment. The fragment must always be the start of a real English word.',
  },
  {
    head: 'Never finish the word',
    body: 'Whoever plays the letter that completes a real word (4 letters or more) loses the round — you said the word out loud.',
  },
  {
    head: 'Bluff, then challenge',
    body: 'A letter that starts NO word is a bluff. If the Wisp bluffs, the meter drops to 0 words left: press CHALLENGE before you play, and the Wisp loses the round. Miss it and play on, and YOU lose instead. You can bluff too — but the Wisp may catch you.',
  },
  {
    head: 'Lose a round, earn a letter',
    body: 'Every lost round spells one letter of G-H-O-S-T. Spell the whole word and the game is over.',
  },
  {
    head: 'Séance',
    body: 'Once per round, ask the Wisp to whisper a safe letter. When no safe letter exists, it will tell you to bluff or lose.',
  },
];
