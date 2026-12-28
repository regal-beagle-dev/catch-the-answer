import { readSave } from './progress.js';
import { ask, SKILLS } from './questions.js';
import { fallSeconds, HEARTS, levelName, QUESTIONS, Round } from './round.js';
import { isSet, keepPace, PACES, pace, paceFor, timesAsLong } from './settings.js';
import { Sky } from './sky.js';
import { VERSION } from './version.js';

// The arcade's script. Outside the arcade it isn't there, and the game plays on without it:
// no menu, nobody playing, nothing recorded.
const { jamma } = await import('/jamma.js').catch(() => ({}));

const main = document.querySelector('main');
const find = (selector) => main.querySelector(selector);

// What winning a level gives a player for their avatar. The arcade shows the card.
const PRIZE = 'eyes.star-glasses';

// A moment to see the star burst before the next question falls.
const BREATH_MS = 700;

// One round is one run: it starts with its first question and ends with its last heart or
// its tenth answer.
let run;
let round;
let question;
let asked;
let skill;
let level;
let breath;

// What a grown-up has set for this game in the arcade: a pace for each thing to practice.
// It is asked for again as each round starts, and never waited for: a round begins with
// what is known, and the next star falls by the newest.
let grownUps = {};
function askTheGrownUps() {
  jamma?.settings?.().then((set) => {
    grownUps = set ?? {};
    paceTheSky();
  });
}

// The arcade's math facts for whoever is playing: which skills they practice, and the
// questions, which every math game asks the same way. An arcade that doesn't have them
// yet, and anywhere that isn't the arcade, leaves the game asking its own.
let math;
async function learnTheFacts() {
  math = (await jamma?.math?.()) ?? undefined;
  return math;
}

// What can be practiced: the arcade's skills for this player, or the game's own four.
const skillsNow = () => math?.skills ?? SKILLS;

// A player with the clock turned off, in the arcade, is never hurried: every star falls at
// the slowest pace of the first level, whatever the level and whoever chose a pace.
const unhurried = () => math?.clock === false;

// How long a star takes to fall now: by the level, and by the pace a grown-up or the
// player chose.
const fallNow = () =>
  unhurried()
    ? fallSeconds(1, timesAsLong('slow'))
    : fallSeconds(level, timesAsLong(paceFor(skill, grownUps)));

// A pace that changes while stars are falling is felt at once, not at the next question.
function paceTheSky() {
  if (main.dataset.screen === 'play') sky.pace(fallNow());
}

const sky = new Sky(find('.sky'), {
  caught(choice) {
    question?.pick(choice);
    if (choice === asked.correct) round.caughtRight();
    else round.caughtWrong();
    carryOn(choice === asked.correct);
  },
  fell() {
    question?.timeUp();
    round.letFall();
    carryOn(true);
  },
});

function show(screen) {
  main.dataset.screen = screen;
  if (screen === 'play') sky.start();
  else {
    sky.stop();
    clearTimeout(breath);
  }
}

function play(chosen, from) {
  skill = chosen;
  level = from;
  round = new Round(level);
  askTheGrownUps();
  // Not waited for: this round asks from the facts it has, and the next from the newest.
  learnTheFacts();
  run = jamma?.start({ version: VERSION });
  run?.level(levelName(level), 'started');
  sky.clear();
  show('play');
  nextQuestion();
}

function nextQuestion() {
  // The arcade's facts decide the numbers, and the level only how fast they fall. Without
  // them the game asks its own, which grow with the level.
  asked = math?.ask(skill) ?? ask(skill, level);
  // How long they have is what a fast answer's bonus goes by. With the clock off there is
  // no time to beat, so none is given.
  question = run?.ask(unhurried() ? asked : { ...asked, seconds: fallNow() });
  // Dots to count are the whole question. A sum is asked for what it makes.
  find('.question').textContent = asked.count ? asked.question : `${asked.question} = ?`;
  // Read aloud, for a player a grown-up turned that on for.
  math?.say?.(asked);
  // What is falling, left to right, for anything that can't see the canvas.
  find('.sky').dataset.falling = asked.choices.join(' ');
  sky.drop(asked.choices, asked.correct, fallNow());
  showCount();
}

function showCount() {
  find('.hearts').replaceChildren(
    ...Array.from({ length: HEARTS }, (_, at) => {
      const heart = document.createElement('span');
      heart.textContent = '♥';
      heart.className = at < round.hearts ? '' : 'gone';
      return heart;
    }),
  );
  find('.hearts').setAttribute('aria-label', `${round.hearts} of ${HEARTS}`);
  find('.number').textContent = `${round.number} of ${QUESTIONS}`;
  find('.score').textContent = round.score;
}

// After a catch or a miss: the round ends, the next question falls, or, after a wrong
// catch, the same question goes on.
function carryOn(questionOver) {
  showCount();
  if (round.over) {
    sky.clear();
    breath = setTimeout(finish, BREATH_MS);
  } else if (questionOver) {
    breath = setTimeout(nextQuestion, BREATH_MS);
  }
}

