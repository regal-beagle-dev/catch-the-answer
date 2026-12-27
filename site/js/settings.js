// How fast the stars fall: what a player has set on this device, and what a grown-up has
// set for everyone.
//
// A player's choice is kept in the browser, not in the arcade: it belongs to the computer
// a kid is sitting at, and the youngest and the oldest may share one. A grown-up's is one
// of the arcade's settings for this game, one for each thing to practice, and where they
// have chosen a pace it is the pace, whatever the player set.

// Far enough apart to be seen at a glance: fast is twice as fast as normal.
export const PACES = [
  { pace: 'slow', name: 'Slow', times: 1.5 },
  { pace: 'normal', name: 'Normal', times: 1 },
  { pace: 'fast', name: 'Fast', times: 0.5 },
];

const KEPT_AS = 'catch-the-answer:pace';
const USUAL = 'normal';

const known = (pace) => PACES.some((each) => each.pace === pace);

/** The pace chosen on this device, or the usual one. */
export function pace(kept = globalThis.localStorage) {
  try {
    const chosen = kept.getItem(KEPT_AS);
    return known(chosen) ? chosen : USUAL;
  } catch {
    return USUAL;
  }
}

export function keepPace(chosen, kept = globalThis.localStorage) {
  if (!known(chosen)) return;
  try {
    kept.setItem(KEPT_AS, chosen);
  } catch {
    // A browser that keeps nothing plays at the usual pace next time.
  }
}

/** What a grown-up's setting says when they leave the pace to the player. */
export const UP_TO_THE_PLAYER = "player's choice";

/** The arcade's setting for one skill: `math.divide` is under `speed.divide`. */
export const speedKey = (skill) => `speed.${skill.split('.').pop()}`;

/** Whether a grown-up has chosen the pace for this skill. */
export const isSet = (skill, grownUps) => known(grownUps?.[speedKey(skill)]);

/** The pace a skill is played at: the grown-up's if they chose one, or else the player's. */
export const paceFor = (skill, grownUps, kept = globalThis.localStorage) =>
  isSet(skill, grownUps) ? grownUps[speedKey(skill)] : pace(kept);

/** How many times as long a star takes to fall at this pace. */
export const timesAsLong = (chosen) =>
  (PACES.find((each) => each.pace === chosen) ?? PACES[1]).times;
