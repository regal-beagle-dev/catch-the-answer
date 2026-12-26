import assert from 'node:assert/strict';
import { test } from 'node:test';
import { keepPace, pace, PACES, timesAsLong } from '../site/js/settings.js';

const shelf = () => {
  const held = new Map();
  return { getItem: (key) => held.get(key) ?? null, setItem: (key, value) => held.set(key, value) };
};
const broken = {
  getItem() {
    throw new Error('storage is off');
  },
  setItem() {
    throw new Error('storage is off');
  },
};

test('until someone chooses, the stars fall at the usual pace', () => {
  assert.equal(pace(shelf()), 'normal');
});

test('a pace that was chosen is the pace next time', () => {
  const kept = shelf();
  keepPace('slow', kept);

  assert.equal(pace(kept), 'slow');
});

test('something that isn’t a pace is neither kept nor believed', () => {
  const kept = shelf();
  keepPace('warp', kept);
  assert.equal(pace(kept), 'normal');

  kept.setItem('catch-the-answer:pace', 'warp');
  assert.equal(pace(kept), 'normal');
});

test('a browser that keeps nothing plays at the usual pace, and nothing throws', () => {
  assert.doesNotThrow(() => keepPace('fast', broken));
  assert.equal(pace(broken), 'normal');
});

test('slow takes longer to fall than normal, and fast takes less', () => {
  assert.ok(timesAsLong('slow') > 1);
  assert.equal(timesAsLong('normal'), 1);
  assert.ok(timesAsLong('fast') < 1);
  assert.equal(timesAsLong('warp'), 1);
  assert.deepEqual(PACES.map((each) => each.pace), ['slow', 'normal', 'fast']);
});
