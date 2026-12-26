// One round: ten questions and three hearts.
//
// Catching the right answer scores, and more on the first try. Catching a wrong one, or
// letting the right one reach the ground, costs a heart. The round is won when the tenth
// question is answered with a heart left, and lost when the last heart goes.

export const QUESTIONS = 10;
export const HEARTS = 3;

const FIRST_TRY = 100;
const LATER_TRY = 50;

// Seconds an answer takes to fall. Slow enough at level 1 for a kid who is still counting
// on their fingers, and never so fast that it can't be reached. A player can ask for the
// whole game slower or faster: `timesAsLong` is how many times as long that makes it.
const SLOWEST = 9;
const FASTEST = 4;
export const fallSeconds = (level, timesAsLong = 1) =>
  Math.max(FASTEST, SLOWEST - (level - 1) * 0.75) * timesAsLong;

export const levelName = (level) => `level-${level}`;

export class Round {
  constructor(level) {
    this.level = level;
    this.hearts = HEARTS;
    this.answered = 0;
    this.score = 0;
    this.right = 0;
    this.wrong = 0;
    this.missed = 0;
    this.slipped = false;
  }

  get won() {
    return this.answered === QUESTIONS && this.hearts > 0;
  }

  get lost() {
    return this.hearts === 0;
  }

  get over() {
    return this.won || this.lost;
  }

  /** Which question is falling now, counted from 1. */
  get number() {
    return Math.min(this.answered + 1, QUESTIONS);
  }

  caughtRight() {
    if (this.over) return;
    this.score += this.slipped ? LATER_TRY : FIRST_TRY;
    this.right += 1;
    this.next();
  }

  caughtWrong() {
    if (this.over) return;
    this.wrong += 1;
    this.slipped = true;
    this.hearts -= 1;
  }

  /** The right answer reached the ground. */
  letFall() {
    if (this.over) return;
    this.missed += 1;
    this.hearts -= 1;
    if (!this.lost) this.next();
  }

  next() {
    this.answered += 1;
    this.slipped = false;
  }

  /** What the arcade is told when the round ends. */
  get result() {
    return {
      outcome: this.won ? 'won' : 'lost',
      score: this.score,
      stats: { level: this.level, right: this.right, wrong: this.wrong, missed: this.missed },
    };
  }
}
