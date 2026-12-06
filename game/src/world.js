// world.js — the world itself: three scenes, their hotspots, and the story logic that
// runs when Mira reaches one. A hotspot answers in one of three ways: a plain look or
// talk, a take, or a use of an inventory item on it. NPCs remember what Mira did —
// Tobin the fisherman changes what he says once she has helped him.

import { ITEM_DEFS } from './state.js';

function say(lines) {
  return { type: 'say', lines };
}
function go(scene) {
  return { type: 'go', scene };
}
function win() {
  return { type: 'win' };
}

const TOBIN_FIRST = [
  { speaker: 'Old Tobin', text: 'Mira! The light is out, and my boys are still out on the water. If that lamp stays dark, they will never find the harbour.' },
  { speaker: 'Mira', text: 'I am going to relight it, Tobin. But the lighthouse door is locked, and I have no key.' },
  { speaker: 'Old Tobin', text: 'The key? Aye, I keep it — the keeper trusted me with it. But my supper is still swimming, lass. Bring me a fat fish, and the key is yours.' },
];
const TOBIN_NO_FISH = [
  { speaker: 'Old Tobin', text: 'No fish, no key, lass. That is the deal. My basket by the boats usually has a fat one in it.' },
];
const TOBIN_TRADE = [
  { speaker: 'Old Tobin', text: 'A fat one! You have an eye for fish, Mira. Here — the brass key. The keeper stamped it with a wave so no one would mistake it.' },
  { speaker: 'Mira', text: 'Thank you, Tobin. I will have that lamp burning before the boats turn for home.' },
  { speaker: 'Old Tobin', text: 'Mind the stairs, lass. And when the light comes back on — that will be my doing too, mind!' },
];
const TOBIN_AFTER = [
  { speaker: 'Old Tobin', text: 'You have the key now, lass. The lighthouse door is waiting, and so are my boys out on the water.' },
];
const TOBIN_LIT = [
  { speaker: 'Old Tobin', text: 'Look at her shine! My boys will see that light from halfway to the horizon. You did it, Mira — and do not forget who lent you the key!' },
];

