# The Tideglass Conservatory

[![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/feralberry6216-design/tideglass-conservatory-escape/rank.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/feralberry6216-design/tideglass-conservatory-escape/reward.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)

A point-and-click escape room in one locked glasshouse, built for the
[make.fun best escape room game bounty](https://make.fun/c/best-escape-room-game-20261221-1600).

You are the night gardener, shut inside the Tideglass Conservatory as the
tide climbs the glass. The door has **three locks** — a brass keyhole, a
four-digit keypad, and three turning dials — and every clue you need is in
the room: a tide chart that disagrees with the stopped clock, a gardener's
note, a painting that only reads by moonlight, and a shelf of books that
answers a riddle.

## How to play

- Click objects in the room to examine them.
- Click an inventory item to select it, then click where to use it.
- The hint button names the next link in the clue chain, only when you ask.
- Open all three locks and click the door to escape before the tide seals it.

The clue chain: set the clock true to earn a tool, open what the tool fits,
wind what the crank fits, read what the moonlight reveals, pull the books
the note describes — then face the door.

## Run it

Static files, no build step, no network:

```sh
node serve.ts        # then open http://localhost:8080
# or serve game/ with any static HTTP server
```

`node main.ts` (with `MAKEFUN_OUTPUT_DIR` set outside the grader) copies
`game/` and `screenshots/` to the output directory and writes
`dossier.json` with the kit's `buildDossier`.

## Layout

- `game/index.html` — page shell, HUD, inventory bar
- `game/style.css` — layout, panels, inventory, animations
- `game/src/state.js` — game state, item catalogue, clue chain, hints
- `game/src/scene.js` — the whole room as one inline SVG frame
- `game/src/panels.js` — close-ups: clock, books, note, door locks, keypad, dials
- `game/src/audio.js` — synthesised WebAudio sound effects, no audio files
- `game/src/main.js` — hotspot logic, inventory use, timer, ending
- `screenshots/` — four real browser screenshots of the game
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

MIT licensed. All art is original inline SVG/CSS; all sound is synthesised.
