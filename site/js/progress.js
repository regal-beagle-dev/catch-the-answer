// What is read back from a save: the skill a player was practising, and the level they
// had reached.

import { SKILLS } from './questions.js';

// A save as this version writes it, or null for anything else: no save, one from a
// version that kept something different, or one that couldn't be a real place to be.
export function readSave(data) {
  const valid =
    data !== null &&
    typeof data === 'object' &&
    SKILLS.some((each) => each.skill === data.skill) &&
    Number.isInteger(data.level) &&
    data.level >= 1;
  return valid ? { skill: data.skill, level: data.level } : null;
}
