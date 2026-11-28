// The screenshot scenes behind ?shot=start|play|kitchen|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, steered by
// a simple autopilot (jump when a ground hazard is close, steer toward corn),
// so every frame is what a short game really looks like and the same seed
// always gives the same frame.
import { GROUND_Y, STEP, TURKEY } from './config.js';
import { EVENT_OVER, EVENT_WIN } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 14;
const KITCHEN_SECONDS = 38;
const END_LIMIT_SECONDS = 300;
const SAMPLE = 1 / 30;

/** The nearest ground hazard whose body has not fully passed the turkey,
 * with the time until its leading edge reaches the turkey's front. */
function nearestHazard(world) {
  const p = world.player;
  let best = null;
  let bestT = Infinity;
  for (const item of world.items) {
    if (!item.active) continue;
    if (item.kind === 'knife' || item.kind === 'corn' || item.kind === 'feather' || item.kind === 'heart') continue;
    if (item.y < GROUND_Y - 10) continue;
    const halfW = (item.width || 60) / 2;
    if (item.x + halfW <= p.x - TURKEY.width / 2) continue;
    const closing = world.speed() + Math.max(0, p.vx || 0);
    const t = (item.x - halfW - (p.x + TURKEY.width / 2)) / closing;
    if (t < bestT) {
      bestT = t;
      best = item;
    }
  }
  return { item: best, t: bestT };
}

/** Jump over the hazard ahead, steer toward the nearest corn, dodge falling knives. */
export function autopilot(world) {
  const p = world.player;
  const { item: hazard, t: hazardT } = nearestHazard(world);
  let jump = false;
  if (hazard && hazardT < 0.35 && p.onGround) jump = true;
  // Flap only while falling toward a hazard still ahead whose top the feet
  // would clip — never waste it on a hazard already passing underneath.
  if (hazard && hazardT > 0.05 && hazardT < 0.3 && !p.onGround && p.jumps < 2 && p.vy > 0) {
    const pBottom = p.y + TURKEY.height * 0.4;
    const hTop = GROUND_Y - (hazard.height || 60);
    if (pBottom > hTop) jump = true;
  }
  let move = 0;
  // A knife falling onto the turkey's lane: step aside, and don't jump into it.
  for (const item of world.items) {
    if (!item.active || item.kind !== 'knife') continue;
    if (item.y > -40 && item.y < GROUND_Y - 220 && Math.abs(item.x - p.x) < 70) {
      move = item.x > p.x ? -1 : 1;
      if (p.x <= TURKEY.xMin + 10) move = 1;
      if (p.x >= TURKEY.xMax - 10) move = -1;
      jump = false;
    }
  }
  // Chase corn only when no hazard is close: steering into a hazard closes
  // the gap faster than the jump can clear it.
  if (move === 0 && (!hazard || hazardT > 0.9)) {
    let corn = null;
    for (const item of world.items) {
      if (item.active && item.kind === 'corn' && (corn === null || item.x < corn.x)) corn = item;
    }
    if (corn) {
      const dx = corn.x - p.x;
      if (dx > 60) move = 1;
      else if (dx < -20) move = -1;
    }
  }
  return { move, jump, sprint: false };
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: title over a live farmyard. play: mid-run in the farmyard.
 * kitchen: deep in the kitchen stage, oven flames and knives in frame.
 * end: the autopilot runs until it is caught or escapes.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'kitchen' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) {
      world.step(STEP, 0, false, false);
    }
    return { screen: SCREEN_TITLE };
  }
  const seconds = name === 'play' ? PLAY_SECONDS : name === 'kitchen' ? KITCHEN_SECONDS : END_LIMIT_SECONDS;
  for (let i = 0; i < seconds / STEP; i += 1) {
    const { move, jump, sprint } = autopilot(world);
    const events = world.step(STEP, move, jump, sprint);
    if (events & EVENT_OVER) return { screen: SCREEN_OVER };
    if (events & EVENT_WIN) return { screen: SCREEN_WIN };
  }
  return { screen: SCREEN_PLAY };
}
