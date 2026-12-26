// The questions: what is asked at each level, and the wrong answers that fall beside the
// right one.
//
// A wrong answer here is a mistake a kid really makes: one more or one less, the next
// number in the times table, or the sum where the product was asked for. So the answer a
// player catches by mistake says what they are mixing up.

export const SKILLS = [
  { skill: 'math.add', sign: '+', name: 'Adding' },
  { skill: 'math.subtract', sign: '−', name: 'Subtracting' },
  { skill: 'math.multiply', sign: '×', name: 'Multiplying' },
  { skill: 'math.divide', sign: '÷', name: 'Dividing' },
];

export const signOf = (skill) => SKILLS.find((each) => each.skill === skill)?.sign;

const CHOICES = 4;

// How big the numbers get. Each skill starts small and grows with the level.
const largestSum = (level) => [10, 20, 20, 50, 100][Math.min(level, 5) - 1];
const largestFactor = (level) => [5, 10, 10, 12, 12][Math.min(level, 5) - 1];
const tablesAt = (level) => (level === 1 ? [1, 2, 5, 10] : level === 2 ? [2, 3, 4, 5, 10] : null);

const whole = (from, to, random) => from + Math.floor(random() * (to - from + 1));
const oneOf = (list, random) => list[Math.floor(random() * list.length)];

function shuffled(list, random) {
  const mixed = [...list];
  for (let at = mixed.length - 1; at > 0; at -= 1) {
    const other = Math.floor(random() * (at + 1));
    [mixed[at], mixed[other]] = [mixed[other], mixed[at]];
  }
  return mixed;
}

function factors(level, random) {
  const tables = tablesAt(level);
  const table = tables ? oneOf(tables, random) : whole(2, largestFactor(level), random);
  return [table, whole(1, largestFactor(level), random)];
}

// The two numbers, the right answer, and the slips a kid makes on the way to it.
function sum(skill, level, random) {
  if (skill === 'math.add') {
    const total = whole(2, largestSum(level), random);
    const a = whole(1, total - 1, random);
    const b = total - a;
    return { a, b, answer: total, slips: [total + 1, total - 1, total + 2, total + 10, a - b] };
  }
  if (skill === 'math.subtract') {
    const a = whole(2, largestSum(level), random);
    const b = whole(1, a - 1, random);
    const left = a - b;
    return { a, b, answer: left, slips: [left + 1, left - 1, left + 2, left + 10, a + b] };
  }
  if (skill === 'math.multiply') {
    const [a, b] = shuffled(factors(level, random), random);
    return { a, b, answer: a * b, slips: [a * (b + 1), a * (b - 1), (a + 1) * b, a + b, a * b + 1] };
  }
  if (skill === 'math.divide') {
    const [b, answer] = factors(level, random);
    const a = b * answer;
    return { a, b, answer, slips: [answer + 1, answer - 1, answer + 2, b, a - b] };
  }
  throw new Error(`no such skill: ${skill}`);
}

/**
 * One question, in the shape the arcade's `run.ask` takes: the skill, the question as the
 * player sees it, four choices in the order they fall from left to right, and the right one.
 */
export function ask(skill, level, random = Math.random) {
  const { a, b, answer, slips } = sum(skill, level, random);
  const wrong = [];
  for (const slip of [...slips, answer + 3, answer + 4, answer + 5, answer + 6]) {
    if (wrong.length === CHOICES - 1) break;
    if (slip >= 0 && slip !== answer && !wrong.includes(slip)) wrong.push(slip);
  }
  return {
    skill,
    question: `${a} ${signOf(skill)} ${b}`,
    choices: shuffled([answer, ...wrong], random).map(String),
    correct: String(answer),
  };
}
