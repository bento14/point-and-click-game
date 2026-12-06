// inventory.js — the inventory strip: what Mira carries, which item is selected,
// and where each item's slot sits on screen. The strip is always visible at the
// bottom of the canvas, so the player always sees what she has.

import { INVENTORY_HEIGHT, CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { ITEM_DEFS } from './state.js';

export const SLOT_SIZE = 52;
export const SLOT_GAP = 10;
export const STRIP_Y = CANVAS_HEIGHT - INVENTORY_HEIGHT;

// Slot rectangles, laid out left to right, for hit-testing and drawing.
export function inventorySlots(state) {
  const slots = [];
  const startX = 118;
  for (let i = 0; i < state.inventory.length; i++) {
    const id = state.inventory[i];
    slots.push({
      itemId: id,
      index: i,
      x: startX + i * (SLOT_SIZE + SLOT_GAP),
      y: STRIP_Y + 8,
      w: SLOT_SIZE,
      h: SLOT_SIZE,
    });
  }
  return slots;
}

export function itemAt(state, x, y) {
  for (const slot of inventorySlots(state)) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) {
      return slot.itemId;
    }
  }
  return null;
}

export function itemDef(itemId) {
  return ITEM_DEFS[itemId] || { id: itemId, name: itemId, icon: '?', hint: '' };
}

export function inventoryHint(state) {
  if (state.selectedItem) {
    return `${itemDef(state.selectedItem).name} selected — click a hotspot to use it.`;
  }
  return 'Click an item to select it, then click a hotspot to use it.';
}
