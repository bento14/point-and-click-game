// dialogue.js — the dialogue box: who is speaking, what they say, and how the box
// answers a click or a key press. Dialogue is a queue of lines; clicking (or Enter)
// advances one line, and the last line closes the box.

import { currentDialogueLine, advanceDialogue, dialogueDone } from './state.js';

// True while a dialogue box is on screen with a line to read.
export function dialogueOpen(state) {
  return !!currentDialogueLine(state);
}

// Handle a click (or Enter/Space) while dialogue is showing. Returns true when the
// click was spent on the dialogue and should not also walk Mira somewhere.
export function handleDialogueClick(state) {
  if (!dialogueOpen(state)) return false;
  if (!dialogueDone(state)) {
    advanceDialogue(state);
    return true;
  }
  // Last line read: close the box.
  state.dialogue = [];
  state.dialogueIndex = 0;
  return true;
}

// The speaker colours used in the dialogue box.
export const SPEAKER_COLOURS = {
  Mira: '#f2c14e',
  'Old Tobin': '#7ec8c0',
  Pip: '#e8a0b4',
};
