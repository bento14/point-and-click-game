// render.js — every pixel of The Midnight Bakery is painted here on one
// canvas: the night street, the pantry, the oven room, Bima, Sari, Kunang,
// the hotspot markers, the dialogue box and the inventory strip. No image
// files, no fonts from the network — shapes, gradients and system fonts.

import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  DIALOGUE_HEIGHT,
  DIALOGUE_Y,
  FLOOR_Y,
  GOAL_TEXT,
  INVENTORY_HEIGHT,
  INVENTORY_Y,
  PALETTE,
  SCENE_BOTTOM,
  SCENE_TOP,
  SLOT_HEIGHT,
  SLOT_WIDTH,
  TITLE,
  TOP_BAR_HEIGHT,
} from './config.js';
import { slotRect } from './inventory.js';
import { hotspotsForScene, sceneName } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function drawStars(ctx, seed) {
  ctx.fillStyle = PALETTE.star;
  for (let i = 0; i < 70; i++) {
    const x = ((i * 173 + seed * 31) % 1240) + 20;
    const y = ((i * 97 + seed * 17) % 200) + SCENE_TOP + 8;
    const s = (i % 3) * 0.5 + 0.8;
    ctx.globalAlpha = 0.35 + ((i * 7) % 10) / 16;
    ctx.fillRect(x, y, s, s);
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, x, y, r) {
  const halo = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.2);
  halo.addColorStop(0, PALETTE.moonHalo);
  halo.addColorStop(1, 'rgba(255, 233, 168, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(210, 180, 110, 0.55)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.18, 0, Math.PI * 2);
  ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.13, 0, Math.PI * 2);
  ctx.fill();
}

function drawNightSky(ctx, dawn) {
  const sky = ctx.createLinearGradient(0, SCENE_TOP, 0, SCENE_BOTTOM);
  if (dawn) {
    sky.addColorStop(0, '#2c2a5e');
    sky.addColorStop(0.55, '#8a4a6b');
    sky.addColorStop(1, '#e8915a');
  } else {
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyLow);
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, SCENE_TOP, CANVAS_WIDTH, SCENE_BOTTOM - SCENE_TOP);
  drawStars(ctx, dawn ? 5 : 1);
  drawMoon(ctx, 1080, 150, dawn ? 34 : 46);
}

