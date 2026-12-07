// config.js — the fixed numbers and colours for The Midnight Bakery.
// One place owns the canvas size, the layout bands and the night palette,
// so the other modules never hard-code a coordinate twice.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const TOP_BAR_HEIGHT = 46;
export const SCENE_TOP = 46;
export const SCENE_BOTTOM = 536;
export const FLOOR_Y = 468;
export const DIALOGUE_Y = 536;
export const DIALOGUE_HEIGHT = 112;
export const INVENTORY_Y = 648;
export const INVENTORY_HEIGHT = 72;

export const WALK_SPEED = 430; // pixels per second
export const ARRIVE_DISTANCE = 6;

export const TITLE = 'The Midnight Bakery';
export const GOAL_TEXT =
  'Goal: bake the dawn loaf before sunrise — flour, moon-yeast and honey, then wake the sleeping oven.';

// Inventory strip geometry (shared by inventory.js and render.js).
export const SLOT_START_X = 150;
export const SLOT_WIDTH = 78;
export const SLOT_GAP = 10;
export const SLOT_Y = INVENTORY_Y + 8;
export const SLOT_HEIGHT = 56;

// Warm night palette: indigo sky, amber lamplight, brick oven reds.
export const PALETTE = {
  skyTop: '#1b2247',
  skyMid: '#3a2b58',
  skyLow: '#7a4a52',
  moon: '#ffe9a8',
  moonHalo: 'rgba(255, 233, 168, 0.28)',
  star: '#fff6d8',
  ground: '#4a3626',
  groundLight: '#6b4e33',
  cobble: '#5d4630',
  bakeryWall: '#8a5a3b',
  bakeryTrim: '#f2c078',
  windowGlow: '#ffca6a',
  windowGlowSoft: 'rgba(255, 190, 90, 0.35)',
  awningA: '#c94f43',
  awningB: '#f6e3c2',
  ovenBrick: '#9c4a34',
  ovenBrickDark: '#7a3524',
  ovenGlow: '#ffb347',
  ovenGlowHot: '#ffdf8a',
  ovenMouth: '#2a1408',
  shelfWood: '#6e4a2c',
  flourWhite: '#f7f0dc',
  dialogueBg: '#171019',
  dialogueBorder: '#f2c078',
  ink: '#f7ead2',
  inkDim: '#c9b18c',
  accent: '#ffca6a',
  hotspotRing: '#ffe9a8',
  bimaHat: '#f7f0dc',
  bimaCoat: '#3f6fb5',
  bimaApron: '#f7f0dc',
  sariScarf: '#c94f43',
  sariDress: '#2e7d6b',
  kunangGlow: '#d8ff7a',
};
