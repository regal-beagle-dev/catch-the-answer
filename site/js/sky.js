// The sky: the part of the game that moves. Answers fall as stars, the player runs and
// jumps along the ground, and a star that touches the player is caught.
//
// It knows nothing about questions or scores. It is told what to drop and which one is
// right, and it says what was caught and when the right one reached the ground.

const WIDTH = 480;
const HEIGHT = 640;
const GROUND = 592;

// Four answers, each in a lane of its own.
const LANES = [72, 184, 296, 408];
const STAR = 40;
// They set off one after another, so they don't all arrive at once.
const HEAD_START = 86;

const PLAYER_HEIGHT = 156;
const PLAYER_WIDTH = PLAYER_HEIGHT * 0.75;
const RUN_SPEED = 360;
const JUMP = 470;
const PLAYER_GRAVITY = 1500;
// A player who already knows the answer can hurry every star down, or bring down just the
// one above them. A star that was sent for only rushes while the player is under it, so
// it never lands before they get there.
const HURRY = 3.5;
const SENT_FOR = 7;
// How near the middle of the player a star has to pass to be caught, and between which
// heights: their head and shoulders, not their shoes. A jump lifts both.
const REACH = 52;
const CATCH_FROM = GROUND - PLAYER_HEIGHT + 6;
const CATCH_TO = GROUND - 50;

const LINE = '#1d2136';
const GOLD = '#fcbf49';

const twinkles = Array.from({ length: 28 }, (_, at) => ({
  x: (at * 137) % WIDTH,
  y: (at * 89) % (GROUND - 120),
  size: 1 + (at % 3) * 0.6,
}));

export class Sky {
  constructor(canvas, { caught, fell }) {
    this.canvas = canvas;
    this.pen = canvas.getContext('2d');
    this.caught = caught;
    this.fell = fell;
    this.stars = [];
    this.sparks = [];
    this.x = WIDTH / 2;
    this.lift = 0;
    this.rising = 0;
    this.keys = new Set();
    this.target = undefined;
    this.picture = undefined;
    this.running = false;
    this.shake = 0;
    this.listen();
    this.fit();
  }

  /** The player's picture, as an image, or nothing for the stand-in. */
  wear(picture) {
    this.picture = picture;
  }

  /** Drops the choices, left to right, each taking this many seconds to reach the ground. */
  drop(choices, correct, seconds) {
    const order = choices.map((_, at) => at).sort(() => Math.random() - 0.5);
    this.pace(seconds);
    this.stars = choices.map((choice, lane) => ({
      choice,
      right: choice === correct,
      x: LANES[lane],
      y: -STAR - order[lane] * HEAD_START,
      sentFor: false,
    }));
  }

  /** How long a star takes from the top to the ground. What is falling goes on from where it is. */
  pace(seconds) {
    this.speed = (GROUND + STAR) / seconds;
  }

  clear() {
    this.stars = [];
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.fit();
    this.last = performance.now();
    requestAnimationFrame((now) => this.frame(now));
  }

  stop() {
    this.running = false;
    this.keys.clear();
    this.target = undefined;
  }

  frame(now) {
    if (!this.running) return;
    // A tab left in the background comes back to where it was, not to a pile of stars.
    const seconds = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    this.move(seconds);
    this.fall(seconds);
    this.draw();
    requestAnimationFrame((next) => this.frame(next));
  }

  move(seconds) {
    const left = this.keys.has('ArrowLeft') || this.keys.has('a');
    const right = this.keys.has('ArrowRight') || this.keys.has('d');
    let heading = Number(right) - Number(left);
    if (heading !== 0) this.target = undefined;
    else if (this.target !== undefined) {
      const away = this.target - this.x;
      if (Math.abs(away) < 4) this.target = undefined;
      else heading = Math.sign(away);
    }
    const reach = PLAYER_WIDTH / 2;
    this.x = Math.min(WIDTH - reach, Math.max(reach, this.x + heading * RUN_SPEED * seconds));
    this.shake = Math.max(0, this.shake - seconds);

    if (this.lift > 0 || this.rising > 0) {
      this.lift += this.rising * seconds;
      this.rising -= PLAYER_GRAVITY * seconds;
      if (this.lift <= 0) {
        this.lift = 0;
        this.rising = 0;
      }
    }
  }

  jump() {
    if (this.lift === 0) this.rising = JUMP;
  }

  /** The star above the player comes down to them. */
  sendFor(star = this.overhead()) {
    if (star) star.sentFor = true;
  }

  overhead() {
    return this.stars
      .filter((star) => this.under(star))
      .sort((a, b) => b.y - a.y)[0];
  }

  under(star) {
    return Math.abs(star.x - this.x) < REACH;
  }

  fall(seconds) {
    const hurried = this.keys.has('ArrowDown') || this.keys.has('s') ? HURRY : 1;
    for (const star of this.stars) {
      const under = this.under(star);
      star.y += this.speed * seconds * (star.sentFor && under ? SENT_FOR : hurried);
      if (under && star.y > CATCH_FROM - this.lift && star.y < CATCH_TO - this.lift) {
        this.catch(star);
      } else if (star.y > GROUND - STAR / 2) this.land(star);
    }
    this.stars = this.stars.filter((star) => !star.gone);
    for (const spark of this.sparks) {
      spark.x += spark.dx * seconds;
      spark.y += spark.dy * seconds;
      spark.dy += 500 * seconds;
      spark.life -= seconds;
    }
    this.sparks = this.sparks.filter((spark) => spark.life > 0);
  }

  catch(star) {
    star.gone = true;
    if (star.right) {
      this.burst(star.x, star.y, GOLD);
      this.stars = [];
    } else {
      this.burst(star.x, star.y, '#ff7a59');
      this.shake = 0.3;
    }
    this.caught(star.choice);
  }

