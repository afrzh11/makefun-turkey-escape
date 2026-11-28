// Game loop and screens for Turkey's Great Escape.
// ?shot=start|play|kitchen|end&seed=N stages a deterministic screenshot scene
// instead of playing; window.__shotReady tells the screenshot script it is done.
import { VIEW } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { World, EVENT_CORN, EVENT_FEATHER, EVENT_HEART, EVENT_HIT, EVENT_OVER, EVENT_STAGE, EVENT_WIN } from './world.js';
import { render, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 3) || 3;
const shotName = params.get('shot');

const world = new World(seed);
const input = new Input();
const sounds = new SoundBank();
input.attach(canvas);
input.onFirstGesture = () => sounds.unlock();

let screen = SCREEN_TITLE;
let best = 0;
let newBest = false;
try {
  best = Number(localStorage.getItem('turkey-escape-best') || 0) || 0;
} catch {
  best = 0;
}

let last = performance.now();
let acc = 0;
const STEP = 1 / 60;

function saveBest() {
  newBest = Math.floor(world.score) > best && world.score > 0;
  if (Math.floor(world.score) > best) {
    best = Math.floor(world.score);
    try {
      localStorage.setItem('turkey-escape-best', String(best));
    } catch {
      /* storage unavailable; best lives for the session only */
    }
  }
}

function startRun() {
  world.reset();
  screen = SCREEN_PLAY;
  sounds.click();
}

function toTitle() {
  world.reset();
  screen = SCREEN_TITLE;
}

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const t = now / 1000;

  if (screen === SCREEN_TITLE) {
    // The farmyard idles behind the title; any jump starts the run.
    // A stray collision while idling just restarts the backdrop, never the game.
    world.step(dt, 0, false, false);
    if (world.over || world.lives < 3) world.reset();
    if (input.takeJump() || input.anyKey) {
      input.anyKey = false;
      startRun();
    }
  } else if (screen === SCREEN_PLAY) {
    acc += dt;
    while (acc >= STEP) {
      acc -= STEP;
      const jump = input.takeJump();
      const jumpsBefore = world.player.jumps;
      const events = world.step(STEP, input.steer(), jump, input.sprint);
      if (jump && world.player.jumps > jumpsBefore) {
        if (world.player.jumps === 1) sounds.jump();
        else sounds.flap();
      }
      if (events & EVENT_CORN) sounds.corn();
      if (events & EVENT_FEATHER) sounds.feather();
      if (events & EVENT_HEART) sounds.corn();
      if (events & EVENT_STAGE) sounds.shout();
      if (events & EVENT_HIT) {
        sounds.hit();
        if (world.lives > 0) sounds.shout();
      }
      if (events & EVENT_OVER) {
        saveBest();
        sounds.lose();
        screen = SCREEN_OVER;
      } else if (events & EVENT_WIN) {
        saveBest();
        sounds.win();
        screen = SCREEN_WIN;
      }
    }
  } else {
    // Over / win: R or a click restarts, T goes back to the title.
    if (input.takeJump()) startRun();
  }
  render(ctx, world, screen, t, best, newBest);
  requestAnimationFrame(frame);
}

// Keyboard shortcuts that live outside the run loop.
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyR' && (screen === SCREEN_OVER || screen === SCREEN_WIN)) startRun();
  if (e.code === 'KeyT' && screen !== SCREEN_TITLE) toTitle();
  if (e.code === 'KeyM') sounds.toggleMute();
  if (e.code === 'KeyP' && screen === SCREEN_PLAY) toTitle();
});

if (shotName) {
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  render(ctx, world, screen, 3.2, best, false);
  window.__shotReady = true;
} else {
  requestAnimationFrame(frame);
}

// Debug handle for playtesting: state, and a way to drive the run.
window.__turkey = {
  world,
  get screen() { return screen; },
  start: startRun,
  state: () => ({
    screen,
    distance: Math.floor(world.distance),
    score: Math.floor(world.score),
    lives: world.lives,
    gap: Math.round(world.gap),
    stage: world.stage.name,
    corn: world.corn,
    x: Math.round(world.player.x),
    y: Math.round(world.player.y),
    items: world.items.length,
  }),
};
