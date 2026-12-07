// world.js — the three scenes of The Midnight Bakery, their hotspots and
// the story puzzles. Every puzzle is solved from the story, never by
// combining everything with everything: flour from the bin, moon-yeast
// fetched by Kunang, honey traded from Sari for cinnamon, dough mixed in
// the bowl, and the sleeping oven woken by Kunang's song.

import { addItem, hasItem, removeItem } from './state.js';
import { queueDialogue, say } from './dialogue.js';
import { playBakeChord, playChime, playPickup, playSnore } from './audio.js';

const ITEMS = {
  flour: { id: 'flour', name: 'Flour Sack', color: '#f7f0dc', glyph: 'flour' },
  yeast: { id: 'yeast', name: 'Moon-Yeast', color: '#b8e6ff', glyph: 'yeast' },
  cinnamon: { id: 'cinnamon', name: 'Cinnamon', color: '#a85b2a', glyph: 'cinnamon' },
  honey: { id: 'honey', name: 'Honey Pot', color: '#e8a91c', glyph: 'honey' },
  dough: { id: 'dough', name: 'Dawn Dough', color: '#e8d5a8', glyph: 'dough' },
};

function missingIngredients(state) {
  const missing = [];
  if (!hasItem(state, 'flour')) missing.push('flour');
  if (!hasItem(state, 'yeast')) missing.push('moon-yeast');
  if (!hasItem(state, 'honey')) missing.push('honey');
  return missing;
}

function mixTheDough(state) {
  const missing = missingIngredients(state);
  if (missing.length > 0) {
    say(
      state,
      'Bima',
      `The bowl is waiting. I still need ${missing.join(' and ')} before I can mix the dough.`,
    );
    return;
  }
  removeItem(state, 'flour');
  removeItem(state, 'yeast');
  removeItem(state, 'honey');
  addItem(state, ITEMS.dough);
  state.flags.doughMade = true;
  playChime();
  queueDialogue(state, 'Bima', [
    'Flour, moon-yeast, honey — in they go. The spoon turns by itself, almost.',
    'Look at that dough glow. The dawn loaf is nearly real. Now the oven must wake.',
  ]);
}

function talkToSari(state) {
  const f = state.flags;
  if (!f.metSari) {
    f.metSari = true;
    queueDialogue(state, 'Sari', [
      'Bima! Baking at midnight again? The whole street smells of cinnamon already.',
      'I have the last pot of wild honey. It is yours — if you bring me cinnamon from your pantry. My tea has been plain for a week.',
    ]);
    return;
  }
  if (!f.tradedHoney && hasItem(state, 'cinnamon')) {
    removeItem(state, 'cinnamon');
    addItem(state, ITEMS.honey);
    f.tradedHoney = true;
    playPickup();
    queueDialogue(state, 'Sari', [
      'Cinnamon! Oh, you remembered. Here — the honey, as promised.',
      'But listen: the first slice of that dawn loaf is mine. I will remember this, baker.',
    ]);
    return;
  }
  if (f.tradedHoney) {
    say(
      state,
      'Sari',
      'The honey is yours, the promise is mine: first slice of the dawn loaf, remember? My kettle is already on.',
    );
    return;
  }
  say(
    state,
    'Sari',
    'Cinnamon, Bima. A stick or two from your pantry, and the honey pot is yours. I do not forget a promise — and I do not forget a debt either.',
  );
}

function talkToKunang(state) {
  const f = state.flags;
  if (state.scene === 'pantry') {
    if (f.sawYeast && !f.yeastFetched) {
      f.yeastFetched = true;
      addItem(state, ITEMS.yeast);
      playChime();
      queueDialogue(state, 'Kunang', [
        'Up I go! Little wings, big jar — got it!',
        'Moon-yeast! It sparkles like it remembers the moon. Keep it safe, Bima.',
      ]);
      return;
    }
    if (f.yeastFetched) {
      say(state, 'Kunang', 'The jar is empty now, but my light is not. Where to next, Bima?');
      return;
    }
    say(
      state,
      'Kunang',
      'Something glints on the high shelf, Bima. Too high for you — but not for a firefly. Take a look first!',
    );
    return;
  }
  if (state.scene === 'oven') {
    if (hasItem(state, 'dough') && !f.ovenSung) {
      f.ovenSung = true;
      playChime();
      queueDialogue(state, 'Kunang', [
        'A song for a sleepy oven? I know just the one — my grandmother taught the fireflies!',
        'Hear that hum? The oven is listening now. Put the dough in, Bima, quick!',
      ]);
      return;
    }
    if (f.ovenSung) {
      say(state, 'Kunang', 'The oven is awake and humming my song. Bake, Bima, bake!');
      return;
    }
    say(
      state,
      'Kunang',
      'The oven will not wake for shouting. It wants dough first — and then a little song.',
    );
    return;
  }
  say(
    state,
    'Kunang',
    'I will light your way, Bima. The pantry hides what you need — flour, cinnamon, and something sparkling up high.',
  );
}