export const SCENES = {
  village: {
    id: 'village',
    name: 'Village Lane',
    groundY: 470,
    spawnX: 300,
    hotspots: [
      {
        id: 'oil', label: 'Oil Can', x: 185, y: 428, r: 42, icon: '◉', walkX: 240,
        visible: (s) => !s.flags.tookOil,
        onUse: (s) => {
          s.flags.tookOil = true;
          s.objective = 'Bring a fish to Old Tobin, and trade it for the brass key.';
          return { type: 'take', item: 'oil', lines: [
            { speaker: 'Mira', text: 'A can of lamp oil, left by the harbour shed. Heavy — and full. This is exactly what the lamp needs.' },
          ] };
        },
      },
      {
        id: 'fish', label: 'Fish Basket', x: 640, y: 452, r: 46, icon: '><>', walkX: 600,
        visible: (s) => !s.flags.tookFish,
        onUse: (s) => {
          s.flags.tookFish = true;
          return { type: 'take', item: 'fish', lines: [
            { speaker: 'Mira', text: 'One fat fish, still flopping. Tobin said a fish would buy the lighthouse key.' },
          ] };
        },
      },
      {
        id: 'tobin', label: 'Old Tobin', x: 955, y: 420, r: 56, icon: '⚓', walkX: 880,
        onUse: (s) => {
          if (s.flags.lampLit) return say(TOBIN_LIT);
          if (s.flags.tobinHelped) return say(TOBIN_AFTER);
          if (s.inventory.includes('fish')) {
            s.flags.tobinHelped = true;
            s.flags.metTobin = true;
            s.inventory = s.inventory.filter((i) => i !== 'fish');
            s.inventory.push('key');
            s.objective = 'Unlock the lighthouse door with the brass key.';
            return { type: 'trade', lines: TOBIN_TRADE };
          }
          if (s.flags.metTobin) return say(TOBIN_NO_FISH);
          s.flags.metTobin = true;
          return say(TOBIN_FIRST);
        },
      },
      {
        id: 'cat', label: 'Pip the Cat', x: 430, y: 486, r: 34, icon: '🐾', walkX: 470,
        onUse: (s) => {
          s.flags.pettedCat = true;
          let hint = 'Pip purrs and butts her head against your hand. Somewhere out there, a lighthouse is waiting.';
          if (!s.flags.tookOil) hint = 'Pip trots toward the harbour shed and meows at a rusty oil can. Cats know where the useful things are.';
          else if (!s.flags.tobinHelped) hint = 'Pip stares at Old Tobin, then at the fish basket, then at you. Even the cat has worked out the deal.';
          else if (!s.flags.doorUnlocked) hint = 'Pip pads toward the lighthouse path and looks back at you, tail high. The door, she seems to say. The door.';
          else if (!s.flags.lampLit) hint = 'Pip curls up on the warm step and watches the lighthouse. Oil, then wick, then a spark — she has seen the keeper do it a hundred times.';
          return say([
            { speaker: 'Mira', text: hint },
            { speaker: 'Pip', text: 'Mrrp.' },
          ]);
        },
      },
      {
        id: 'cottage', label: "Mira's Cottage", x: 90, y: 360, r: 58, icon: '⌂', walkX: 150,
        onUse: () => say([
          { speaker: 'Mira', text: 'My cottage. Tools on every shelf, half-finished gadgets on every table. The keeper used to say I was born with a spanner in my hand.' },
        ]),
      },
      {
        id: 'path', label: 'Path to the Lighthouse', x: 1190, y: 440, r: 52, icon: '➜', walkX: 1160,
        onUse: () => go('door'),
      },
    ],
  },

  door: {
    id: 'door',
    name: 'Lighthouse Door',
    groundY: 470,
    spawnX: 180,
    hotspots: [
      {
        id: 'door', label: 'Brass Door', x: 640, y: 380, r: 70, icon: '⚿', walkX: 640,
        labelFor: (s) => (s.flags.doorUnlocked ? 'Enter the Lighthouse' : 'Brass Door'),
        onUse: (s) => {
          if (s.flags.doorUnlocked) return go('lamp');
          return say([
            { speaker: 'Mira', text: 'Locked tight. The brass keyhole is stamped with a wave — the same stamp as the key Tobin keeps.' },
          ]);
        },
        onUseWith: (s, item) => {
          if (item === 'key') {
            s.flags.doorUnlocked = true;
            s.objective = 'Climb to the lamp room and relight the great lamp.';
            return { type: 'unlock', lines: [
              { speaker: 'Mira', text: 'The brass key turns with a heavy clunk. The door swings open — salt air, dust, and the smell of old lamp oil.' },
            ] };
          }
          return say([{ speaker: 'Mira', text: `That will not open a lighthouse door. The keyhole wants a key — a brass one, stamped with a wave.` }]);
        },
      },
      {
        id: 'tower', label: 'The Tower', x: 430, y: 250, r: 60, icon: '▲', walkX: 470,
        onUse: (s) => say([
          { speaker: 'Mira', text: s.flags.lampLit
            ? 'The lamp room glows gold against the dusk. From here, the whole village looks safe.'
            : 'The tower stands dark against the evening sky. No light in the lamp room — no wonder the boats are nervous.' },
        ]),
      },
      {
        id: 'gulls', label: 'Gulls', x: 920, y: 200, r: 46, icon: '≋', walkX: 880,
        onUse: () => say([
          { speaker: 'Mira', text: 'Gulls circling the tower, crying at the dark lamp. Even the birds know something is wrong.' },
        ]),
      },
      {
        id: 'back', label: 'Back to the Village', x: 90, y: 460, r: 48, icon: '➜', walkX: 120,
        onUse: () => go('village'),
      },
    ],
  },

  lamp: {
    id: 'lamp',
    name: 'Lamp Room',
    groundY: 500,
    spawnX: 180,
    hotspots: [
      {
        id: 'lamp', label: 'The Great Lamp', x: 640, y: 330, r: 90, icon: '✦', walkX: 640,
        labelFor: (s) => (s.flags.lampLit ? 'The Great Lamp (lit)' : 'The Great Lamp'),
        onUse: (s) => {
          if (s.flags.lampLit) return say([{ speaker: 'Mira', text: 'The great lamp burns bright and steady. The light sweeps the sea, and every boat will find its way home.' }]);
          if (!s.flags.lampOiled) return say([{ speaker: 'Mira', text: 'The great lamp is dry as a bone. It needs lamp oil before anything else will work.' }]);
          if (!s.flags.lampWicked) return say([{ speaker: 'Mira', text: 'The lamp has oil, but the old wick is burnt to a stump. It needs a fresh wick.' }]);
          return say([{ speaker: 'Mira', text: 'Oil in, fresh wick in. All it needs now is a spark — my tinderbox will do it.' }]);
        },
        onUseWith: (s, item) => {
          if (s.flags.lampLit) return say([{ speaker: 'Mira', text: 'It is already burning bright. Leave it be.' }]);
          if (item === 'oil') {
            if (s.flags.lampOiled) return say([{ speaker: 'Mira', text: 'The lamp is already full of oil.' }]);
            s.flags.lampOiled = true;
            s.inventory = s.inventory.filter((i) => i !== 'oil');
            return { type: 'pour', lines: [{ speaker: 'Mira', text: 'Glug, glug. The lamp drinks the oil. Now it needs a fresh wick.' }] };
          }
          if (item === 'wick') {
            if (!s.flags.lampOiled) return say([{ speaker: 'Mira', text: 'A wick in a dry lamp is no good. Oil first, then the wick.' }]);
            if (s.flags.lampWicked) return say([{ speaker: 'Mira', text: 'The fresh wick is already in place.' }]);
            s.flags.lampWicked = true;
            s.inventory = s.inventory.filter((i) => i !== 'wick');
            return { type: 'wick', lines: [{ speaker: 'Mira', text: 'The fresh wick slides in and soaks up the oil. One spark, and we will have light.' }] };
          }
          if (item === 'tinderbox') {
            if (!s.flags.lampOiled) return say([{ speaker: 'Mira', text: 'Strike a spark in a dry lamp? Nothing to catch. It needs oil first.' }]);
            if (!s.flags.lampWicked) return say([{ speaker: 'Mira', text: 'A spark would only burn the old stump. It needs a fresh wick first.' }]);
            s.flags.lampLit = true;
            s.objective = 'The lighthouse is lit!';
            return win();
          }
          if (item === 'fish') return say([{ speaker: 'Mira', text: 'The lamp does not eat fish. Tobin does — that is who the fish is for.' }]);
          if (item === 'key') return say([{ speaker: 'Mira', text: 'The lamp has no keyhole. The key already did its job at the door.' }]);
          return say([{ speaker: 'Mira', text: `That does not belong on the lamp.` }]);
        },
      },
      {
        id: 'wickbox', label: 'Wick Box', x: 190, y: 430, r: 44, icon: '▤', walkX: 230,
        onUse: (s) => say([
          { speaker: 'Mira', text: s.flags.lampWicked
            ? 'The wick box is empty now — its last good wick is burning in the lamp.'
            : 'A tin box of spare wicks. I already carry one; the keeper always said a tinkerer keeps a spare.' },
        ]),
      },
      {
        id: 'seawindow', label: 'Sea Window', x: 1060, y: 300, r: 54, icon: '◐', walkX: 1000,
        onUse: (s) => say([
          { speaker: 'Mira', text: s.flags.lampLit
            ? 'Through the glass, the fishing boats are turning for home, following the light. They made it.'
            : 'Through the glass: grey sea, grey sky, and somewhere out there, boats waiting for a light that is not there yet.' },
        ]),
      },
      {
        id: 'stairs', label: 'Stairs Down', x: 90, y: 480, r: 48, icon: '➜', walkX: 120,
        onUse: () => go('door'),
      },
    ],
  },
};

export function visibleHotspots(state) {
  const scene = SCENES[state.scene];
  return scene.hotspots.filter((h) => !h.visible || h.visible(state));
}

export function hotspotLabel(hotspot, state) {
  if (hotspot.labelFor) return hotspot.labelFor(state);
  return hotspot.label;
}

export function itemName(itemId) {
  return ITEM_DEFS[itemId] ? ITEM_DEFS[itemId].name : itemId;
}