function finish() {
  const { outcome, score, stats } = round.result;
  run?.level(levelName(level), outcome === 'won' ? 'passed' : 'failed');
  // Awarded before the finish, as the arcade asks: nothing is recorded on a run after it.
  // An older jamma has no `award`, and the game plays on without it.
  if (outcome === 'won') run?.award?.(PRIZE);
  run?.finish({ outcome, score, stats });
  run = undefined;

  const won = outcome === 'won';
  // The next level is where "Continue" picks up, on this computer or another.
  if (won) jamma?.save({ skill, level: level + 1 });
  find('.result').textContent = won ? `Level ${level} done!` : 'Out of hearts';
  find('.tally').textContent = `${stats.right} of ${QUESTIONS} caught. Score ${score}.`;
  find('.again').textContent = won ? `On to level ${level + 1}` : 'Try again';
  find('.again').onclick = () => play(skill, won ? level + 1 : level);
  show('over');
}

async function pickSkill() {
  await learnTheFacts();
  find('.skills').replaceChildren(
    ...skillsNow().map(({ skill: each, sign, name }) => {
      const button = document.createElement('button');
      button.type = 'button';
      const mark = document.createElement('span');
      mark.className = 'sign';
      mark.textContent = sign;
      mark.setAttribute('aria-hidden', 'true');
      button.append(mark, name);
      button.addEventListener('click', () => play(each, 1));
      return button;
    }),
  );
  show('pick');
}

// The main menu: who is playing?
async function whoIsPlaying() {
  run = undefined;
  show('menu');

  const players = await jamma.players();
  find('.players').replaceChildren(
    ...players.map((player) => {
      const button = document.createElement('button');
      button.type = 'button';
      const drawn = jamma.avatar(player);
      if (drawn) button.append(drawn);
      button.append(player.nickname);
      button.addEventListener('click', () => startOrContinue(player));
      return button;
    }),
  );
  // An arcade with no players yet can still be played. The lobby asks whose game it was.
  find('.nobody').hidden = players.length > 0;
  find('.just-play').hidden = players.length > 0;
}

// Then "start new", and "continue" when they have a save.
async function startOrContinue(player) {
  if (player) await jamma.pick(player.id);
  sky.wear(await pictureOf(player));
  const [kept] = await Promise.all([jamma.load(), learnTheFacts()]);
  // A skill a grown-up has since turned off for them is not carried on with.
  const saved = [readSave(kept)].find(
    (save) => save && skillsNow().some((each) => each.skill === save.skill),
  );

  find('.who').textContent = player ? `Playing as ${player.nickname}` : '';
  find('.continue').hidden = !saved;
  if (saved) {
    const { name } = SKILLS.find((each) => each.skill === saved.skill);
    find('.continue').textContent = `Continue: ${name}, level ${saved.level}`;
    find('.continue').onclick = () => play(saved.skill, saved.level);
  }
  show('start');
}

// The arcade draws the player. The sky only needs the picture as an image.
async function pictureOf(player) {
  const address = await jamma.avatarUrl(player);
  if (!address) return undefined;
  const picture = new Image();
  picture.src = address;
  try {
    await picture.decode();
    return picture;
  } catch {
    return undefined;
  }
}

find('.other').addEventListener('click', pickSkill);

// Settings: how fast the stars fall and how to play. The game holds still while they are
// open. The way back to the arcade is under every screen, in the page itself.
const settings = document.querySelector('.settings');
settings.querySelector('.pace').append(
  ...PACES.map(({ pace: each, name }) => {
    const choice = document.createElement('label');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'pace';
    radio.value = each;
    radio.checked = each === pace();
    radio.addEventListener('change', () => keepPace(each));
    choice.append(radio, name);
    return choice;
  }),
);
find('.gear').addEventListener('click', () => {
  sky.stop();
  // A kid who picks Slow and sees no change should know why.
  const chosen = SKILLS.filter((each) => isSet(each.skill, grownUps)).map((each) => each.name);
  const note = settings.querySelector('.set-for-all');
  note.hidden = chosen.length === 0;
  note.textContent = `A grown-up chose the speed for ${chosen.join(', ')}.`;
  settings.showModal();
});
settings.querySelector('.done').addEventListener('click', () => settings.close());
settings.addEventListener('close', () => {
  paceTheSky();
  if (main.dataset.screen === 'play') sky.start();
});

if (jamma) {
  askTheGrownUps();
  settings.querySelector('.grown-ups').hidden = false;
  find('.new').addEventListener('click', pickSkill);
  find('.just-play').addEventListener('click', () => startOrContinue(null));
  find('.stop').hidden = false;
  find('.stop').addEventListener('click', () => {
    jamma.stop();
    whoIsPlaying();
  });
  jamma.onIdle(whoIsPlaying);
  whoIsPlaying();
} else {
  pickSkill();
}
