// state.js — the whole mutable state of one playthrough: where Mira is, what she
// carries, what she has done, and what is on screen right now. Pure data plus small
// helpers; no drawing and no input handling here.

import { OPENING_LINE } from './config.js';

// Every item the game knows. `icon` is the glyph drawn in the inventory strip.
export const ITEM_DEFS = {
  tinderbox: { id: 'tinderbox', name: 'Tinderbox', icon: '▣', hint: 'Strikes a spark. Good for lighting things.' },
  wick: { id: 'wick', name: 'Spare Wick', icon: '≋', hint: 'A fresh cotton wick for a lamp.' },
  oil: { id: 'oil', name: 'Oil Can', icon: '◉', hint: 'Lamp oil, sloshing and full.' },
  fish: { id: 'fish', name: 'Fat Fish', icon: '><>', hint: 'Still flopping. Somebody will want this.' },
  key: { id: 'key', name: 'Brass Key', icon: '⚿', hint: 'Heavy brass, stamped with a wave.' },
};

export function createInitialState() {
  return {
    scene: 'village',
    // Mira's position in scene coordinates.
    miraX: 300,
    miraY: 470,
    miraFacing: 1, // 1 = right, -1 = left
    miraWalking: false,
    miraTargetX: null,
    // What happens when Mira arrives at her target.
    pendingAction: null,
    // Inventory: array of item ids, in the order collected.
    inventory: ['tinderbox', 'wick'],
    selectedItem: null, // item id, or null when none is selected
    // Story flags the NPCs remember.
    flags: {
      metTobin: false,
      tobinHelped: false,
      tookOil: false,
      tookFish: false,
      doorUnlocked: false,
      lampOiled: false,
      lampWicked: false,
      lampLit: false,
      pettedCat: false,
    },
    // Dialogue box: array of {speaker, text} lines; index of the line showing.
    dialogue: [OPENING_LINE],
    dialogueIndex: 0,
    // End-of-game overlay.
    won: false,
    showEnding: false,
    // Hover / keyboard focus, for the cursor and the hotspot label.
    hoverHotspot: null,
    focusIndex: 0,
    // One-line objective reminder, shown at the top of the scene.
    objective: 'Find lamp oil, then get the lighthouse key.',
    // Log of what just happened, for the "what did I do" line under the scene.
    lastEvent: '',
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function giveItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

export function takeItem(state, itemId) {
  const i = state.inventory.indexOf(itemId);
  if (i !== -1) state.inventory.splice(i, 1);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function setDialogue(state, lines) {
  state.dialogue = lines;
  state.dialogueIndex = 0;
}

export function currentDialogueLine(state) {
  if (!state.dialogue || state.dialogue.length === 0) return null;
  return state.dialogue[Math.min(state.dialogueIndex, state.dialogue.length - 1)];
}

export function dialogueDone(state) {
  return !state.dialogue || state.dialogueIndex >= state.dialogue.length - 1;
}

export function advanceDialogue(state) {
  if (state.dialogue && state.dialogueIndex < state.dialogue.length - 1) {
    state.dialogueIndex += 1;
    return true;
  }
  return false;
}
