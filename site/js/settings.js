// What a player has set on this device: how fast the stars fall.
//
// It is kept in the browser, not in the arcade: it belongs to the computer a kid is
// sitting at, and the youngest and the oldest may share one.

export const PACES = [
  { pace: 'slow', name: 'Slow', times: 1.4 },
  { pace: 'normal', name: 'Normal', times: 1 },
  { pace: 'fast', name: 'Fast', times: 0.65 },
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

/** How many times as long a star takes to fall at this pace. */
export const timesAsLong = (chosen) =>
  (PACES.find((each) => each.pace === chosen) ?? PACES[1]).times;
