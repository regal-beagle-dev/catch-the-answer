import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readSave } from '../site/js/progress.js';

test('a save is the skill and the level reached', () => {
  assert.deepEqual(readSave({ skill: 'math.multiply', level: 4 }), {
    skill: 'math.multiply',
    level: 4,
  });
});

test('what else a save holds is left behind', () => {
  assert.deepEqual(readSave({ skill: 'math.add', level: 2, best: 900 }), {
    skill: 'math.add',
    level: 2,
  });
});

for (const [what, data] of [
  ['no save', null],
  ['a save that isn’t an object', 'math.add'],
  ['a skill the game doesn’t have', { skill: 'math.calculus', level: 2 }],
  ['no level', { skill: 'math.add' }],
  ['a level below the first', { skill: 'math.add', level: 0 }],
  ['a level that isn’t whole', { skill: 'math.add', level: 2.5 }],
  ['another game’s save', { mode: 'robot', turn: 'X', cells: [] }],
]) {
  test(`${what} is not a place to continue from`, () => {
    assert.equal(readSave(data), null);
  });
}
