// dialogue.js — the dialogue box queue. Lines are queued in order and
// shown one at a time; a click (or Enter / Space) advances to the next.

export function queueDialogue(state, speaker, lines) {
  for (const text of lines) state.dialogue.push({ speaker, text });
  if (!state.dialogueOpen) advanceDialogue(state);
}

export function say(state, speaker, text) {
  queueDialogue(state, speaker, [text]);
}

export function advanceDialogue(state) {
  const next = state.dialogue.shift();
  if (next) {
    state.dialogueOpen = true;
    state.dialogueSpeaker = next.speaker;
    state.dialogueText = next.text;
  } else {
    state.dialogueOpen = false;
    state.dialogueSpeaker = '';
    state.dialogueText = '';
  }
}

export function closeDialogue(state) {
  state.dialogue = [];
  advanceDialogue(state);
}

export function dialogueIsOpen(state) {
  return state.dialogueOpen;
}
