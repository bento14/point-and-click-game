// input.js — mouse and keyboard, translated into game actions. The canvas is the
// whole game: clicks in the scene walk Mira to a hotspot, clicks in the inventory
// strip pick an item, clicks on the dialogue box read the next line. Number keys
// jump straight to a hotspot, arrows and Tab move the focus, Enter uses it.

import { SCENE_HEIGHT, INVENTORY_HEIGHT, CANVAS_HEIGHT } from './config.js';
import { visibleHotspots } from './world.js';
import { itemAt } from './inventory.js';

// Which hotspot, if any, sits under point (x, y) in scene coordinates.
export function hotspotAt(state, x, y) {
  for (const h of visibleHotspots(state)) {
    const dx = x - h.x;
    const dy = y - h.y;
    const reach = Math.max(h.r, 34);
    if (dx * dx + dy * dy <= reach * reach) return h;
  }
  return null;
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

// `handlers` is the game object from main.js:
//   clickScene(x, y)  clickInventory(itemId)  clickDialogue()  clickEnding()
//   useHotspot(hotspot)  closeDialogue()  cycleFocus(dir)  restart()
export function attachInput(canvas, state, handlers) {
  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = canvasPoint(canvas, event);
    if (y < SCENE_HEIGHT && !state.showEnding) {
      const h = hotspotAt(state, x, y);
      state.hoverHotspot = h ? h.id : null;
      canvas.style.cursor = h ? 'pointer' : 'default';
      canvas.title = h ? h.label : '';
    } else if (y >= CANVAS_HEIGHT - INVENTORY_HEIGHT) {
      const item = itemAt(state, x, y);
      canvas.style.cursor = item ? 'pointer' : 'default';
      canvas.title = item ? item : '';
      state.hoverHotspot = null;
    } else {
      state.hoverHotspot = null;
      canvas.style.cursor = 'pointer';
      canvas.title = '';
    }
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = canvasPoint(canvas, event);
    handlers.click(x, y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key === 'Escape') {
      handlers.escape();
      return;
    }
    if (key >= '1' && key <= '9') {
      const index = Number(key) - 1;
      handlers.numberKey(index);
      return;
    }
    if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowDown') {
      event.preventDefault();
      handlers.cycleFocus(1);
      return;
    }
    if (key === 'ArrowLeft' || key === 'ArrowUp') {
      event.preventDefault();
      handlers.cycleFocus(-1);
      return;
    }
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      handlers.confirm();
    }
  });
}