function useOven(state, api) {
  const f = state.flags;
  if (state.won) {
    say(state, 'Bima', 'The dawn loaf is baked. Smell that? Sunrise is coming, and so is breakfast.');
    return;
  }
  if (!hasItem(state, 'dough')) {
    playSnore();
    say(
      state,
      'Oven',
      'Zzz... rrrumble... The great oven snores. It will not wake for an empty baker — it wants the dawn dough.',
    );
    return;
  }
  if (!f.ovenSung) {
    playSnore();
    say(
      state,
      'Oven',
      'Zzz... The oven stirs, then settles. It is still asleep — it needs a song before it will bake. Kunang knows one.',
    );
    return;
  }
  removeItem(state, 'dough');
  state.won = true;
  playBakeChord();
  api.winGame();
  queueDialogue(state, 'Bima', [
    'In goes the dough — and the oven wakes, warm and humming!',
    'The dawn loaf rises, golden as sunrise. We did it, Kunang. We really did it.',
  ]);
}

function useYeastJar(state) {
  const f = state.flags;
  if (f.yeastFetched) {
    say(state, 'Bima', 'The high shelf is empty now. Kunang carried the moon-yeast down safe.');
    return;
  }
  f.sawYeast = true;
  say(
    state,
    'Bima',
    'The moon-yeast jar — right up on the highest shelf! My arms are too short... but Kunang could fly up there.',
  );
}

function useFlourBin(state) {
  if (state.flags.hasFlour) {
    say(state, 'Bima', 'The flour bin is empty now. What I took is already in my bag.');
    return;
  }
  state.flags.hasFlour = true;
  addItem(state, ITEMS.flour);
  playPickup();
  say(state, 'Bima', 'Flour, fresh from the mill. One sack for the dawn loaf — the rest can wait.');
}

function useCinnamon(state) {
  if (state.flags.hasCinnamon) {
    say(state, 'Bima', 'Only dust left where the cinnamon was. Sari has the rest now.');
    return;
  }
  state.flags.hasCinnamon = true;
  addItem(state, ITEMS.cinnamon);
  playPickup();
  say(state, 'Bima', 'Cinnamon sticks, warm as a hug. Sari has been asking for these all week...');
}

