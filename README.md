[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/bento14/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/bento14/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Lighthouse Keeper's Last Light

A complete, original point-and-click adventure game that runs offline in a desktop
browser from static files — no network, no libraries, all art painted in code and
all sounds synthesized with WebAudio.

Mira, a young tinkerer, must relight the village lighthouse before nightfall, or the
fishing boats will come home in the dark. Across three painted scenes — the village
lane, the lighthouse door, and the lamp room — she finds lamp oil, trades a fat fish
to Old Tobin the fisherman for the brass key (he remembers the favour, and his
dialogue changes once she has helped him), and climbs to the great lamp, where oil,
a fresh wick, and one spark from her tinderbox bring the light back.

**How to play:** click a hotspot and Mira walks there, then uses it. Click an
inventory item, then a hotspot, to use the item there. Keys 1–9 jump to a hotspot,
arrows / Tab move the focus, Enter uses it, Esc closes dialogue. Pip the cat gives
hints when she is petted.

**Play it:** `node serve.ts`, then open http://localhost:8080

**Layout**
- `game/index.html` — the page
- `game/src/main.js` — game loop, walk-then-act, input handlers
- `game/src/config.js` — constants, palette, layout
- `game/src/state.js` — game state, inventory, dialogue queue
- `game/src/world.js` — three scenes, hotspots, story and puzzle logic
- `game/src/dialogue.js` — dialogue box behaviour
- `game/src/inventory.js` — inventory strip
- `game/src/render.js` — all canvas painting (scenes, Mira, UI)
- `game/src/audio.js` — synthesized WebAudio sounds
- `game/src/input.js` — mouse and keyboard
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)
