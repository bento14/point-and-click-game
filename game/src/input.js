// input.js — mouse and keyboard input. The cursor answers back: it turns
// into a pointer over a hotspot and a floating label names what the click
// will do. Clicking a hotspot walks Bima there first, then uses it.

import { CANVAS_HEIGHT, CANVAS_WIDTH, DIALOGUE_Y, INVENTORY_Y } from './config.js';
import { slotAtPoint } from './inventory.js';
import { hotspotsForScene } from './world.js';
import { advanceDialogue, closeDialogue } from './dialogue.js';
import { ensureAudio, playClick } from './audio.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

function hotspotAtPoint(state, x, y) {
  return hotspotsForScene(state).find((h) => {
    const dx = x - h.x;
    const dy = y - h.y;
    return dx * dx + dy * dy <= (h.r + 12) * (h.r + 12);
  });
}

// handlers: { onHotspot(hotspot), onWalkTo(x), onInventorySlot(index),
//             onDialogueAdvance(), onReset() }
export function attachInput(canvas, state, handlers) {
  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = canvasPoint(canvas, event);
    state.mouseX = x;
    state.mouseY = y;
    const hotspot = hotspotAtPoint(state, x, y);
    state.hoveredHotspot = hotspot ? hotspot.id : null;
    canvas.style.cursor = hotspot ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerleave', () => {
    state.hoveredHotspot = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    ensureAudio();
    playClick();
    const { x, y } = canvasPoint(canvas, event);
    // Dialogue first: after winning, the win lines must be readable before
    // any click restarts the game.
    if (state.dialogueOpen) {
      advanceDialogue(state);
      return;
    }
    if (state.won) {
      handlers.onReset();
      return;
    }
    if (y >= INVENTORY_Y) {
      const slot = slotAtPoint(x, y);
      if (slot >= 0 && slot < state.inventory.length) handlers.onInventorySlot(slot);
      return;
    }
    if (y < DIALOGUE_Y) {
      const hotspot = hotspotAtPoint(state, x, y);
      if (hotspot) handlers.onHotspot(hotspot);
      else handlers.onWalkTo(x);
    }
  });

  window.addEventListener('keydown', (event) => {
    const hotspots = hotspotsForScene(state);
    if (event.key === 'Escape') {
      closeDialogue(state);
      state.selectedItem = null;
      return;
    }
    if (state.dialogueOpen) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        advanceDialogue(state);
      }
      return;
    }
    if (event.key >= '1' && event.key <= '9') {
      const index = Number(event.key) - 1;
      if (index < hotspots.length) handlers.onHotspot(hotspots[index]);
      return;
    }
    if (event.key === 'Tab' || event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const dir = event.key === 'ArrowLeft' ? -1 : 1;
      state.focusedIndex = (state.focusedIndex + dir + hotspots.length) % hotspots.length;
      state.hoveredHotspot = hotspots[state.focusedIndex].id;
      return;
    }
    if (event.key === 'Enter') {
      const hotspot = hotspots[state.focusedIndex];
      if (hotspot) handlers.onHotspot(hotspot);
    }
  });
}
