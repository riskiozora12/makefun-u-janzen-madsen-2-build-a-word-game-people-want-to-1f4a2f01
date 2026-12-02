# WISP — Don't Finish the Word

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/riskiozora12/makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/riskiozora12/makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A ghost word game for the [make.fun](https://make.fun/?ref=wt28nn7m) bounty
**“Build a Word Game People Want to Play”** — a small, complete browser
game, self-contained, no network, no install.

## The game

You and a little ghost — the Wisp — take turns adding **one letter** to a
shared word fragment. The fragment must always be the start of a real
English word. The twist: **whoever finishes the word loses the round.**
You are not building a word. You are trying not to be the one who says it.

- **Build together** — every letter either of you plays grows the same
  fragment: `S → ST → STR → STRA …`
- **Never finish it** — play the letter that completes a real word
  (4 letters or more) and you lose the round on the spot.
- **Bluff, then challenge** — a letter that starts *no* word is a bluff.
  The words-left meter dropping to `0` is the only tell: press
  **CHALLENGE** before you play and the bluffer loses the round. Play on
  instead and *you* lose for missing it. You can bluff too — but the
  Wisp may catch you.
- **The meter** — a live count of how many words the fragment could still
  become, so every move is a visible squeeze: pick the letter that leaves
  your opponent nowhere to hide.
- **Séance** — once per round, ask the Wisp to whisper a safe letter.
- **GHOST letters** — lose a round, earn a letter. Spell `G-H-O-S-T`
  and the game is over.
- **Three Wisps** — Pip (friendly, plays safe letters at random),
  Mischief (squeezes you toward dead ends, sometimes bluffs) and Elder
  (long traps, almost always spots a bluff).

## Controls

- **Mouse:** click a letter key, or the CHALLENGE / SÉANCE buttons.
- **Keyboard:** press `A`–`Z` to add a letter, `Enter` to continue past a
  round-end or game-over screen.
- **Sound:** synthesized in the browser (WebAudio) — the mute button is
  in the top bar.

## Play it

Serve `game/` with any static server and open `index.html` — for example:

```sh
cd game && python3 -m http.server 8080
```

Then open http://localhost:8080. No build step, no network requests.

Screenshot states for the entry's screenshots are built into the game:
`?shot=start`, `?shot=play`, `?shot=challenge`, `?shot=end`
(plus an optional `?seed=` number) pose the game deterministically.

## Structure

- `game/index.html` — the page shell
- `game/style.css` — the whole look
- `game/src/main.js` — boot, wiring, keyboard, sounds
- `game/src/game.js` — the state machine: rounds, bluffs, challenges
- `game/src/ghost.js` — the Wisp's brain (three difficulties)
- `game/src/trie.js` — the prefix tree over the word list
- `game/src/words.js` — the game's own hand-written word list (1,908 words)
- `game/src/config.js` — constants, difficulties, rules text
- `game/src/render.js` — everything the player sees
- `game/src/sound.js` — WebAudio sounds, synthesized, no files
- `game/src/shots.js` — deterministic screenshot states
- `game/src/random.js` — seeded random generator
- `main.ts` — the hand-in program: copies `game/` and `screenshots/`
  to `/output` and writes `dossier.json` with the vendored library
- `vendor/makefun-game.ts` — the dossier house's library, unchanged
- `screenshots/` — 4 screenshots, real renders of the game in a browser

## License

MIT — see `LICENSE`.
