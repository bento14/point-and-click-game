// state.js — the whole game state in one plain object, plus the small
// inventory helpers every module uses. No module keeps a second copy of
// what lives here.

export function createGameState() {
  return {
    scene: 'front',
    bimaX: 300,
    bimaTargetX: 300,
    bimaFacing: 1,
    walking: false,
    walkBob: 0,
    pendingAction: null, // { hotspot, itemId } to run once Bima arrives
    selectedItem: null, // inventory id, or null
    hoveredHotspot: null,
    focusedIndex: 0,
    mouseX: 0,
    mouseY: 0,
    time: 0,
    won: false,
    // What Bima carries. The cover shot needs two objects here from the start.
    inventory: [
      { id: 'spoon', name: 'Wooden Spoon', color: '#c98f4e', glyph: 'spoon' },
      { id: 'jar', name: 'Empty Jar', color: '#9fc3d8', glyph: 'jar' },
    ],
    // Story memory: Sari and Kunang remember what Bima did, and their
    // dialogue changes because of it.
    flags: {
      metSari: false,
      tradedHoney: false,
      sawYeast: false,
      yeastFetched: false,
      hasFlour: false,
      hasCinnamon: false,
      doughMade: false,
      ovenSung: false,
    },
    dialogue: [], // queued lines: { speaker, text }
    dialogueOpen: false,
    dialogueSpeaker: '',
    dialogueText: '',
  };
}

export function hasItem(state, id) {
  return state.inventory.some((item) => item.id === id);
}

export function addItem(state, item) {
  if (!hasItem(state, item.id)) state.inventory.push(item);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item.id !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

export function itemById(state, id) {
  return state.inventory.find((item) => item.id === id) ?? null;
}
