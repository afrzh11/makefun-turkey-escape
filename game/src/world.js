// The world: one run from the farmhouse door to the freedom gate.
// The turkey auto-runs right; the player jumps, flaps and steers inside a band.
// Hazards, corn and feathers spawn ahead; the farmer behind gains on every stumble.
import { FARMER, GOAL_M, GROUND_Y, HAZARDS, LIVES, PX_PER_M, RUN, SCORE_CORN, SCORE_FEATHER, SCORE_METRE, SPAWN, STAGES, STEP, TURKEY } from './config.js';
import { mulberry32, weighted } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_FEATHER = 4;
export const EVENT_HEART = 8;
export const EVENT_OVER = 16;
export const EVENT_WIN = 32;
export const EVENT_STAGE = 64;

const SPAWN_TABLES = {
  Farmyard: [
    [3, 'fence'],
    [3, 'hay'],
    [1, 'cornline'],
  ],
  Kitchen: [
    [2, 'oven'],
    [2, 'knife'],
    [2, 'pin'],
    [1, 'cornline'],
    [1, 'feather'],
  ],
  Forest: [
    [3, 'log'],
    [2, 'bramble'],
    [1, 'knife'],
    [1, 'cornline'],
    [2, 'feather'],
  ],
};

export function stageAt(distance) {
  for (const stage of STAGES) {
    if (distance >= stage.from && distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export class World {
  constructor(seed = 1) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    this.rnd = mulberry32(this.seed);
    this.time = 0;
    this.distance = 0;
    this.score = 0;
    this.corn = 0;
    this.feathers = 0;
    this.lives = LIVES;
    this.gap = FARMER.gapStart;
    this.stage = STAGES[0];
    this.over = false;
    this.won = false;
    this.invincibleUntil = -1;
    this.featherUntil = -1;
    this.spawnIn = 0.8;
    this.items = [];
    this.particles = [];
    this.flash = 0;
    this.shake = 0;
    this.player = {
      x: 300,
      y: GROUND_Y - TURKEY.height,
      vy: 0,
      jumps: 0,
      onGround: true,
      sprint: false,
      sliding: false,
    };
    this.scroll = 0;
    this.best = 0;
    this.runTime = 0;
  }

  speed() {
    const base = Math.min(RUN.maxSpeed, RUN.baseSpeed + this.distance * RUN.speedPerMetre);
    return this.player.sprint ? base * RUN.sprintMult : base;
  }

  /** One fixed step. `move` is -1/0/1 (steer), `jump`/`sprint` are held inputs. */
  step(dt, move, jump, sprint) {
    if (this.over || this.won) return EVENT_NONE;
    let events = EVENT_NONE;
    this.time += dt;
    this.runTime += dt;
    const prevStage = this.stage;
    this.stage = stageAt(this.distance);
    if (this.stage !== prevStage) events |= EVENT_STAGE;

    const p = this.player;
    p.sprint = !!sprint;
    // Steer inside the band.
    p.x += move * TURKEY.moveSpeed * dt;
    p.x = Math.max(TURKEY.xMin, Math.min(TURKEY.xMax, p.x));
    // Jump / double-flap.
    if (jump && p.jumps < 2) {
      p.vy = p.jumps === 0 ? TURKEY.jumpVel : TURKEY.flapVel;
      p.jumps += 1;
      p.onGround = false;
    }
    p.vy += TURKEY.gravity * dt;
    p.y += p.vy * dt;
    const floor = GROUND_Y - TURKEY.height;
    if (p.y >= floor) {
      p.y = floor;
      p.vy = 0;
      p.jumps = 0;
      p.onGround = true;
    }

    // Advance the world.
    const speed = this.speed();
    const dx = speed * dt;
    this.scroll += dx;
    this.distance += dx / PX_PER_M;
    this.score += SCORE_METRE * (dx / PX_PER_M);

    // The farmer gains unless you feed the gap with corn or sprint.
    this.gap -= this.stage.drain * dt;
    if (p.sprint) this.gap += FARMER.sprintGain * dt;
    this.gap = Math.min(100, this.gap);

    // Spawn ahead.
    this.spawnIn -= dt;
    if (this.spawnIn <= 0) {
      this.spawn();
      const progress = Math.min(1, this.distance / GOAL_M);
      this.spawnIn = SPAWN.first - (SPAWN.first - SPAWN.last) * progress;
    }

    // Move items, knives fall, pins roll.
    for (const item of this.items) {
      item.x -= dx;
      if (item.kind === 'knife') item.y += HAZARDS.knife.fall * dt;
      if (item.kind === 'pin') item.x -= HAZARDS.pin.speed * dt;
      if (item.kind === 'corn' || item.kind === 'feather' || item.kind === 'heart') {
        item.bob = (item.bob || 0) + dt;
      }
    }
    this.items = this.items.filter((i) => i.x > -160 && i.y < 820);

    // Collisions. The turkey's position is its centre, so the hurt box is
    // centred on it too (a forgiving 0.8 of the drawn size).
    const px = p.x - TURKEY.width * 0.4;
    const py = p.y - TURKEY.height * 0.4;
    const pw = TURKEY.width * 0.8;
    const ph = TURKEY.height * 0.8;
    const now = this.time;
    const invincible = now < this.invincibleUntil || now < this.featherUntil;
    for (const item of this.items) {
      if (!item.active) continue;
      const hurt = HAZARDS[item.kind]?.hurt ?? 0.8;
      const iw = item.w * hurt;
      const ih = item.h * hurt;
      const ix = item.x - iw / 2;
      const iy = item.y - ih;
      const overlap = px < ix + iw && px + pw > ix && py < iy + ih && py + ph > iy;
      if (!overlap) continue;
      if (item.kind === 'corn') {
        item.active = false;
        this.corn += 1;
        this.score += SCORE_CORN;
        this.gap = Math.min(100, this.gap + FARMER.gapPerCorn);
        events |= EVENT_CORN;
        this.burst(item.x, item.y - 20, '#f2c531', 8);
      } else if (item.kind === 'feather') {
        item.active = false;
        this.feathers += 1;
        this.score += SCORE_FEATHER;
        this.gap = Math.min(100, this.gap + FARMER.gapPerFeather);
        this.featherUntil = now + 3;
        events |= EVENT_FEATHER;
        this.burst(item.x, item.y - 20, '#ffd94a', 12);
      } else if (item.kind === 'heart') {
        item.active = false;
        this.lives = Math.min(LIVES, this.lives + 1);
        events |= EVENT_HEART;
        this.burst(item.x, item.y - 20, '#e2483d', 8);
      } else if (!invincible) {
        item.active = false;
        this.lives -= 1;
        this.gap = Math.max(0, this.gap - FARMER.gapPerHit);
        this.invincibleUntil = now + 1.2;
        this.flash = 0.35;
        this.shake = 0.3;
        events |= EVENT_HIT;
        this.burst(px + pw / 2, py + ph / 2, '#e2483d', 14);
        if (this.lives <= 0 || this.gap <= 0) {
          this.over = true;
          events |= EVENT_OVER;
        }
      }
    }

    if (this.gap <= 0) {
      this.over = true;
      events |= EVENT_OVER;
    }
    if (this.distance >= GOAL_M) {
      this.won = true;
      events |= EVENT_WIN;
    }

    // Particles + timers.
    for (const pt of this.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 900 * dt;
      pt.life -= dt;
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);
    if (this.flash > 0) this.flash -= dt;
    if (this.shake > 0) this.shake -= dt;
    return events;
  }

  spawn() {
    const table = SPAWN_TABLES[this.stage.name];
    const kind = weighted(this.rnd, table);
    const x = 1280 + 80 + this.rnd() * 60;
    if (kind === 'cornline') {
      const n = 3 + Math.floor(this.rnd() * 3);
      // Corn floats above the run line: mostly collected with a jump.
      const baseY = GROUND_Y - 130 - this.rnd() * 110;
      for (let i = 0; i < n; i += 1) {
        this.items.push({ kind: 'corn', x: x + i * 56, y: baseY, w: 30, h: 34, active: true });
      }
      if (this.rnd() < 0.12) {
        this.items.push({ kind: 'heart', x: x + n * 56 + 40, y: baseY, w: 30, h: 30, active: true });
      }
      return;
    }
    if (kind === 'feather') {
      this.items.push({ kind: 'feather', x, y: GROUND_Y - 150 - this.rnd() * 80, w: 30, h: 40, active: true });
      return;
    }
    if (kind === 'knife') {
      const tx = TURKEY.xMin + this.rnd() * (TURKEY.xMax - TURKEY.xMin);
      this.items.push({ kind: 'knife', x: tx, y: -90, w: HAZARDS.knife.w, h: HAZARDS.knife.h, active: true, seed: this.rnd() * 10 });
      return;
    }
    if (kind === 'oven') {
      this.items.push({ kind: 'oven', x, y: GROUND_Y, w: HAZARDS.oven.w, h: HAZARDS.oven.h, active: true, seed: this.rnd() * 10 });
      return;
    }
    const def = HAZARDS[kind];
    this.items.push({ kind, x, y: GROUND_Y, w: def.w, h: def.h, active: true, seed: this.rnd() * 10 });
  }

  burst(x, y, color, n) {
    for (let i = 0; i < n; i += 1) {
      const a = this.rnd() * Math.PI * 2;
      const s = 60 + this.rnd() * 160;
      this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, life: 0.5 + this.rnd() * 0.4, color });
    }
  }
}
