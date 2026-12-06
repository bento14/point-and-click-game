// render.js — everything the player sees, painted on one canvas: the three scenes,
// Mira herself, the hotspot markers, the dialogue box, the inventory strip, and the
// ending screen. All art is drawn in code — no images, no fonts loaded from anywhere.

import {
  CANVAS_WIDTH, CANVAS_HEIGHT, SCENE_HEIGHT, DIALOGUE_HEIGHT, INVENTORY_HEIGHT,
  PALETTE, GOAL_TEXT, TITLE,
} from './config.js';
import { SCENES, visibleHotspots, hotspotLabel } from './world.js';
import { currentDialogueLine } from './state.js';
import { SPEAKER_COLOURS } from './dialogue.js';
import { inventorySlots, itemDef, inventoryHint } from './inventory.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function skyGradient(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, 430);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 430);
}

function drawSun(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, r * 2.2);
  g.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
  g.addColorStop(0.4, 'rgba(255, 170, 90, 0.55)');
  g.addColorStop(1, 'rgba(255, 170, 90, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4);
  ctx.fillStyle = '#ffd682';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawSea(ctx, y0, y1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.sea);
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, CANVAS_WIDTH, y1 - y0);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = y0 + 8 + i * 9;
    ctx.beginPath();
    for (let x = 60; x < CANVAS_WIDTH; x += 90) {
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 22, y - 4, x + 45, y);
    }
    ctx.stroke();
  }
}

function drawGround(ctx, y0, y1, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(0, y0, CANVAS_WIDTH, y1 - y0);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 137) % CANVAS_WIDTH;
    const y = y0 + 6 + ((i * 53) % (y1 - y0 - 12));
    ctx.beginPath();
    ctx.ellipse(x, y, 9, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHouse(ctx, x, y, w, h, wall, roof) {
  // y is the ground line; the house sits on it.
  ctx.fillStyle = wall;
  ctx.fillRect(x, y - h, w, h);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 12, y - h);
  ctx.lineTo(x + w / 2, y - h - 42);
  ctx.lineTo(x + w + 12, y - h);
  ctx.closePath();
  ctx.fill();
  // Lit window.
  ctx.fillStyle = '#ffd682';
  ctx.fillRect(x + 14, y - h + 26, 22, 26);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(x + 24, y - h + 26, 2, 26);
  ctx.fillRect(x + 14, y - h + 38, 22, 2);
  // Door.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x + w - 42, y - 52, 28, 52);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(x + w - 20, y - 26, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawBoat(ctx, x, y) {
  ctx.fillStyle = PALETTE.wood;
  ctx.beginPath();
  ctx.moveTo(x - 46, y);
  ctx.lineTo(x + 46, y);
  ctx.lineTo(x + 30, y + 16);
  ctx.lineTo(x - 30, y + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(x - 3, y - 42, 5, 42);
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.moveTo(x + 2, y - 40);
  ctx.lineTo(x + 2, y - 6);
  ctx.lineTo(x + 30, y - 6);
  ctx.closePath();
  ctx.fill();
}

function drawFishBasket(ctx, x, y) {
  ctx.fillStyle = '#9a6b33';
  ctx.beginPath();
  ctx.moveTo(x - 26, y);
  ctx.lineTo(x + 26, y);
  ctx.lineTo(x + 18, y - 22);
  ctx.lineTo(x - 18, y - 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6e4a1e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 7);
  ctx.lineTo(x + 22, y - 7);
  ctx.moveTo(x - 24, y - 15);
  ctx.lineTo(x + 24, y - 15);
  ctx.stroke();
  // A fish tail sticking out.
  ctx.fillStyle = '#c8d8de';
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 22);
  ctx.lineTo(x - 16, y - 34);
  ctx.lineTo(x - 2, y - 30);
  ctx.closePath();
  ctx.fill();
}