// Bima: round blue coat, white apron, tall white baker's hat — readable
// by silhouette even at a glance. Walks with a small bob and leg swing.
function drawBima(ctx, x, y, facing, bob, walking) {
  const legSwing = walking ? Math.sin(bob * 10) * 5 : 0;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs
  ctx.fillStyle = '#2c2a33';
  ctx.fillRect(x - 12 + legSwing, y - 26, 9, 26);
  ctx.fillRect(x + 3 - legSwing, y - 26, 9, 26);
  // coat
  ctx.fillStyle = PALETTE.bimaCoat;
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 24);
  ctx.quadraticCurveTo(x - 28, y - 78, x, y - 80);
  ctx.quadraticCurveTo(x + 28, y - 78, x + 24, y - 24);
  ctx.closePath();
  ctx.fill();
  // apron
  ctx.fillStyle = PALETTE.bimaApron;
  roundRect(ctx, x - 13, y - 66, 26, 44, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.bimaCoat;
  ctx.fillRect(x - 13, y - 66, 26, 4);
  // arm holding the spoon
  ctx.strokeStyle = PALETTE.bimaCoat;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + facing * 14, y - 62);
  ctx.lineTo(x + facing * 30, y - 44);
  ctx.stroke();
  ctx.fillStyle = '#c98f4e';
  ctx.beginPath();
  ctx.ellipse(x + facing * 32, y - 40, 4, 7, facing * 0.5, 0, Math.PI * 2);
  ctx.fill();
  // head
  ctx.fillStyle = '#f2c09a';
  ctx.beginPath();
  ctx.arc(x, y - 96, 17, 0, Math.PI * 2);
  ctx.fill();
  // eyes and smile
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(x + facing * 6 - 4, y - 98, 2.2, 0, Math.PI * 2);
  ctx.arc(x + facing * 6 + 5, y - 98, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x + facing * 3, y - 90, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // tall baker's hat
  ctx.fillStyle = PALETTE.bimaHat;
  ctx.fillRect(x - 15, y - 122, 30, 16);
  ctx.beginPath();
  ctx.arc(x - 10, y - 122, 11, Math.PI, 0);
  ctx.arc(x, y - 126, 12, Math.PI, 0);
  ctx.arc(x + 10, y - 122, 11, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
}

// Sari at her night-market stall: red headscarf, green dress, striped awning.
function drawSari(ctx, x, y, t) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // stall counter
  ctx.fillStyle = '#5d3a22';
  ctx.fillRect(x - 62, y - 34, 124, 36);
  ctx.fillStyle = '#7a4e2e';
  ctx.fillRect(x - 66, y - 40, 132, 10);
  // honey pots on the counter
  ctx.fillStyle = '#e8a91c';
  roundRect(ctx, x - 48, y - 62, 18, 22, 5);
  ctx.fill();
  roundRect(ctx, x + 30, y - 62, 18, 22, 5);
  ctx.fill();
  ctx.fillStyle = '#8a5a3b';
  ctx.fillRect(x - 44, y - 68, 10, 6);
  ctx.fillRect(x + 34, y - 68, 10, 6);
  // body
  ctx.fillStyle = PALETTE.sariDress;
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 36);
  ctx.quadraticCurveTo(x - 26, y - 96, x, y - 98);
  ctx.quadraticCurveTo(x + 26, y - 96, x + 22, y - 36);
  ctx.closePath();
  ctx.fill();
  // headscarf
  ctx.fillStyle = PALETTE.sariScarf;
  ctx.beginPath();
  ctx.arc(x, y - 112, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 112);
  ctx.quadraticCurveTo(x - 30, y - 78, x - 14, y - 84);
  ctx.lineTo(x - 10, y - 106);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 18, y - 112);
  ctx.quadraticCurveTo(x + 30, y - 78, x + 14, y - 84);
  ctx.lineTo(x + 10, y - 106);
  ctx.closePath();
  ctx.fill();
  // face
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x - 2, y - 108, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(x - 7, y - 110, 1.8, 0, Math.PI * 2);
  ctx.arc(x + 2, y - 110, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x - 2, y - 102, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // striped awning
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.awningA : PALETTE.awningB;
    ctx.fillRect(x - 84 + i * 24, y - 168, 24, 26);
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(x - 84, y - 142, 168, 6);
  ctx.strokeStyle = '#4a2c16';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 84, y - 168);
  ctx.lineTo(x - 84, y - 40);
  ctx.moveTo(x + 84, y - 168);
  ctx.lineTo(x + 84, y - 40);
  ctx.stroke();
  // swaying lantern
  const sway = Math.sin(t * 1.4) * 4;
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 84, y - 142);
  ctx.lineTo(x + 84 + sway, y - 118);
  ctx.stroke();
  ctx.fillStyle = PALETTE.windowGlow;
  ctx.beginPath();
  ctx.arc(x + 84 + sway, y - 110, 9, 0, Math.PI * 2);
  ctx.fill();
}

