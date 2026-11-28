[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Erwinsays12/makefun-lullock/rank.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Erwinsays12/makefun-lullock/reward.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — the bedtime puzzle that dims you to sleep

A complete, original, playable web app for the [Lullock bounty on make.fun](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).

One slow rotating puzzle: three concentric dream rings turn under your hand, each
carrying glowmoths that belong in moon-nests around the ring. Drag a ring — or use
the arrow keys — and a moth drifts toward its nest; when it arrives it settles home
with a soft bell, the evening dims a little, and the ambient hum quiets a little.
When all nine moths are home, the rings fade and the session closes on four slow
breaths, then goodnight.

There is no score, no timer, no fail state and no fast action. The whole point is
a calm wind-down for an adult who plays to switch off.

## How to play

Serve `game/` with any static HTTP server and open `index.html` in desktop Chrome
(no install, no network):

```sh
node serve.ts
# then open http://localhost:8080
```

- **Drag a ring** to turn it, or press **← →** to turn the ring you have selected
  and **↑ ↓** (or Tab) to choose another ring.
- Settle all nine glowmoths into their moon-nests.
- Breathe with the closing cue. Press **R** to dream again.

All art and sound are original and made in code: the dusk sky, moon, hills and
fireflies are drawn on canvas, and the pad, bells and breathing swells are
synthesized with WebAudio. No files are loaded over the network.

## Layout

- `game/index.html` — the page, a full-window canvas.
- `game/src/config.js` — every tuning number and colour.
- `game/src/random.js` — the seeded generator for stars and fireflies.
- `game/src/world.js` — the rings, the moths, the settling, the dimming, the breaths.
- `game/src/input.js` — drag and keyboard.
- `game/src/render.js` — every picture the game paints.
- `game/src/audio.js` — the synthesized pad, bells and breathing swells.
- `game/src/shots.js` — the four screenshot scenes (start, mid, late, breath).
- `game/src/main.js` — boot and the one loop.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — four real renders of the app's own code: the bright opening,
  the session dimmed halfway, the evening nearly dark, and the breathing cue.

## License

MIT — see [LICENSE](LICENSE).
