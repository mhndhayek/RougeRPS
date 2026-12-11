<p align="center">
  <img src="icons/icon-512.png" alt="Rogue RPS icon" width="128">
</p>

# Rogue RPS

A roguelike deck-builder built on the oldest duel in the world: **rock paper scissors**.
Fight through 20 floors of branching dungeon nodes, draft abilities and cards mid-run,
shop for gear between fights, and try to kill the Demon Lord before the endless mode
eats you. Runs entirely in the browser — **zero dependencies, zero build step** — and
installs as a PWA with offline support.

---

## Features

- **Roguelike run structure** — 20 floors per run, then endless mode with scaling enemies. Branching act map with monster, camp, shop, gold goblin and boss nodes (`js/dungeon-map.js`).
- **RPS combat with depth** — read your enemy, throw your hand, exploit win/lose/draw variants; damage scales with streaks, gold and diamond bonuses.
- **24 enemy types** across 5 biome backdrops (forest, cave, ruins, fortress, peak), plus **4 boss abilities** for floor bosses.
- **Draft systems** — 13 cards, 20 abilities (chosen 3-of-N every 2 floors), 9 pieces of equipment across 3 slots.
- **Shop & economy** — stock rotates every 3–5 floors behind Lilith the shopkeeper; gold carries over between runs at 50%; camp nodes heal 30%.
- **Character creator** at run start, sprite-animated cast, parallax atmosphere layers, WebAudio music and SFX.
- **PWA** — manifest + service worker (`sw.js`), fullscreen portrait layout, installable to phone or desktop, plays offline.
- **Mobile-first** — portrait viewport, touch targets, safe-area insets.

## Tech stack

| Layer | Choice |
|---|---|
| Game runtime | Vanilla ES modules — no framework, no bundler, no `package.json` |
| Rendering | Canvas 2D (`js/renderer.js`, `js/sprites.js`, `js/sprite-animator.js`) |
| Audio | WebAudio synthesis (`js/audio.js`, `js/music.js`) |
| Persistence / dev server | Python stdlib `http.server` with no-cache headers (`server.py`) |
| Tests | Browser-based unit suites + a hand-rolled mini test framework (`tests/`) |
| Art pipeline | Batch generators against a local ComfyUI server (`scripts/`, `tools/`) |

## Quick start

```bash
git clone https://github.com/mhndhayek/RougeRPS.git
cd RougeRPS
python3 server.py          # serves on http://localhost:3456 (pass a port as $1)
```

Open `http://localhost:3456`, pick your fighter, descend. Any static file server works
too — the game is pure client-side. On mobile, use the browser's "Add to Home Screen"
to install it as a PWA.

## Running the tests

No test runner install needed — the suite is ES modules in the browser:

```bash
python3 server.py
# open http://localhost:3456/tests/index.html        → suite-by-suite pass/fail page
# open http://localhost:3456/tools/qa-runner/index.html → QA dashboard view
```

14 test files cover combat resolution, player/enemy stats, abilities, cards, weapons,
drops, shop logic, dungeon-map generation, boss floors, equipment and settings.

## Architecture

```
index.html          single-page shell; bootstraps the game via js/main.js
js/
  main.js           bootstrap: wires Game + Renderer + Audio + Settings
  game.js           run state machine (floors, nodes, rounds, shop/camp beats)
  combat.js         RPS resolution, variant rolls, damage math
  player.js         player stats, HP, gold, hand
  enemy.js          enemy + boss creation per floor
  abilities.js      ability pool, 3-of-N drafts, modifier stacks
  cards.js          card deck, draws, card effects
  weapons.js        weapon effect hooks
  drops.js          loot rolls after kills
  shop.js           stock generation, purchases, Lilith shopkeeper
  dungeon-map.js    act map generation + node types
  biomes.js         biome backdrop SVGs
  renderer.js       canvas drawing (map, battle, UI overlays)
  sprites.js        asset loading + sprite sheets
  sprite-animator.js  frame-based sprite animation
  animation-controller.js  scene transitions
  atmosphere.js     parallax / weather layers
  audio.js, music.js  SFX + procedural music
  character-creator.js  run-start character pick
  detail-popup.js   inspect any entity/card
  settings.js       persisted options (audio, motion, etc.)
  constants.js      ALL game data: enemies, cards, abilities, shop, config
css/                styles + atmosphere layer styles
tests/              browser unit suites + framework.js
scripts/, tools/    ComfyUI asset generators + placeholder/trim utilities
server.py           no-cache dev server
sw.js, manifest.json  service worker + PWA manifest
```

## Art pipeline

Every sprite in `assets/` is machine-generated, not hand-drawn:

- `scripts/generate_assets.js` — Node batch generator against a local ComfyUI server (`127.0.0.1:8188`), anime checkpoint.
- `tools/generate_assets.py` — Python variant with `--only`, `--list`, `--server`, `--checkpoint` flags.
- `tools/generate-placeholders.html` — offline placeholder art for missing assets.
- `scripts/trim_and_replace.js` — post-process generated art into the game's asset slots.

## Status

Playable end-to-end: full 20-floor runs, shops, bosses, endless mode, PWA install,
green browser test suite. Built and iterated solo as a side project — every mechanic
above ships with tests.