function drawOilCan(ctx, x, y) {
  ctx.fillStyle = '#b8bcc2';
  roundRect(ctx, x - 18, y - 26, 36, 26, 5);
  ctx.fill();
  ctx.fillStyle = '#8f959c';
  ctx.fillRect(x - 18, y - 32, 14, 8);
  ctx.beginPath();
  ctx.moveTo(x + 14, y - 24);
  ctx.lineTo(x + 30, y - 34);
  ctx.lineTo(x + 32, y - 28);
  ctx.lineTo(x + 16, y - 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6d7278';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x - 20, y - 12, 8, Math.PI * 0.6, Math.PI * 1.6);
  ctx.stroke();
}

function drawTobin(ctx, x, y, time) {
  // Old Tobin: broad, bearded, in a yellow oilskin coat and flat cap.
  const bob = Math.sin(time * 1.4) * 1.5;
  ctx.fillStyle = '#e8c832';
  ctx.beginPath();
  ctx.moveTo(x - 26, y);
  ctx.lineTo(x - 20, y - 62 + bob);
  ctx.lineTo(x + 20, y - 62 + bob);
  ctx.lineTo(x + 26, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.miraSkin;
  ctx.beginPath();
  ctx.arc(x, y - 74 + bob, 15, 0, Math.PI * 2);
  ctx.fill();
  // White beard.
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 68 + bob);
  ctx.quadraticCurveTo(x, y - 48 + bob, x + 12, y - 68 + bob);
  ctx.quadraticCurveTo(x, y - 62 + bob, x - 12, y - 68 + bob);
  ctx.fill();
  // Flat cap.
  ctx.fillStyle = '#4a3a28';
  ctx.beginPath();
  ctx.ellipse(x, y - 84 + bob, 17, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 17, y - 86 + bob, 34, 4);
  // Fishing rod leaning on his shoulder.
  ctx.strokeStyle = '#6e4a1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 22, y - 10);
  ctx.lineTo(x + 44, y - 110);
  ctx.stroke();
}

function drawCat(ctx, x, y, time) {
  const tail = Math.sin(time * 2.2) * 6;
  ctx.fillStyle = '#e8e0d0';
  // Body.
  ctx.beginPath();
  ctx.ellipse(x, y - 12, 20, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.beginPath();
  ctx.arc(x + 20, y - 20, 10, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(x + 13, y - 27);
  ctx.lineTo(x + 16, y - 36);
  ctx.lineTo(x + 21, y - 28);
  ctx.closePath();
  ctx.moveTo(x + 23, y - 28);
  ctx.lineTo(x + 27, y - 36);
  ctx.lineTo(x + 30, y - 27);
  ctx.closePath();
  ctx.fill();
  // Tail, waving.
  ctx.strokeStyle = '#e8e0d0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 19, y - 12);
  ctx.quadraticCurveTo(x - 34, y - 22, x - 30 + tail, y - 34);
  ctx.stroke();
  // Orange patches.
  ctx.fillStyle = '#d88a3a';
  ctx.beginPath();
  ctx.ellipse(x - 6, y - 18, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 20, y - 24, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawLighthouseTower(ctx, x, w, baseY, topY, lit, time) {
  // Tapered stone tower with red bands.
  const topW = w * 0.72;
  ctx.fillStyle = PALETTE.wall;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, baseY);
  ctx.lineTo(x - topW / 2, topY);
  ctx.lineTo(x + topW / 2, topY);
  ctx.lineTo(x + w / 2, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.roof;
  const bands = 3;
  for (let i = 0; i < bands; i++) {
    const t0 = topY + ((baseY - topY) * (i + 0.5)) / bands;
    const t1 = topY + ((baseY - topY) * (i + 0.9)) / bands;
    const w0 = topW + ((w - topW) * (t0 - topY)) / (baseY - topY);
    const w1 = topW + ((w - topW) * (t1 - topY)) / (baseY - topY);
    ctx.beginPath();
    ctx.moveTo(x - w0 / 2, t0);
    ctx.lineTo(x + w0 / 2, t0);
    ctx.lineTo(x + w1 / 2, t1);
    ctx.lineTo(x - w1 / 2, t1);
    ctx.closePath();
    ctx.fill();
  }
  // Stone seams.
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 6; i++) {
    const y = topY + ((baseY - topY) * i) / 6;
    const ww = topW + ((w - topW) * (y - topY)) / (baseY - topY);
    ctx.beginPath();
    ctx.moveTo(x - ww / 2, y);
    ctx.lineTo(x + ww / 2, y);
    ctx.stroke();
  }
  // Lamp room cap.
  ctx.fillStyle = '#3a3230';
  ctx.fillRect(x - topW / 2 - 8, topY - 34, topW + 16, 34);
  ctx.fillStyle = lit ? '#ffe9a8' : '#5a5348';
  ctx.fillRect(x - topW / 2, topY - 30, topW, 26);
  ctx.fillStyle = PALETTE.roofDark;
  ctx.beginPath();
  ctx.moveTo(x - topW / 2 - 12, topY - 34);
  ctx.lineTo(x, topY - 62);
  ctx.lineTo(x + topW / 2 + 12, topY - 34);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    const sweep = (time * 0.5) % (Math.PI * 2);
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffe9a8';
    ctx.translate(x, topY - 17);
    ctx.rotate(sweep);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(420, -26);
    ctx.lineTo(420, 26);
    ctx.closePath();
    ctx.fill();
    ctx.rotate(Math.PI);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(420, -26);
    ctx.lineTo(420, 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawGulls(ctx, time) {
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i++) {
    const x = 880 + i * 60 + Math.sin(time * 0.7 + i) * 8;
    const y = 170 + i * 26 + Math.cos(time * 0.9 + i) * 5;
    const flap = Math.sin(time * 5 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(x - 12, y - flap);
    ctx.quadraticCurveTo(x - 4, y + 2, x, y);
    ctx.quadraticCurveTo(x + 4, y + 2, x + 12, y - flap);
    ctx.stroke();
  }
}

// --- Scene painters ----------------------------------------------------------

function paintVillage(ctx, state, time) {
  skyGradient(ctx, PALETTE.skyDusk, PALETTE.skyDuskLow);
  drawSun(ctx, 1080, 330, 34);
  drawSea(ctx, 400, 470);
  drawGround(ctx, 470, SCENE_HEIGHT, PALETTE.sand);
  // Cottage (left), Tobin's hut (right), boats by the water.
  drawHouse(ctx, 36, 470, 120, 110, PALETTE.wall, PALETTE.roof);
  drawHouse(ctx, 880, 470, 150, 130, PALETTE.wallDark, PALETTE.roofDark);
  drawBoat(ctx, 560, 452);
  drawBoat(ctx, 700, 458);
  // Drying rack with fish.
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1010, 470);
  ctx.lineTo(1010, 420);
  ctx.moveTo(1070, 470);
  ctx.lineTo(1070, 420);
  ctx.moveTo(1000, 424);
  ctx.lineTo(1080, 424);
  ctx.stroke();
  ctx.fillStyle = '#c8d8de';
  for (let i = 0; i < 3; i++) {
    const fx = 1022 + i * 22;
    ctx.beginPath();
    ctx.ellipse(fx, 434, 8, 4, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Props that are also hotspots.
  if (!state.flags.tookOil) drawOilCan(ctx, 185, 452);
  if (!state.flags.tookFish) drawFishBasket(ctx, 640, 470);
  drawTobin(ctx, 955, 470, time);
  drawCat(ctx, 430, 500, time);
  // The lighthouse, far away down the path.
  drawLighthouseTower(ctx, 1225, 90, 470, 250, state.flags.lampLit, time);
}

function paintDoor(ctx, state, time) {
  skyGradient(ctx, PALETTE.skyDusk, '#c96a4a');
  drawSun(ctx, 200, 300, 28);
  drawSea(ctx, 400, 470);
  drawGround(ctx, 470, SCENE_HEIGHT, '#9a8a6a');
  drawGulls(ctx, time);
  // The tower, big and close now.
  drawLighthouseTower(ctx, 640, 190, 470, 90, state.flags.lampLit, time);
  // Brass door at the tower's foot.
  ctx.fillStyle = '#8a6a2a';
  roundRect(ctx, 596, 372, 88, 98, 8);
  ctx.fill();
  ctx.fillStyle = '#c9932a';
  ctx.fillRect(606, 382, 68, 78);
  ctx.strokeStyle = '#6e4a1e';
  ctx.lineWidth = 3;
  ctx.strokeRect(606, 382, 68, 78);
  ctx.beginPath();
  ctx.moveTo(640, 382);
  ctx.lineTo(640, 460);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(628, 424, 5, 0, Math.PI * 2);
  ctx.fill();
  // Rocky cliff edges.
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(0, 556);
  ctx.lineTo(120, 556);
  ctx.lineTo(180, 500);
  ctx.lineTo(140, 470);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1280, 470);
  ctx.lineTo(1280, 556);
  ctx.lineTo(1160, 556);
  ctx.lineTo(1100, 500);
  ctx.lineTo(1140, 470);
  ctx.closePath();
  ctx.fill();
}

function paintLampRoom(ctx, state, time) {
  // Interior: warm dark walls, big round windows on the sea.
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  g.addColorStop(0, '#3a2c22');
  g.addColorStop(1, '#241a12');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
  // Windows.
  for (const wx of [180, 1060]) {
    ctx.fillStyle = '#1c2340';
    ctx.beginPath();
    ctx.arc(wx, 300, 95, 0, Math.PI * 2);
    ctx.fill();
    const wg = ctx.createLinearGradient(wx, 210, wx, 390);
    wg.addColorStop(0, '#e8825a');
    wg.addColorStop(0.6, '#2e3a5c');
    wg.addColorStop(1, '#274b63');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(wx, 300, 84, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd682';
    ctx.beginPath();
    ctx.arc(wx + 30, 250, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a2c22';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(wx, 300, 84, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx - 84, 300);
    ctx.lineTo(wx + 84, 300);
    ctx.moveTo(wx, 216);
    ctx.lineTo(wx, 384);
    ctx.stroke();
  }
  drawGround(ctx, 500, SCENE_HEIGHT, '#4a3826');
  // Wick box (left).
  ctx.fillStyle = '#7a5230';
  roundRect(ctx, 150, 430, 80, 56, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(168, 420, 44, 14);
  ctx.fillStyle = '#2c2c34';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WICKS', 190, 468);
  // The great lamp, centre stage.
  const lx = 640;
  const ly = 330;
  if (state.flags.lampLit) {
    const glow = ctx.createRadialGradient(lx, ly, 10, lx, ly, 320);
    glow.addColorStop(0, 'rgba(255, 220, 130, 0.55)');
    glow.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 320, ly - 320, 640, 640);
  }
  // Pedestal.
  ctx.fillStyle = '#5f594f';
  ctx.fillRect(lx - 70, 470, 140, 30);
  ctx.fillRect(lx - 46, 430, 92, 40);
  // Brass base and glass lens.
  ctx.fillStyle = '#c9932a';
  ctx.beginPath();
  ctx.moveTo(lx - 60, 430);
  ctx.lineTo(lx + 60, 430);
  ctx.lineTo(lx + 40, 400);
  ctx.lineTo(lx - 40, 400);
  ctx.closePath();
  ctx.fill();
  const lens = ctx.createRadialGradient(lx, ly - 40, 8, lx, ly - 40, 90);
  if (state.flags.lampLit) {
    lens.addColorStop(0, '#fff6cf');
    lens.addColorStop(0.5, '#ffd682');
    lens.addColorStop(1, '#e8a83a');
  } else {
    lens.addColorStop(0, '#8a94a0');
    lens.addColorStop(0.5, '#5a6470');
    lens.addColorStop(1, '#3a424c');
  }
  ctx.fillStyle = lens;
  ctx.beginPath();
  ctx.arc(lx, ly - 40, 78, 0, Math.PI * 2);
  ctx.fill();
  // Fresnel rings.
  ctx.strokeStyle = 'rgba(60, 40, 10, 0.5)';
  ctx.lineWidth = 3;
  for (const r of [26, 50, 72]) {
    ctx.beginPath();
    ctx.arc(lx, ly - 40, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Oil level, when filled.
  if (state.flags.lampOiled) {
    ctx.fillStyle = '#7a5a1a';
    ctx.beginPath();
    ctx.ellipse(lx, 414, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cap and chimney.
  ctx.fillStyle = '#3a3230';
  ctx.beginPath();
  ctx.moveTo(lx - 50, 262);
  ctx.lineTo(lx + 50, 262);
  ctx.lineTo(lx + 30, 232);
  ctx.lineTo(lx - 30, 232);
  ctx.closePath();
  ctx.fill();
  // Stairs down (left edge).
  ctx.fillStyle = '#6e5a42';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(20, 500 - i * 12, 70 - i * 10, 10);
  }
}

const SCENE_PAINTERS = { village: paintVillage, door: paintDoor, lamp: paintLampRoom };

// --- Mira --------------------------------------------------------------------

function drawMira(ctx, x, y, facing, walking, time) {
  const bob = walking ? Math.abs(Math.sin(time * 10)) * 4 : Math.sin(time * 2) * 1;
  const legSwing = walking ? Math.sin(time * 10) * 10 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  // Legs.
  ctx.strokeStyle = '#3a2c22';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#2c2018';
  ctx.beginPath();
  ctx.ellipse(-6 + legSwing, -2, 8, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(6 - legSwing, -2, 8, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Teal coat.
  ctx.fillStyle = PALETTE.miraCoat;
  ctx.beginPath();
  ctx.moveTo(-14, -34);
  ctx.lineTo(-10, -78);
  ctx.lineTo(10, -78);
  ctx.lineTo(16, -34);
  ctx.closePath();
  ctx.fill();
  // Coat buttons.
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(0, -64, 2.5, 0, Math.PI * 2);
  ctx.arc(0, -52, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Arm.
  ctx.strokeStyle = PALETTE.miraCoat;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(8, -72);
  ctx.lineTo(16 + (walking ? Math.sin(time * 10) * 4 : 0), -52);
  ctx.stroke();
  // Red scarf, fluttering.
  ctx.fillStyle = PALETTE.miraScarf;
  ctx.fillRect(-12, -80, 24, 7);
  ctx.beginPath();
  ctx.moveTo(-10, -74);
  ctx.lineTo(-26 - Math.sin(time * 3) * 3, -68);
  ctx.lineTo(-8, -66);
  ctx.closePath();
  ctx.fill();
  // Head.
  ctx.fillStyle = PALETTE.miraSkin;
  ctx.beginPath();
  ctx.arc(2, -92, 12, 0, Math.PI * 2);
  ctx.fill();
  // Hair and bun.
  ctx.fillStyle = PALETTE.miraHair;
  ctx.beginPath();
  ctx.arc(0, -94, 12, Math.PI * 0.9, Math.PI * 1.95);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-10, -100, 6, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#241d16';
  ctx.beginPath();
  ctx.arc(7, -92, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// --- Hotspot markers, dialogue, inventory ------------------------------------

function drawHotspotMarkers(ctx, state, time) {
  for (const h of visibleHotspots(state)) {
    const hovered = state.hoverHotspot === h.id;
    const pulse = 1 + Math.sin(time * 3 + h.x) * 0.12;
    const r = 15 * pulse;
    ctx.save();
    ctx.globalAlpha = hovered ? 1 : 0.85;
    // Glowing ring.
    ctx.strokeStyle = PALETTE.hotspotRing;
    ctx.lineWidth = hovered ? 4 : 2.5;
    ctx.shadowColor = PALETTE.hotspotRing;
    ctx.shadowBlur = hovered ? 18 : 8;
    ctx.beginPath();
    ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Icon.
    ctx.fillStyle = '#fff8e0';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.icon, h.x, h.y + 1);
    // Label tag under the marker.
    const label = hotspotLabel(h, state);
    ctx.font = 'bold 13px sans-serif';
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = hovered ? 'rgba(24, 18, 12, 0.95)' : 'rgba(24, 18, 12, 0.75)';
    roundRect(ctx, h.x - w / 2, h.y + r + 6, w, 22, 11);
    ctx.fill();
    ctx.fillStyle = hovered ? PALETTE.hotspotRing : '#fff8e0';
    ctx.fillText(label, h.x, h.y + r + 18);
    ctx.restore();
  }
}

function drawDialogueBox(ctx, state) {
  const line = currentDialogueLine(state);
  if (!line) return;
  const y = SCENE_HEIGHT;
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.fillRect(0, y, CANVAS_WIDTH, DIALOGUE_HEIGHT);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, y, CANVAS_WIDTH, 3);
  const colour = SPEAKER_COLOURS[line.speaker] || '#fff8e0';
  ctx.fillStyle = colour;
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(line.speaker, 28, y + 30);
  ctx.fillStyle = '#f7efdc';
  ctx.font = '16px sans-serif';
  wrapText(ctx, line.text, 28, y + 58, CANVAS_WIDTH - 120, 22);
  // "Click to continue" hint.
  ctx.fillStyle = 'rgba(247, 239, 220, 0.7)';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', CANVAS_WIDTH - 24, y + DIALOGUE_HEIGHT - 12);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

function drawInventoryStrip(ctx, state) {
  const y = CANVAS_HEIGHT - INVENTORY_HEIGHT;
  ctx.fillStyle = PALETTE.stripBg;
  ctx.fillRect(0, y, CANVAS_WIDTH, INVENTORY_HEIGHT);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, y, CANVAS_WIDTH, 2);
  ctx.fillStyle = '#cbb98d';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('INVENTORY', 16, y + 40);
  for (const slot of inventorySlots(state)) {
    const selected = state.selectedItem === slot.itemId;
    const def = itemDef(slot.itemId);
    ctx.fillStyle = selected ? '#4a3a1a' : '#3a2f22';
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.hotspotRing : '#8a7a5a';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    ctx.fillStyle = '#fff8e0';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(def.icon, slot.x + slot.w / 2, slot.y + 26);
    ctx.font = '10px sans-serif';
    ctx.fillStyle = '#e8d9b0';
    ctx.fillText(def.name, slot.x + slot.w / 2, slot.y + 45);
  }
  // Hint text on the right of the strip.
  ctx.fillStyle = 'rgba(232, 217, 176, 0.85)';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(inventoryHint(state), CANVAS_WIDTH - 16, y + 40);
}

function drawObjectiveBar(ctx, state) {
  ctx.fillStyle = 'rgba(24, 18, 12, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 34);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(TITLE, 16, 23);
  ctx.fillStyle = '#f7efdc';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${GOAL_TEXT} — ${state.objective}`, CANVAS_WIDTH - 16, 23);
}

function drawEnding(ctx, state, time) {
  // Dawn breaks: warm gold over the whole screen.
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  g.addColorStop(0, '#f2b25a');
  g.addColorStop(0.55, '#e8825a');
  g.addColorStop(1, '#2e3a5c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawSun(ctx, 640, 300, 70);
  drawSea(ctx, 430, 560);
  drawLighthouseTower(ctx, 640, 190, 560, 120, true, time);
  // Light beams sweeping the sea.
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = '#ffe9a8';
  ctx.translate(640, 190);
  ctx.rotate((time * 0.4) % (Math.PI * 2));
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(500, -30);
  ctx.lineTo(500, 30);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Ending card.
  ctx.fillStyle = 'rgba(24, 18, 12, 0.85)';
  roundRect(ctx, 290, 120, 700, 300, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('The End', 640, 190);
  ctx.fillStyle = '#f7efdc';
  ctx.font = '19px sans-serif';
  ctx.fillText('The great lamp burns again, and its light sweeps the sea.', 640, 240);
  ctx.fillText('One by one, the fishing boats turn for home —', 640, 272);
  ctx.fillText('and Old Tobin is already telling everyone it was his key.', 640, 304);
  ctx.fillStyle = PALETTE.hotspotRing;
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Mira did it. The lighthouse is lit. — click to play again —', 640, 372);
}

// --- Top level -----------------------------------------------------------------

export function render(ctx, state, time) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (state.showEnding) {
    drawEnding(ctx, state, time);
    return;
  }
  const painter = SCENE_PAINTERS[state.scene];
  painter(ctx, state, time);
  drawMira(ctx, state.miraX, state.miraY, state.miraFacing, state.miraWalking, time);
  drawHotspotMarkers(ctx, state, time);
  drawObjectiveBar(ctx, state);
  drawDialogueBox(ctx, state);
  drawInventoryStrip(ctx, state);
}
