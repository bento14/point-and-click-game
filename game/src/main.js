// main.js — the game loop and the glue: walking, walk-then-act, scene
// changes, the win reset, and the screenshot presets (?shot=...).
// Everything the game does starts from the state in state.js.

import {
  ARRIVE_DISTANCE,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  FLOOR_Y,
  WALK_SPEED,
} from './config.js';
import { createGameState } from './state.js';
import { queueDialogue } from './dialogue.js';
import { toggleSelectedItem } from './inventory.js';
import { hotspotsForScene, runHotspotUse } from './world.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { applyShotPreset } from './shots.js';
import { playStep } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createGameState();

const SCENE_ENTRIES = {
  front: { fromPantry: 170, fromOven: 620, start: 300 },
  pantry: { fromFront: 1150 },
  oven: { fromFront: 170 },
};

const api = {
  goToScene(nextScene) {
    const from = state.scene;
    state.scene = nextScene;
    state.pendingAction = null;
    state.selectedItem = null;
    state.hoveredHotspot = null;
    state.focusedIndex = 0;
    if (nextScene === 'pantry') state.bimaX = SCENE_ENTRIES.pantry.fromFront;
    else if (nextScene === 'oven') state.bimaX = SCENE_ENTRIES.oven.fromFront;
    else if (from === 'pantry') state.bimaX = SCENE_ENTRIES.front.fromPantry;
    else if (from === 'oven') state.bimaX = SCENE_ENTRIES.front.fromOven;
    else state.bimaX = SCENE_ENTRIES.front.start;
    state.bimaTargetX = state.bimaX;
    state.walking = false;
  },
  winGame() {
    state.won = true;
  },
};

function startWalkingTo(x) {
  state.bimaTargetX = Math.max(60, Math.min(CANVAS_WIDTH - 60, x));
  state.walking = true;
}

function useHotspot(hotspot) {
  state.pendingAction = { hotspot, itemId: state.selectedItem };
  state.selectedItem = null;
  startWalkingTo(hotspot.walkX);
}

const handlers = {
  onHotspot(hotspot) {
    useHotspot(hotspot);
  },
  onWalkTo(x) {
    state.pendingAction = null;
    startWalkingTo(x);
  },
  onInventorySlot(index) {
    const item = state.inventory[index];
    if (item) toggleSelectedItem(state, item.id);
  },
  onReset() {
    const fresh = createGameState();
    Object.assign(state, fresh);
    startOpeningLines();
  },
};

attachInput(canvas, state, handlers);

function startOpeningLines() {
  queueDialogue(state, 'Bima', [
    'Midnight already. The dawn loaf must be in the oven before sunrise — and I still need flour, moon-yeast, and honey.',
    'Kunang, my little firefly friend, will light the way. Click a glowing circle and I will walk over and use it.',
  ]);
}

function update(dt) {
  state.time += dt;
  if (state.walking) {
    const dx = state.bimaTargetX - state.bimaX;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= Math.max(step, ARRIVE_DISTANCE)) {
      state.bimaX = state.bimaTargetX;
      state.walking = false;
      const pending = state.pendingAction;
      state.pendingAction = null;
      if (pending) runHotspotUse(state, pending.hotspot, api, pending.itemId);
    } else {
      state.bimaFacing = dx > 0 ? 1 : -1;
      state.bimaX += Math.sign(dx) * step;
      state.walkBob += dt;
      if (Math.floor(state.walkBob * 6) !== Math.floor((state.walkBob - dt) * 6)) playStep();
    }
  }
  // Keep the keyboard focus on a real hotspot after a scene change.
  const hotspots = hotspotsForScene(state);
  if (state.focusedIndex >= hotspots.length) state.focusedIndex = 0;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  drawGame(ctx, state);
  requestAnimationFrame(frame);
}

// Screenshot presets (?shot=start|play|bake|end) set up real game states
// for the maker's screenshots; a plain load plays from the beginning.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShotPreset(state, shot);
} else {
  startOpeningLines();
}
requestAnimationFrame(frame);

// Test hook for the maker's Playwright checks: live state, never a secret.
window.__bakery = {
  state,
  sceneName: () => state.scene,
  inventoryIds: () => state.inventory.map((item) => item.id),
};
