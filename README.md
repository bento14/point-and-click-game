[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/bento14/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/bento14/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Midnight Bakery — Bima's Dawn Loaf

A complete, original point-and-click adventure game that runs offline in a desktop
browser from static files — no network, no libraries, all art painted in code and
all sounds synthesized with WebAudio.

Bima, a young baker, must bake the dawn loaf before sunrise. Across three painted
scenes — the bakery front under a big moon, the pantry, and the oven room with its
great sleeping brick oven — he takes flour from the bin, asks Kunang the firefly to
fetch the moon-yeast from the highest shelf, trades cinnamon to Sari the
night-market trader for wild honey (she remembers the promise, and her dialogue
changes once the trade is done), mixes the dough, and wakes the oven with Kunang's
song so the loaf can bake as the sun comes up.

**How to play:** click a glowing hotspot and Bima walks there, then uses it. Click an
inventory item, then a hotspot, to use the item there. Keys 1–9 jump to a hotspot,
arrows / Tab move the focus, Enter uses it, Esc closes dialogue. Hovering a hotspot
shows what the click will do.

**Play it:** `node serve.ts`, then open http://localhost:8080

**Layout**
- `game/index.html` — the page
- `game/src/main.js` — game loop, walk-then-act, scene changes
- `game/src/config.js` — constants, palette, layout
- `game/src/state.js` — game state, inventory helpers
- `game/src/world.js` — three scenes, hotspots, story and puzzle logic
- `game/src/dialogue.js` — dialogue box queue
- `game/src/inventory.js` — inventory strip geometry and selection
- `game/src/render.js` — all canvas painting (scenes, Bima, Sari, Kunang, UI)
- `game/src/audio.js` — synthesized WebAudio sounds
- `game/src/input.js` — mouse and keyboard, hover labels
- `game/src/shots.js` — screenshot presets (?shot=start|play|bake|end)
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)