  land(star) {
    if (!star.right) {
      star.gone = true;
      return;
    }
    this.stars = [];
    this.fell();
  }

  burst(x, y, color) {
    for (let at = 0; at < 14; at += 1) {
      const turn = (Math.PI * 2 * at) / 14;
      this.sparks.push({
        x,
        y,
        dx: Math.cos(turn) * 190,
        dy: Math.sin(turn) * 190 - 80,
        life: 0.55,
        color,
      });
    }
  }

  draw() {
    const { pen } = this;
    pen.setTransform(this.scale, 0, 0, this.scale, 0, 0);

    const night = pen.createLinearGradient(0, 0, 0, HEIGHT);
    night.addColorStop(0, '#171d47');
    night.addColorStop(1, '#3a4a96');
    pen.fillStyle = night;
    pen.fillRect(0, 0, WIDTH, HEIGHT);

    pen.fillStyle = 'rgba(242, 244, 251, 0.6)';
    for (const dot of twinkles) {
      pen.beginPath();
      pen.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
      pen.fill();
    }

    pen.fillStyle = '#1f7a5a';
    pen.beginPath();
    pen.moveTo(0, GROUND - 6);
    pen.quadraticCurveTo(WIDTH / 2, GROUND - 34, WIDTH, GROUND - 6);
    pen.lineTo(WIDTH, HEIGHT);
    pen.lineTo(0, HEIGHT);
    pen.fill();

    this.drawPlayer();
    for (const star of this.stars) this.drawStar(star);
    for (const spark of this.sparks) {
      pen.globalAlpha = Math.max(spark.life / 0.55, 0);
      pen.fillStyle = spark.color;
      pen.beginPath();
      pen.arc(spark.x, spark.y, 5, 0, Math.PI * 2);
      pen.fill();
    }
    pen.globalAlpha = 1;
  }

  drawPlayer() {
    const { pen } = this;
    const wobble = this.shake > 0 ? Math.sin(this.shake * 60) * 6 : 0;
    const left = this.x - PLAYER_WIDTH / 2 + wobble;
    const top = GROUND - this.lift - PLAYER_HEIGHT;
    // A shadow that shrinks as they leave the ground.
    pen.fillStyle = 'rgba(13, 16, 31, 0.3)';
    pen.beginPath();
    pen.ellipse(this.x, GROUND - 2, 40 - this.lift * 0.12, 8, 0, 0, Math.PI * 2);
    pen.fill();

    if (this.picture) {
      pen.drawImage(this.picture, left, top, PLAYER_WIDTH, PLAYER_HEIGHT);
      return;
    }
    // Outside the arcade there is nobody to draw, so a basket does the catching.
    pen.fillStyle = '#b5722f';
    pen.strokeStyle = LINE;
    pen.lineWidth = 4;
    pen.beginPath();
    pen.roundRect(this.x - 46 + wobble, GROUND - this.lift - 70, 92, 62, [8, 8, 26, 26]);
    pen.fill();
    pen.stroke();
  }

  drawStar(star) {
    const { pen } = this;
    pen.beginPath();
    for (let point = 0; point < 10; point += 1) {
      const reach = point % 2 === 0 ? STAR : STAR * 0.62;
      const turn = (Math.PI / 5) * point - Math.PI / 2;
      pen.lineTo(star.x + reach * Math.cos(turn), star.y + reach * Math.sin(turn));
    }
    pen.closePath();
    pen.fillStyle = GOLD;
    pen.strokeStyle = LINE;
    pen.lineWidth = 4;
    pen.lineJoin = 'round';
    pen.fill();
    pen.stroke();

    pen.fillStyle = LINE;
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.font = `800 ${star.choice.length > 2 ? 21 : 26}px ui-rounded, "SF Pro Rounded", system-ui, sans-serif`;
    pen.fillText(star.choice, star.x, star.y + 2);
  }

  // The canvas has as many dots as the screen will show it with, so the stars stay sharp.
  fit() {
    const dots = Math.min(window.devicePixelRatio || 1, 3);
    this.scale = dots;
    this.canvas.width = WIDTH * dots;
    this.canvas.height = HEIGHT * dots;
    this.draw();
  }

  listen() {
    const key = (event) => (event.key.length === 1 ? event.key.toLowerCase() : event.key);
    const held = ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'a', 'd', 's'];
    addEventListener('keydown', (event) => {
      if (!this.running) return;
      const pressed = key(event);
      if (pressed === 'ArrowUp' || pressed === 'w') this.jump();
      else if (pressed === ' ') this.sendFor();
      else if (held.includes(pressed)) this.keys.add(pressed);
      else return;
      // The arrow keys and the space bar would scroll the page under the game.
      event.preventDefault();
    });
    addEventListener('keyup', (event) => this.keys.delete(key(event)));
    addEventListener('blur', () => this.keys.clear());

    // A tap or a click on a star runs under it and brings it down. Anywhere else, it says
    // where to go, and holding it down leads the player along.
    const place = (event) => {
      const box = this.canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - box.left) / box.width) * WIDTH,
        y: ((event.clientY - box.top) / box.height) * HEIGHT,
      };
    };
    this.canvas.addEventListener('pointerdown', (event) => {
      this.canvas.setPointerCapture(event.pointerId);
      const at = place(event);
      // A finger is wider than a star's point, so near enough counts.
      const tapped = this.stars.find((star) => Math.hypot(star.x - at.x, star.y - at.y) < STAR + 14);
      if (tapped) {
        this.target = tapped.x;
        this.sendFor(tapped);
      } else this.target = at.x;
    });
    this.canvas.addEventListener('pointermove', (event) => {
      if (event.buttons > 0 || event.pointerType === 'touch') this.target = place(event).x;
    });
  }
}