// Kunang the firefly: a glowing orb with wings, bobbing in the air.
function drawKunang(ctx, x, y, t) {
  const bobY = y + Math.sin(t * 2.2) * 8;
  const glow = ctx.createRadialGradient(x, bobY, 2, x, bobY, 46);
  glow.addColorStop(0, 'rgba(216, 255, 122, 0.55)');
  glow.addColorStop(1, 'rgba(216, 255, 122, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 46, bobY - 46, 92, 92);
  ctx.fillStyle = 'rgba(240, 255, 200, 0.85)';
  ctx.beginPath();
  ctx.ellipse(x - 10, bobY - 8, 9, 5, -0.6, 0, Math.PI * 2);
  ctx.ellipse(x + 10, bobY - 8, 9, 5, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.kunangGlow;
  ctx.beginPath();
  ctx.arc(x, bobY, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c3a10';
  ctx.beginPath();
  ctx.arc(x - 3, bobY - 1, 1.4, 0, Math.PI * 2);
  ctx.arc(x + 3, bobY - 1, 1.4, 0, Math.PI * 2);
  ctx.fill();
  return bobY;
}

function drawCobbles(ctx) {
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, SCENE_BOTTOM - FLOOR_Y);
  ctx.fillStyle = PALETTE.cobble;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 16; col++) {
      const x = col * 84 + (row % 2) * 42;
      const y = FLOOR_Y + 12 + row * 20;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.ellipse(x, y, 30, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function drawBakeryFront(ctx, state, t) {
  drawNightSky(ctx, state.won);
  // distant rooftops
  ctx.fillStyle = '#241d33';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.lineTo(120, 240);
  ctx.lineTo(240, 300);
  ctx.lineTo(360, 250);
  ctx.lineTo(480, 300);
  ctx.lineTo(480, 340);
  ctx.lineTo(0, 340);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(820, 300);
  ctx.lineTo(940, 245);
  ctx.lineTo(1060, 300);
  ctx.lineTo(1180, 255);
  ctx.lineTo(1280, 300);
  ctx.lineTo(1280, 340);
  ctx.lineTo(820, 340);
  ctx.closePath();
  ctx.fill();
  drawCobbles(ctx);
  // bakery building, centre: warm wall, glowing window, oven-room door
  ctx.fillStyle = PALETTE.bakeryWall;
  ctx.fillRect(330, 190, 560, 280);
  ctx.fillStyle = '#6e4429';
  ctx.beginPath();
  ctx.moveTo(310, 190);
  ctx.lineTo(610, 120);
  ctx.lineTo(910, 190);
  ctx.closePath();
  ctx.fill();
  // glowing shop window
  const winGlow = ctx.createRadialGradient(470, 320, 10, 470, 320, 150);
  winGlow.addColorStop(0, PALETTE.windowGlowSoft);
  winGlow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = winGlow;
  ctx.fillRect(320, 170, 300, 300);
  ctx.fillStyle = PALETTE.windowGlow;
  roundRect(ctx, 380, 250, 180, 130, 8);
  ctx.fill();
  ctx.fillStyle = '#7a4a20';
  ctx.fillRect(465, 250, 10, 130);
  ctx.fillRect(380, 310, 180, 10);
  // loaves in the window
  ctx.fillStyle = '#b5722e';
  ctx.beginPath();
  ctx.ellipse(420, 360, 26, 12, 0, 0, Math.PI * 2);
  ctx.ellipse(480, 362, 30, 13, 0, 0, Math.PI * 2);
  ctx.ellipse(530, 360, 22, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // sign
  ctx.fillStyle = '#3a2412';
  roundRect(ctx, 400, 196, 420, 40, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('★ THE MIDNIGHT BAKERY ★', 610, 224);
  // oven-room door, right of the window
  ctx.fillStyle = '#4a2c16';
  roundRect(ctx, 640, 290, 92, 180, 8);
  ctx.fill();
  ctx.fillStyle = '#7a4e2e';
  ctx.beginPath();
  ctx.arc(716, 380, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('OVEN ROOM', 686, 272);
  // pantry side door, far left
  ctx.fillStyle = '#5d3a22';
  roundRect(ctx, 88, 300, 88, 170, 8);
  ctx.fill();
  ctx.fillStyle = '#e8d5a8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('PANTRY', 132, 286);
  ctx.fillStyle = PALETTE.accent;
  ctx.beginPath();
  ctx.arc(162, 388, 5, 0, Math.PI * 2);
  ctx.fill();
  // hanging lantern by the bakery door
  const sway = Math.sin(t * 1.2) * 3;
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(770, 250);
  ctx.lineTo(770 + sway, 278);
  ctx.stroke();
  ctx.fillStyle = PALETTE.windowGlow;
  ctx.beginPath();
  ctx.arc(770 + sway, 288, 10, 0, Math.PI * 2);
  ctx.fill();
  drawSari(ctx, 1048, FLOOR_Y, t);
  const kunang = hotspotsForScene(state).find((h) => h.id === 'kunang');
  if (kunang) drawKunang(ctx, kunang.x, kunang.y, t);
}

function drawPantry(ctx, state, t) {
  // warm interior wall
  const wall = ctx.createLinearGradient(0, SCENE_TOP, 0, SCENE_BOTTOM);
  wall.addColorStop(0, '#5d3a26');
  wall.addColorStop(1, '#3a2416');
  ctx.fillStyle = wall;
  ctx.fillRect(0, SCENE_TOP, CANVAS_WIDTH, SCENE_BOTTOM - SCENE_TOP);
  ctx.fillStyle = '#4a2e1c';
  ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, SCENE_BOTTOM - FLOOR_Y);
  // shelves with jars
  ctx.fillStyle = PALETTE.shelfWood;
  ctx.fillRect(180, 250, 920, 14);
  ctx.fillRect(180, 400, 920, 14);
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(180, 110, 920, 14);
  const jarColors = ['#c98f4e', '#7fae7a', '#b87a9a', '#d8b25a'];
  for (let i = 0; i < 8; i++) {
    const x = 230 + i * 108;
    ctx.fillStyle = jarColors[i % jarColors.length];
    roundRect(ctx, x, 196, 44, 54, 8);
    ctx.fill();
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(x + 8, 188, 28, 10);
  }
  // flour bin, big sack with a scoop
  ctx.fillStyle = '#8a6a42';
  roundRect(ctx, 220, 330, 160, 138, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.flourWhite;
  ctx.beginPath();
  ctx.ellipse(300, 336, 72, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98f4e';
  ctx.fillRect(330, 300, 8, 40);
  ctx.beginPath();
  ctx.ellipse(334, 300, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2412';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FLOUR', 300, 420);
  // cinnamon bundle on the middle shelf
  ctx.strokeStyle = '#8a4a22';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(610, 368);
  ctx.lineTo(672, 352);
  ctx.moveTo(612, 382);
  ctx.lineTo(674, 368);
  ctx.moveTo(614, 396);
  ctx.lineTo(676, 384);
  ctx.stroke();
  ctx.strokeStyle = '#e8d5a8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 356);
  ctx.lineTo(644, 394);
  ctx.stroke();
  // moon-yeast jar on the HIGH shelf, glowing faintly
  const yeastGlow = ctx.createRadialGradient(980, 92, 4, 980, 92, 60);
  yeastGlow.addColorStop(0, 'rgba(184, 230, 255, 0.5)');
  yeastGlow.addColorStop(1, 'rgba(184, 230, 255, 0)');
  ctx.fillStyle = yeastGlow;
  ctx.fillRect(920, 32, 120, 120);
  ctx.fillStyle = '#b8e6ff';
  roundRect(ctx, 952, 62, 56, 48, 10);
  ctx.fill();
  ctx.fillStyle = '#5a7a9a';
  ctx.fillRect(962, 54, 36, 10);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(968, 80, 2.4, 0, Math.PI * 2);
  ctx.arc(988, 72, 2, 0, Math.PI * 2);
  ctx.arc(996, 92, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('MOON-YEAST', 980, 140);
  // sacks and herbs on the floor
  ctx.fillStyle = '#7a5a34';
  ctx.beginPath();
  ctx.ellipse(1120, 450, 60, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(1080, 430, 40, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // hanging herb bundles, top left
  for (const hx of [120, 148]) {
    ctx.strokeStyle = '#c9b18c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hx, 96);
    ctx.lineTo(hx, 122);
    ctx.stroke();
    ctx.fillStyle = '#5d8a4a';
    ctx.beginPath();
    ctx.ellipse(hx, 142, 9, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7fae5a';
    ctx.beginPath();
    ctx.ellipse(hx - 5, 138, 5, 12, -0.4, 0, Math.PI * 2);
    ctx.ellipse(hx + 5, 138, 5, 12, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // door back to the front
  ctx.fillStyle = '#4a2c16';
  roundRect(ctx, 48, 300, 88, 170, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('FRONT', 92, 286);
  const kunang = hotspotsForScene(state).find((h) => h.id === 'kunang');
  if (kunang) drawKunang(ctx, kunang.x, kunang.y, t);
}

function drawOvenRoom(ctx, state, t) {
  const awake = state.flags.ovenSung || state.won;
  // brick wall
  ctx.fillStyle = '#6e3a28';
  ctx.fillRect(0, SCENE_TOP, CANVAS_WIDTH, SCENE_BOTTOM - SCENE_TOP);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 20; col++) {
      ctx.fillRect(col * 66 + (row % 2) * 33, SCENE_TOP + 8 + row * 34, 62, 3);
    }
  }
  ctx.fillStyle = '#4a2c1c';
  ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, SCENE_BOTTOM - FLOOR_Y);
  // dawn window, right side — brightens when the loaf is won
  const winGlow = ctx.createLinearGradient(0, 120, 0, 300);
  if (state.won) {
    winGlow.addColorStop(0, '#ffe9a8');
    winGlow.addColorStop(1, '#ff9a5a');
  } else {
    winGlow.addColorStop(0, '#2c2a5e');
    winGlow.addColorStop(1, '#8a4a6b');
  }
  ctx.fillStyle = winGlow;
  roundRect(ctx, 1060, 120, 170, 170, 10);
  ctx.fill();
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(1140, 120, 10, 170);
  ctx.fillRect(1060, 200, 170, 10);
  if (state.won) drawMoon(ctx, 1145, 165, 22);
  // THE OVEN — the room's focal point: a huge brick arch with a dark mouth
  const pulse = awake ? 0.75 + Math.sin(t * 2.4) * 0.25 : 0.12;
  const glow = ctx.createRadialGradient(640, 330, 20, 640, 330, 260);
  glow.addColorStop(0, `rgba(255, 179, 71, ${0.55 * pulse + 0.1})`);
  glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(380, 70, 520, 520);
  ctx.fillStyle = PALETTE.ovenBrick;
  ctx.beginPath();
  ctx.moveTo(460, 470);
  ctx.lineTo(460, 260);
  ctx.quadraticCurveTo(460, 130, 640, 130);
  ctx.quadraticCurveTo(820, 130, 820, 260);
  ctx.lineTo(820, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.ovenBrickDark;
  ctx.beginPath();
  ctx.moveTo(460, 470);
  ctx.lineTo(460, 260);
  ctx.quadraticCurveTo(460, 130, 640, 130);
  ctx.quadraticCurveTo(820, 130, 820, 260);
  ctx.lineTo(820, 470);
  ctx.closePath();
  ctx.stroke();
  // brick courses on the oven
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 6; r++) {
    ctx.beginPath();
    ctx.arc(640, 330, 120 + r * 22, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  // oven mouth
  ctx.fillStyle = PALETTE.ovenMouth;
  ctx.beginPath();
  ctx.moveTo(540, 470);
  ctx.lineTo(540, 360);
  ctx.quadraticCurveTo(540, 290, 640, 290);
  ctx.quadraticCurveTo(740, 290, 740, 360);
  ctx.lineTo(740, 470);
  ctx.closePath();
  ctx.fill();
  if (awake) {
    const fire = ctx.createRadialGradient(640, 420, 8, 640, 420, 110);
    fire.addColorStop(0, PALETTE.ovenGlowHot);
    fire.addColorStop(0.6, PALETTE.ovenGlow);
    fire.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = fire;
    ctx.beginPath();
    ctx.moveTo(560, 470);
    ctx.lineTo(560, 400);
    ctx.quadraticCurveTo(600, 330, 640, 340);
    ctx.quadraticCurveTo(680, 330, 720, 400);
    ctx.lineTo(720, 470);
    ctx.closePath();
    ctx.fill();
  }
  if (state.won) {
    // the golden dawn loaf, glowing in the mouth
    ctx.fillStyle = '#e8a91c';
    ctx.beginPath();
    ctx.ellipse(640, 440, 52, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b5722e';
    ctx.beginPath();
    ctx.ellipse(640, 432, 40, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // sleepy "Z"s while the oven snores
  if (!awake) {
    ctx.fillStyle = PALETTE.inkDim;
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    const zOff = (t * 24) % 40;
    ctx.fillText('z', 760, 200 - zOff);
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('z', 790, 220 - zOff);
  }
  // chimney
  ctx.fillStyle = PALETTE.ovenBrickDark;
  ctx.fillRect(600, 84, 80, 60);
  ctx.fillStyle = 'rgba(220, 210, 200, 0.35)';
  for (let i = 0; i < 3; i++) {
    const py = 60 - ((t * 14 + i * 26) % 70);
    ctx.beginPath();
    ctx.arc(640 + (i - 1) * 10, py, 9 + i * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // mixing table with the bowl, left
  ctx.fillStyle = '#5d3a22';
  ctx.fillRect(230, 420, 200, 14);
  ctx.fillRect(250, 434, 12, 36);
  ctx.fillRect(398, 434, 12, 36);
  ctx.fillStyle = '#3f6fb5';
  ctx.beginPath();
  ctx.arc(330, 408, 34, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#2c4f86';
  ctx.beginPath();
  ctx.ellipse(330, 408, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.doughMade || hasDough(state)) {
    ctx.fillStyle = '#e8d5a8';
    ctx.beginPath();
    ctx.ellipse(330, 404, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // dough rack, right of the oven
  ctx.fillStyle = PALETTE.shelfWood;
  ctx.fillRect(950, 300, 130, 10);
  ctx.fillRect(950, 360, 130, 10);
  ctx.fillRect(950, 420, 130, 10);
  ctx.fillStyle = '#8a6a42';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(1015, 292 + i * 60, 44, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // door back to the front
  ctx.fillStyle = '#4a2c16';
  roundRect(ctx, 68, 300, 88, 170, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FRONT', 112, 286);
  const kunang = hotspotsForScene(state).find((h) => h.id === 'kunang');
  if (kunang) drawKunang(ctx, kunang.x, kunang.y, t);
}

function hasDough(state) {
  return state.inventory.some((item) => item.id === 'dough');
}

export function drawItemIcon(ctx, glyph, cx, cy, size, color) {
  const s = size / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  if (glyph === 'spoon') {
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.lineTo(0, -s * 0.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.6, 5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (glyph === 'jar') {
    roundRect(ctx, -s * 0.6, -s * 0.6, s * 1.2, s * 1.3, 4);
    ctx.fill();
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(-s * 0.6, -s * 0.85, s * 1.2, s * 0.3);
  } else if (glyph === 'flour') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.7, s * 0.8);
    ctx.quadraticCurveTo(-s * 0.9, -s * 0.4, -s * 0.4, -s * 0.7);
    ctx.lineTo(s * 0.4, -s * 0.7);
    ctx.quadraticCurveTo(s * 0.9, -s * 0.4, s * 0.7, s * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(-s * 0.5, -s, s, s * 0.3);
  } else if (glyph === 'yeast') {
    roundRect(ctx, -s * 0.55, -s * 0.6, s * 1.1, s * 1.3, 5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-s * 0.2, -s * 0.1, 2, 0, Math.PI * 2);
    ctx.arc(s * 0.25, s * 0.2, 2, 0, Math.PI * 2);
    ctx.arc(0, s * 0.45, 1.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (glyph === 'cinnamon') {
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, s * 0.6);
    ctx.lineTo(s * 0.5, -s * 0.6);
    ctx.moveTo(-s * 0.2, s * 0.7);
    ctx.lineTo(s * 0.7, -s * 0.3);
    ctx.stroke();
  } else if (glyph === 'honey') {
    ctx.beginPath();
    ctx.ellipse(0, s * 0.2, s * 0.7, s * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(-s * 0.7, -s * 0.5, s * 1.4, s * 0.25);
    ctx.strokeStyle = '#3a2412';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(s * 0.4, -s * 0.5);
    ctx.lineTo(s * 0.8, -s * 0.9);
    ctx.stroke();
  } else if (glyph === 'dough') {
    ctx.beginPath();
    ctx.arc(-s * 0.3, s * 0.2, s * 0.5, 0, Math.PI * 2);
    ctx.arc(s * 0.35, s * 0.15, s * 0.55, 0, Math.PI * 2);
    ctx.arc(0, -s * 0.35, s * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHotspotMarkers(ctx, state) {
  const hotspots = hotspotsForScene(state);
  const t = state.time;
  hotspots.forEach((hotspot, index) => {
    const isHovered = state.hoveredHotspot === hotspot.id;
    const isFocused = state.focusedIndex === index;
    const pulse = 1 + Math.sin(t * 3 + index) * 0.12;
    ctx.save();
    ctx.globalAlpha = isHovered || isFocused ? 1 : 0.85;
    ctx.strokeStyle = PALETTE.hotspotRing;
    ctx.lineWidth = isHovered || isFocused ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.arc(hotspot.x, hotspot.y, 15 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 233, 168, 0.9)';
    ctx.beginPath();
    ctx.arc(hotspot.x, hotspot.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // label pill under the marker, always visible so the scene reads
    ctx.font = 'bold 13px Georgia, serif';
    const labelWidth = ctx.measureText(hotspot.label).width + 18;
    const lx = Math.max(6, Math.min(CANVAS_WIDTH - labelWidth - 6, hotspot.x - labelWidth / 2));
    const ly = hotspot.y + 24;
    ctx.fillStyle = 'rgba(20, 12, 10, 0.78)';
    roundRect(ctx, lx, ly, labelWidth, 22, 11);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'center';
    ctx.fillText(hotspot.label, lx + labelWidth / 2, ly + 15);
  });
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#171019';
  ctx.fillRect(0, 0, CANVAS_WIDTH, TOP_BAR_HEIGHT);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(TITLE, 16, 29);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${sceneName(state)} — ${GOAL_TEXT}`, CANVAS_WIDTH - 16, 28);
}

function drawDialogueBox(ctx, state) {
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.fillRect(0, DIALOGUE_Y, CANVAS_WIDTH, DIALOGUE_HEIGHT);
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, DIALOGUE_Y);
  ctx.lineTo(CANVAS_WIDTH, DIALOGUE_Y);
  ctx.stroke();
  if (!state.dialogueOpen) {
    ctx.fillStyle = PALETTE.inkDim;
    ctx.font = 'italic 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Click a glowing hotspot — Bima walks over, then uses it.', 24, DIALOGUE_Y + 46);
    ctx.fillText('Keys 1–9 jump to a hotspot, Enter uses it, Esc closes a chat.', 24, DIALOGUE_Y + 74);
    return;
  }
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.dialogueSpeaker, 24, DIALOGUE_Y + 28);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, state.dialogueText, CANVAS_WIDTH - 48);
  lines.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, 24, DIALOGUE_Y + 56 + i * 24);
  });
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', CANVAS_WIDTH - 20, DIALOGUE_Y + DIALOGUE_HEIGHT - 12);
}

function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = '#100b10';
  ctx.fillRect(0, INVENTORY_Y, CANVAS_WIDTH, INVENTORY_HEIGHT);
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, INVENTORY_Y);
  ctx.lineTo(CANVAS_WIDTH, INVENTORY_Y);
  ctx.stroke();
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 16, INVENTORY_Y + 42);
  state.inventory.forEach((item, index) => {
    const r = slotRect(index);
    const selected = state.selectedItem === item.id;
    ctx.fillStyle = selected ? '#3a2a12' : '#241a20';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.accent : '#5a4632';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
    drawItemIcon(ctx, item.glyph, r.x + r.w / 2, r.y + 22, 26, item.color);
    ctx.fillStyle = selected ? PALETTE.accent : PALETTE.ink;
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.name, r.x + r.w / 2, r.y + r.h - 6);
  });
  const hint = state.selectedItem
    ? `${state.inventory.find((i) => i.id === state.selectedItem)?.name} selected — click a hotspot to use it.`
    : 'Click an item to select it, then click a hotspot to use it there.';
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(hint, CANVAS_WIDTH - 16, INVENTORY_Y + 42);
}

function drawHoverTooltip(ctx, state) {
  const hovered = state.hoveredHotspot;
  if (!hovered) return;
  const hotspot = hotspotsForScene(state).find((h) => h.id === hovered);
  if (!hotspot) return;
  const text = hotspot.verb;
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(text).width + 20;
  const x = Math.max(8, Math.min(CANVAS_WIDTH - w - 8, state.mouseX + 16));
  const y = Math.max(SCENE_TOP + 8, state.mouseY - 34);
  ctx.fillStyle = 'rgba(20, 12, 10, 0.9)';
  roundRect(ctx, x, y, w, 26, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, 26, 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.accent;
  ctx.textAlign = 'left';
  ctx.fillText(text, x + 10, y + 18);
}

function drawWinBanner(ctx, state) {
  if (!state.won) return;
  ctx.fillStyle = 'rgba(20, 10, 4, 0.45)';
  ctx.fillRect(0, SCENE_TOP, CANVAS_WIDTH, 120);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('★ THE DAWN LOAF IS READY! ★', CANVAS_WIDTH / 2, SCENE_TOP + 52);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Golden as sunrise — Bima baked it before dawn, with a little help from Kunang.', CANVAS_WIDTH / 2, SCENE_TOP + 86);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Click anywhere to bake it all over again.', CANVAS_WIDTH / 2, SCENE_TOP + 110);
}

export function drawGame(ctx, state) {
  const t = state.time;
  if (state.scene === 'front') drawBakeryFront(ctx, state, t);
  else if (state.scene === 'pantry') drawPantry(ctx, state, t);
  else drawOvenRoom(ctx, state, t);
  drawBima(ctx, state.bimaX, FLOOR_Y, state.bimaFacing, state.walkBob, state.walking);
  drawHotspotMarkers(ctx, state);
  drawWinBanner(ctx, state);
  drawTopBar(ctx, state);
  drawDialogueBox(ctx, state);
  drawInventoryStrip(ctx, state);
  drawHoverTooltip(ctx, state);
}
