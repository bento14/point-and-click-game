// inventory.js — the inventory strip's geometry and selection rules.
// Drawing lives in render.js; this file only decides which slot a point
// falls in and which item is selected.

import {
  INVENTORY_Y,
  SLOT_GAP,
  SLOT_HEIGHT,
  SLOT_START_X,
  SLOT_WIDTH,
  SLOT_Y,
} from './config.js';

export function slotRect(index) {
  return {
    x: SLOT_START_X + index * (SLOT_WIDTH + SLOT_GAP),
    y: SLOT_Y,
    w: SLOT_WIDTH,
    h: SLOT_HEIGHT,
  };
}

export function slotAtPoint(x, y) {
  if (y < INVENTORY_Y || y > INVENTORY_Y + 72) return -1;
  for (let i = 0; i < 12; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function toggleSelectedItem(state, id) {
  state.selectedItem = state.selectedItem === id ? null : id;
}

export function selectedItemName(state) {
  const item = state.inventory.find((entry) => entry.id === state.selectedItem);
  return item ? item.name : null;
}
