// main.js — the game itself: the loop, the walk-then-act rule, and every handler the
// input layer calls. Mira walks to a hotspot first and only then does the thing —
// walking and using answer at once, and the game never leaves the player waiting.

import { CANVAS_WIDTH, CANVAS_HEIGHT, SCENE_HEIGHT, INVENTORY_HEIGHT, WALK_SPEED } from './config.js';
import {
  createInitialState, setDialogue, giveItem,
} from './state.js';
import { SCENES, visibleHotspots, hotspotLabel } from './world.js';
import { dialogueOpen, handleDialogueClick } from './dialogue.js';
import { itemAt } from './inventory.js';
import { render } from './render.js';
import { attachInput, hotspotAt } from './input.js';
import { playSound, ensureAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const state = createInitialState();
let lastTime = performance.now();
let lastStepSound = 0;

// --- Screenshot presets ------------------------------------------------------
// ?shot=start  the village, opening line, two items in the strip (the cover)
// ?shot=play   the lamp room mid-puzzle, oil in, wick still to fit
// ?shot=end    the dawn ending screen
function applyShotPreset() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (shot === 'play') {
    state.scene = 'lamp';
    state.miraX = 420;
    state.miraY = 500;
    state.flags.doorUnlocked = true;
    state.flags.lampOiled = true;
    state.inventory = ['tinderbox', 'wick'];
    state.objective = 'Fit the fresh wick, then light the lamp.';
    setDialogue(state, [
      { speaker: 'Mira', text: 'The lamp has oil, but the old wick is burnt to a stump. My spare wick will fit — then one spark from the tinderbox.' },
    ]);
  } else if (shot === 'end') {
    state.flags.lampLit = true;
    state.won = true;
    state.showEnding = true;
    state.dialogue = [];
  }
}

// --- Actions -----------------------------------------------------------------

function goToScene(sceneId) {
  const scene = SCENES[sceneId];
  state.scene = sceneId;
  state.miraX = scene.spawnX;
  state.miraY = scene.groundY;
  state.miraTargetX = null;
  state.miraWalking = false;
  state.pendingAction = null;
  state.focusIndex = 0;
  state.hoverHotspot = null;
  state.dialogue = [];
  state.dialogueIndex = 0;
  playSound('click');
}

function runAction(action) {
  if (!action) return;
  switch (action.type) {
    case 'say':
      setDialogue(state, action.lines);
      playSound('talk');
      break;
    case 'take':
      giveItem(state, action.item);
      setDialogue(state, action.lines);
      playSound('pickup');
      break;
    case 'trade':
      setDialogue(state, action.lines);
      playSound('pickup');
      break;
    case 'unlock':
      setDialogue(state, action.lines);
      playSound('unlock');
      break;
    case 'pour':
    case 'wick':
      setDialogue(state, action.lines);
      playSound('pour');
      break;
    case 'go':
      goToScene(action.scene);
      break;
    case 'win':
      state.flags.lampLit = true;
      state.won = true;
      setDialogue(state, [
        { speaker: 'Mira', text: 'The wick catches — and the great lamp blazes alive! Light sweeps out over the sea, gold and warm.' },
        { speaker: 'Mira', text: 'The lighthouse is lit. The boats will see it. I did it!' },
      ]);
      state.pendingWin = true;
      playSound('win');
      break;
    default:
      break;
  }
}

// Walk to the hotspot, then do the thing. If Mira is already there, do it now.
function useHotspot(hotspot) {
  if (!hotspot) return;
  ensureAudio();
  let action;
  if (state.selectedItem) {
    const item = state.selectedItem;
    state.selectedItem = null;
    if (hotspot.onUseWith) action = hotspot.onUseWith(state, item);
    if (!action) {
      action = {
        type: 'say',
        lines: [{ speaker: 'Mira', text: `That does not work on the ${hotspotLabel(hotspot, state).toLowerCase()}.` }],
      };
      playSound('error');
    }
  } else {
    action = hotspot.onUse(state);
  }
  const targetX = hotspot.walkX ?? hotspot.x;
  if (Math.abs(state.miraX - targetX) < 12) {
    runAction(action);
  } else {
    state.miraTargetX = targetX;
    state.pendingAction = action;
  }
}

