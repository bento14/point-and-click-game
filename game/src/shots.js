// shots.js — the maker's screenshot presets. Each ?shot= value puts the
// game into a real, reachable state (the same states a player reaches by
// playing), so the screenshots are honest renders of the game's own code.

import { addItem } from './state.js';

function showLine(state, speaker, text, rest = []) {
  state.dialogueOpen = true;
  state.dialogueSpeaker = speaker;
  state.dialogueText = text;
  state.dialogue = rest.map((line) => ({ speaker, text: line }));
}

export function applyShotPreset(state, shot) {
  if (shot === 'start') {
    // The cover: bakery front, Bima, three-plus hotspots, a dialogue line,
    // and two objects in the inventory strip.
    state.scene = 'front';
    state.bimaX = 300;
    state.bimaTargetX = 300;
    showLine(
      state,
      'Bima',
      'Midnight already. The dawn loaf must be in the oven before sunrise — and I still need flour, moon-yeast, and honey.',
      ['Kunang, my little firefly friend, will light the way. Click a glowing circle and I will walk over and use it.'],
    );
  } else if (shot === 'play') {
    // Mid-puzzle: the pantry, flour and moon-yeast already gathered.
    state.scene = 'pantry';
    state.bimaX = 320;
    state.bimaTargetX = 320;
    state.flags.hasFlour = true;
    state.flags.sawYeast = true;
    state.flags.yeastFetched = true;
    addItem(state, { id: 'flour', name: 'Flour Sack', color: '#f7f0dc', glyph: 'flour' });
    addItem(state, { id: 'yeast', name: 'Moon-Yeast', color: '#b8e6ff', glyph: 'yeast' });
    showLine(
      state,
      'Kunang',
      'Moon-yeast! It sparkles like it remembers the moon. Now the cinnamon — Sari is waiting for it.',
    );
  } else if (shot === 'bake') {
    // Late game: the oven room, dough mixed, the oven awake and glowing.
    state.scene = 'oven';
    state.bimaX = 500;
    state.bimaTargetX = 500;
    state.flags.doughMade = true;
    state.flags.ovenSung = true;
    state.flags.tradedHoney = true;
    addItem(state, { id: 'dough', name: 'Dawn Dough', color: '#e8d5a8', glyph: 'dough' });
    showLine(
      state,
      'Bima',
      'The dough glows, the oven hums Kunang’s song. One push of the dough into the mouth — and sunrise will smell like bread.',
    );
  } else if (shot === 'end') {
    // The ending: the dawn loaf baked, sunrise in the window. Bima stands
    // aside (x 500) so the golden loaf in the oven mouth stays visible.
    state.scene = 'oven';
    state.bimaX = 500;
    state.bimaTargetX = 500;
    state.flags.doughMade = true;
    state.flags.ovenSung = true;
    state.flags.tradedHoney = true;
    state.won = true;
    showLine(
      state,
      'Bima',
      'The dawn loaf rises, golden as sunrise. We did it, Kunang. We really did it.',
    );
  }
}
