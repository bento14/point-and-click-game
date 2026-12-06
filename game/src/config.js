// config.js — every constant the game tunes from: canvas size, colours, timing, and
// the text the player sees first. Nothing here knows about scenes or puzzles.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

// Layout bands, top to bottom: painted scene, dialogue box, inventory strip.
export const SCENE_HEIGHT = 556;
export const DIALOGUE_HEIGHT = 96;
export const INVENTORY_HEIGHT = 68;

export const WALK_SPEED = 300; // pixels per second
export const MIRA_GROUND_Y = 470; // feet line in the village and door scenes
export const LAMP_ROOM_GROUND_Y = 500;

export const TITLE = "The Lighthouse Keeper's Last Light";
export const GOAL_TEXT = "Goal: relight the lighthouse before nightfall";

export const PALETTE = {
  skyDusk: '#2e3a5c',
  skyDuskLow: '#e8825a',
  skyNight: '#1c2340',
  sea: '#274b63',
  seaLight: '#3f7d99',
  sand: '#c9a86a',
  stone: '#8d8578',
  stoneDark: '#5f594f',
  wood: '#7a5230',
  woodLight: '#a4713f',
  roof: '#a8442f',
  roofDark: '#7e3222',
  wall: '#e8d9b0',
  wallDark: '#cbb98d',
  foliage: '#4a7a3f',
  foliageDark: '#33582c',
  gold: '#f2c14e',
  goldDark: '#c9932a',
  miraCoat: '#2f7d7a',
  miraScarf: '#d84a3a',
  miraSkin: '#f0c8a0',
  miraHair: '#4a2f1d',
  ink: '#241d16',
  paper: '#f7efdc',
  paperDark: '#e3d5b3',
  dialogueBg: 'rgba(24, 18, 12, 0.92)',
  stripBg: '#241d16',
  hotspotRing: '#ffd76a',
};

// Opening line Mira says when the game starts.
export const OPENING_LINE = {
  speaker: 'Mira',
  text: 'The lighthouse light is out, and night is coming. I have to relight it — before the fishing boats come home in the dark.',
};