function restart() {
  const fresh = createInitialState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
  state.dialogue = [];
  applyShotPreset();
}

// --- Input handlers ----------------------------------------------------------

const handlers = {
  click(x, y) {
    ensureAudio();
    if (state.showEnding) {
      restart();
      return;
    }
    if (dialogueOpen(state)) {
      handleDialogueClick(state);
      if (!dialogueOpen(state) && state.pendingWin) {
        state.pendingWin = false;
        state.showEnding = true;
      }
      playSound('click');
      return;
    }
    if (y >= CANVAS_HEIGHT - INVENTORY_HEIGHT) {
      const item = itemAt(state, x, y);
      if (item) {
        state.selectedItem = state.selectedItem === item ? null : item;
        playSound('click');
      }
      return;
    }
    if (y < SCENE_HEIGHT) {
      const h = hotspotAt(state, x, y);
      if (h) {
        useHotspot(h);
      } else {
        // Clicked empty ground: just walk there.
        state.miraTargetX = Math.max(40, Math.min(CANVAS_WIDTH - 40, x));
        state.pendingAction = null;
      }
    }
  },
  escape() {
    if (dialogueOpen(state)) {
      handleDialogueClick(state);
      if (!dialogueOpen(state) && state.pendingWin) {
        state.pendingWin = false;
        state.showEnding = true;
      }
      return;
    }
    state.selectedItem = null;
  },
  numberKey(index) {
    if (state.showEnding) return;
    if (dialogueOpen(state)) {
      handleDialogueClick(state);
      if (!dialogueOpen(state) && state.pendingWin) {
        state.pendingWin = false;
        state.showEnding = true;
      }
      return;
    }
    const hotspots = visibleHotspots(state);
    if (hotspots[index]) useHotspot(hotspots[index]);
  },
  cycleFocus(dir) {
    const hotspots = visibleHotspots(state);
    if (hotspots.length === 0) return;
    state.focusIndex = ((state.focusIndex + dir) % hotspots.length + hotspots.length) % hotspots.length;
    state.hoverHotspot = hotspots[state.focusIndex].id;
  },
  confirm() {
    if (state.showEnding) {
      restart();
      return;
    }
    if (dialogueOpen(state)) {
      handleDialogueClick(state);
      if (!dialogueOpen(state) && state.pendingWin) {
        state.pendingWin = false;
        state.showEnding = true;
      }
      return;
    }
    const hotspots = visibleHotspots(state);
    const focused = hotspots.find((h) => h.id === state.hoverHotspot) || hotspots[state.focusIndex];
    if (focused) useHotspot(focused);
  },
};

attachInput(canvas, state, handlers);
applyShotPreset();

// Exposed for play-testing and screenshots: window.__game.state is the live state.
window.__game = {
  get state() { return state; },
  restart,
  useHotspotById(id) {
    const h = visibleHotspots(state).find((x) => x.id === id);
    if (h) useHotspot(h);
  },
};

// --- Loop --------------------------------------------------------------------

function update(dt, now) {
  if (state.miraTargetX !== null) {
    const dx = state.miraTargetX - state.miraX;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      state.miraX = state.miraTargetX;
      state.miraTargetX = null;
      state.miraWalking = false;
      const action = state.pendingAction;
      state.pendingAction = null;
      runAction(action);
    } else {
      state.miraFacing = dx > 0 ? 1 : -1;
      state.miraX += Math.sign(dx) * step;
      state.miraWalking = true;
      if (now - lastStepSound > 280) {
        lastStepSound = now;
        playSound('step');
      }
    }
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt, now);
  render(ctx, state, now / 1000);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