// Each hotspot: where it sits, where Bima walks to, and what happens when
// he uses it — or when an inventory item is used on it.
export const SCENES = {
  front: {
    name: 'Bakery Front',
    hotspots: [
      {
        id: 'pantryDoor',
        label: 'Pantry Door',
        x: 132,
        y: 356,
        r: 34,
        walkX: 150,
        verb: 'Enter the pantry',
        onUse(state, api) {
          api.goToScene('pantry');
        },
      },
      {
        id: 'ovenDoor',
        label: 'Oven Room Door',
        x: 636,
        y: 352,
        r: 36,
        walkX: 636,
        verb: 'Enter the oven room',
        onUse(state, api) {
          api.goToScene('oven');
        },
      },
      {
        id: 'sari',
        label: "Sari's Stall",
        x: 1048,
        y: 296,
        r: 42,
        walkX: 948,
        verb: 'Talk to Sari',
        onUse(state) {
          talkToSari(state);
        },
        onUseItem(state, _api, itemId) {
          if (itemId === 'cinnamon') talkToSari(state);
          else say(state, 'Sari', 'Sweet of you, but I only trade in cinnamon tonight.');
        },
      },
      {
        id: 'kunang',
        label: 'Kunang the Firefly',
        x: 1178,
        y: 148,
        r: 26,
        walkX: 1060,
        verb: 'Talk to Kunang',
        onUse(state) {
          talkToKunang(state);
        },
      },
    ],
  },
  pantry: {
    name: 'Pantry',
    hotspots: [
      {
        id: 'flourBin',
        label: 'Flour Bin',
        x: 300,
        y: 398,
        r: 38,
        walkX: 300,
        verb: 'Take some flour',
        onUse(state) {
          useFlourBin(state);
        },
      },
      {
        id: 'cinnamon',
        label: 'Cinnamon Sticks',
        x: 640,
        y: 378,
        r: 30,
        walkX: 640,
        verb: 'Take the cinnamon',
        onUse(state) {
          useCinnamon(state);
        },
      },
      {
        id: 'yeastJar',
        label: 'Moon-Yeast Jar',
        x: 980,
        y: 168,
        r: 30,
        walkX: 900,
        verb: 'Reach for the jar',
        onUse(state) {
          useYeastJar(state);
        },
      },
      {
        id: 'kunang',
        label: 'Kunang the Firefly',
        x: 700,
        y: 198,
        r: 26,
        walkX: 700,
        verb: 'Ask Kunang for help',
        onUse(state) {
          talkToKunang(state);
        },
      },
      {
        id: 'frontDoor',
        label: 'Door to the Front',
        x: 92,
        y: 358,
        r: 34,
        walkX: 112,
        verb: 'Back to the front',
        onUse(state, api) {
          api.goToScene('front');
        },
      },
    ],
  },
  oven: {
    name: 'Oven Room',
    hotspots: [
      {
        id: 'oven',
        label: 'Sleeping Oven',
        x: 640,
        y: 300,
        r: 62,
        walkX: 640,
        verb: 'Wake the oven',
        onUse(state, api) {
          useOven(state, api);
        },
        onUseItem(state, api, itemId) {
          if (itemId === 'dough') useOven(state, api);
          else if (itemId === 'spoon') say(state, 'Bima', 'I tap the oven with my spoon. It snores louder. No — it needs dough and a song.');
          else say(state, 'Bima', 'The oven has no use for that. It wants dough, and then a song.');
        },
      },
      {
        id: 'bowl',
        label: 'Mixing Bowl',
        x: 330,
        y: 420,
        r: 34,
        walkX: 330,
        verb: 'Mix the dough',
        onUse(state) {
          mixTheDough(state);
        },
        onUseItem(state, _api, itemId) {
          if (itemId === 'spoon') say(state, 'Bima', 'I stir the bowl with my spoon. It needs the real ingredients first: flour, moon-yeast and honey.');
          else if (itemId === 'flour' || itemId === 'yeast' || itemId === 'honey') mixTheDough(state);
          else say(state, 'Bima', 'That does not belong in the dough. Flour, moon-yeast and honey — that is the recipe.');
        },
      },
      {
        id: 'rack',
        label: 'Dough Rack',
        x: 1010,
        y: 380,
        r: 32,
        walkX: 950,
        verb: 'Look at the rack',
        onUse(state) {
          if (state.won) say(state, 'Bima', 'The rack is ready for the dawn loaf — golden, warm, and all ours.');
          else say(state, 'Bima', 'Empty racks, waiting. By sunrise one of them will hold the dawn loaf — if I hurry.');
        },
      },
      {
        id: 'kunang',
        label: 'Kunang the Firefly',
        x: 1060,
        y: 168,
        r: 26,
        walkX: 960,
        verb: 'Ask Kunang to sing',
        onUse(state) {
          talkToKunang(state);
        },
      },
      {
        id: 'frontDoor',
        label: 'Door to the Front',
        x: 112,
        y: 358,
        r: 34,
        walkX: 132,
        verb: 'Back to the front',
        onUse(state, api) {
          api.goToScene('front');
        },
      },
    ],
  },
};

export function hotspotsForScene(state) {
  return SCENES[state.scene].hotspots;
}

export function sceneName(state) {
  return SCENES[state.scene].name;
}

// Run a hotspot's action after Bima walks there. When an inventory item
// is selected, the item is used on the hotspot instead.
export function runHotspotUse(state, hotspot, api, itemId = null) {
  if (itemId && hotspot.onUseItem) {
    hotspot.onUseItem(state, api, itemId);
    return;
  }
  hotspot.onUse(state, api);
}
