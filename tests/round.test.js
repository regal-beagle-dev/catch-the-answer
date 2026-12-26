import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fallSeconds, levelName, Round } from '../site/js/round.js';

const play = (round, moves) => {
  for (const move of moves) round[move]();
  return round;
};
const times = (count, move) => Array(count).fill(move);

test('a round starts with three hearts, on the first question, with nothing scored', () => {
  const round = new Round(1);

  assert.equal(round.hearts, 3);
  assert.equal(round.number, 1);
  assert.equal(round.score, 0);
  assert.equal(round.over, false);
});

test('ten right answers win the round', () => {
  const round = play(new Round(2), times(10, 'caughtRight'));

  assert.equal(round.won, true);
  assert.equal(round.over, true);
  assert.deepEqual(round.result, {
    outcome: 'won',
    score: 1000,
    stats: { level: 2, right: 10, wrong: 0, missed: 0 },
  });
});

test('a wrong catch costs a heart and the question goes on', () => {
  const round = play(new Round(1), ['caughtWrong']);

  assert.equal(round.hearts, 2);
  assert.equal(round.number, 1);
  assert.equal(round.over, false);
});

test('the right answer after a wrong one scores half', () => {
  const round = play(new Round(1), ['caughtWrong', 'caughtRight', 'caughtRight']);

  assert.equal(round.score, 150);
  assert.equal(round.number, 3);
});

test('letting the right answer fall costs a heart and moves on', () => {
  const round = play(new Round(1), ['letFall']);

  assert.equal(round.hearts, 2);
  assert.equal(round.number, 2);
  assert.equal(round.score, 0);
});

test('the round is lost when the last heart goes, however it goes', () => {
  const wrong = play(new Round(3), ['caughtRight', ...times(3, 'caughtWrong')]);
  const fell = play(new Round(3), times(3, 'letFall'));

  assert.equal(wrong.lost, true);
  assert.deepEqual(wrong.result, {
    outcome: 'lost',
    score: 100,
    stats: { level: 3, right: 1, wrong: 3, missed: 0 },
  });
  assert.equal(fell.lost, true);
  assert.equal(fell.result.stats.missed, 3);
});

test('a round with a heart left at the tenth question is won, slips and all', () => {
  const round = play(new Round(1), ['caughtWrong', 'letFall', ...times(9, 'caughtRight')]);

  assert.equal(round.won, true);
  assert.equal(round.hearts, 1);
  assert.equal(round.result.stats.right, 9);
});

test('nothing counts once the round is over', () => {
  const won = play(new Round(1), [...times(10, 'caughtRight'), 'caughtRight', 'caughtWrong']);
  const lost = play(new Round(1), [...times(3, 'letFall'), 'caughtRight', 'letFall']);

  assert.equal(won.score, 1000);
  assert.equal(won.hearts, 3);
  assert.equal(lost.score, 0);
  assert.equal(lost.hearts, 0);
});

test('answers fall faster as the levels go up, but never too fast to reach', () => {
  assert.equal(fallSeconds(1), 9);
  assert.ok(fallSeconds(3) < fallSeconds(2));
  assert.equal(fallSeconds(50), 4);
});

test('a player can have the whole game slower or faster', () => {
  assert.equal(fallSeconds(1, 1.4), 9 * 1.4);
  assert.ok(fallSeconds(1, 0.65) < fallSeconds(1));
});

test('a level has a name the arcade keeps, and it never changes', () => {
  assert.equal(levelName(1), 'level-1');
  assert.equal(levelName(12), 'level-12');
});
