import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { SKILLS } from '../site/js/questions.js';
import {
  isSet,
  keepPace,
  pace,
  paceFor,
  PACES,
  speedKey,
  timesAsLong,
  UP_TO_THE_PLAYER,
} from '../site/js/settings.js';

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
  assert.ok(timesAsLong('slow') >= 1.5);
  assert.equal(timesAsLong('normal'), 1);
  // Fast is at least twice as fast, so nobody has to wonder whether it did anything.
  assert.ok(timesAsLong('fast') <= 0.5);
  assert.equal(timesAsLong('warp'), 1);
  assert.deepEqual(PACES.map((each) => each.pace), ['slow', 'normal', 'fast']);
});

test('each skill has a setting of its own in the arcade', () => {
  assert.deepEqual(
    SKILLS.map((each) => speedKey(each.skill)),
    ['speed.add', 'speed.subtract', 'speed.multiply', 'speed.divide'],
  );
});

test('until a grown-up chooses, a skill is played at the player’s own pace', () => {
  const kept = shelf();
  keepPace('slow', kept);

  for (const grownUps of [{}, undefined, { 'speed.divide': UP_TO_THE_PLAYER }]) {
    assert.equal(isSet('math.divide', grownUps), false);
    assert.equal(paceFor('math.divide', grownUps, kept), 'slow');
  }
});

test('a pace a grown-up chose for a skill is the pace, whatever the player set', () => {
  const kept = shelf();
  keepPace('slow', kept);
  const grownUps = { 'speed.divide': 'fast' };

  assert.equal(isSet('math.divide', grownUps), true);
  assert.equal(paceFor('math.divide', grownUps, kept), 'fast');
  // And only for that skill.
  assert.equal(isSet('math.add', grownUps), false);
  assert.equal(paceFor('math.add', grownUps, kept), 'slow');
});

test('something that isn’t a pace is not a grown-up’s choice', () => {
  const kept = shelf();

  for (const not of ['warp', '', 7, null]) {
    assert.equal(isSet('math.divide', { 'speed.divide': not }), false);
    assert.equal(paceFor('math.divide', { 'speed.divide': not }, kept), 'normal');
  }
});

test('arcade.json offers a grown-up every pace for every skill, and leaves it to the player', () => {
  const said = JSON.parse(readFileSync(new URL('../site/arcade.json', import.meta.url), 'utf8'));

  assert.deepEqual(
    said.settings.map((each) => each.key),
    SKILLS.map((each) => speedKey(each.skill)),
  );
  for (const [at, setting] of said.settings.entries()) {
    assert.ok(setting.name.startsWith(`${SKILLS[at].name}:`));
    assert.deepEqual(setting.choices, [UP_TO_THE_PLAYER, ...PACES.map((each) => each.pace)]);
    assert.equal(setting.default, UP_TO_THE_PLAYER);
  }
});
