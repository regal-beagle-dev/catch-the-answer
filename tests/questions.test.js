import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ask, SKILLS, signOf } from '../site/js/questions.js';

// A stand-in for chance, so a test asks the same questions every time.
function dice(seed = 7) {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
}

const worked = {
  '+': (a, b) => a + b,
  '−': (a, b) => a - b,
  '×': (a, b) => a * b,
  '÷': (a, b) => a / b,
};

function everyQuestion(check) {
  const random = dice();
  for (const { skill } of SKILLS) {
    for (let level = 1; level <= 8; level += 1) {
      for (let times = 0; times < 200; times += 1) check(ask(skill, level, random), skill, level);
    }
  }
}

test('the right answer is right', () => {
  everyQuestion(({ question, correct }, skill) => {
    const [a, sign, b] = question.split(' ');
    assert.equal(sign, signOf(skill));
    assert.equal(Number(correct), worked[sign](Number(a), Number(b)), question);
  });
});

test('there are four choices, all different, and one of them is the right one', () => {
  everyQuestion(({ question, choices, correct }) => {
    assert.equal(choices.length, 4, question);
    assert.equal(new Set(choices).size, 4, `${question}: ${choices}`);
    assert.equal(choices.filter((choice) => choice === correct).length, 1, question);
  });
});

test('every choice is a whole number that isn’t below zero, written as text', () => {
  everyQuestion(({ question, choices }) => {
    for (const choice of choices) {
      assert.equal(typeof choice, 'string');
      assert.match(choice, /^\d+$/, `${question}: ${choices}`);
    }
  });
});

test('a question says what it practises, in the arcade’s own words', () => {
  everyQuestion(({ skill }, asked) => assert.equal(skill, asked));
  assert.deepEqual(
    SKILLS.map((each) => each.skill),
    ['math.add', 'math.subtract', 'math.multiply', 'math.divide'],
  );
});

test('the first level keeps to small numbers', () => {
  const random = dice(3);
  for (let times = 0; times < 300; times += 1) {
    assert.ok(Number(ask('math.add', 1, random).correct) <= 10);
    assert.ok(Number(ask('math.subtract', 1, random).question.split(' ')[0]) <= 10);
    assert.ok(Number(ask('math.multiply', 1, random).correct) <= 50);
    assert.ok(Number(ask('math.divide', 1, random).correct) <= 5);
  }
});

test('the numbers grow with the level', () => {
  const largest = (skill, level) => {
    const random = dice(11);
    let seen = 0;
    for (let times = 0; times < 300; times += 1) {
      seen = Math.max(seen, Number(ask(skill, level, random).correct));
    }
    return seen;
  };
  assert.ok(largest('math.add', 5) > largest('math.add', 1));
  assert.ok(largest('math.multiply', 4) > largest('math.multiply', 1));
});

test('the right answer falls in a different place from one question to the next', () => {
  const random = dice(5);
  const places = new Set();
  for (let times = 0; times < 60; times += 1) {
    const { choices, correct } = ask('math.add', 2, random);
    places.add(choices.indexOf(correct));
  }
  assert.deepEqual([...places].sort(), [0, 1, 2, 3]);
});

test('a division never leaves a remainder, and never divides by nothing', () => {
  const random = dice(13);
  for (let level = 1; level <= 6; level += 1) {
    for (let times = 0; times < 200; times += 1) {
      const [a, , b] = ask('math.divide', level, random).question.split(' ').map(Number);
      assert.ok(b > 0);
      assert.equal(a % b, 0);
    }
  }
});

test('a skill the game doesn’t have is refused', () => {
  assert.throws(() => ask('math.calculus', 1), /no such skill/);
});
