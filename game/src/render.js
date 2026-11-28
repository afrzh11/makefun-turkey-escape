// Everything the player sees: the scrolling farm, the farmer on your tail,
// the HUD, and the title / caught / escaped screens. All text is drawn on the
// canvas so the screenshots show the whole game, menus included.
import { GOAL_M, GROUND_Y, TURKEY, VIEW } from './config.js';
import { drawCorn, drawFarmer, drawFeather, drawGround, drawHazard, drawHeart, drawSky, drawTurkey, PALETTE } from './art.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

function text(ctx, s, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function panel(ctx, x, y, w, h, fill = 'rgba(30, 12, 6, 0.72)') {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 214, 106, 0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function hearts(ctx, lives, max, x, y) {
  for (let i = 0; i < max; i += 1) {
    const hx = x + i * 34;
    ctx.save();
    ctx.translate(hx, y);
    ctx.fillStyle = i < lives ? '#e2483d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(0, 9);
    ctx.bezierCurveTo(-14, -3, -9, -14, 0, -6);
    ctx.bezierCurveTo(9, -14, 14, -3, 0, 9);
    ctx.fill();
    ctx.restore();
  }
}

export function render(ctx, world, screen, t, best, newBest = false) {
  const w = VIEW.width;
  const h = VIEW.height;
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake * 22, (Math.random() - 0.5) * world.shake * 22);
  }
  drawSky(ctx, w, h, t, world.scroll, world.stage.tint);
  // Barn silhouette on the far hill, sliding by slowly.
  const barnX = ((w * 0.62 - world.scroll * 0.18) % (w + 400) + w + 400) % (w + 400) - 200;
  ctx.fillStyle = PALETTE.barn;
  ctx.fillRect(barnX, h * 0.5, 120, 90);
  ctx.fillStyle = '#7a241c';
  ctx.beginPath();
  ctx.moveTo(barnX - 8, h * 0.5);
  ctx.lineTo(barnX + 60, h * 0.5 - 44);
  ctx.lineTo(barnX + 128, h * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7d774';
  ctx.fillRect(barnX + 48, h * 0.5 + 44, 24, 46);
  // Midground: autumn trees and a fence line, slower than the ground.
  for (let i = 0; i < 4; i += 1) {
    const tx = ((i * 461 + 120 - world.scroll * 0.35) % (w + 320) + w + 320) % (w + 320) - 160;
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(tx - 5, h * 0.56, 10, 50);
    ctx.fillStyle = i % 2 ? '#c96a1e' : '#a84a2a';
    ctx.beginPath();
    ctx.moveTo(tx - 42, h * 0.58);
    ctx.lineTo(tx, h * 0.44);
    ctx.lineTo(tx + 42, h * 0.58);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = PALETTE.fence;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 34);
  ctx.lineTo(w, GROUND_Y - 34);
  ctx.stroke();
  for (let i = 0; i < 10; i += 1) {
    const fx = ((i * 173 - world.scroll * 0.55) % (w + 180) + w + 180) % (w + 180) - 90;
    ctx.fillStyle = PALETTE.fence;
    ctx.fillRect(fx, GROUND_Y - 52, 8, 52);
  }
  drawGround(ctx, w, GROUND_Y, h, world.scroll, t);

  // The freedom gate waits at the end of the forest.
  if (world.distance > GOAL_M - 120) {
    const gx = w - 170 - (GOAL_M - world.distance) * 8;
    ctx.fillStyle = '#3e7d4e';
    ctx.fillRect(gx - 8, GROUND_Y - 170, 16, 170);
    ctx.fillRect(gx + 90, GROUND_Y - 170, 16, 170);
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FREEDOM', gx + 50, GROUND_Y - 190);
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y - 160);
    ctx.lineTo(gx + 98, GROUND_Y - 160);
    ctx.lineTo(gx + 98, GROUND_Y - 120);
    ctx.lineTo(gx, GROUND_Y - 120);
    ctx.closePath();
    ctx.fill();
  }

  // Items: pickups bob, hazards sit on the ground, knives fall from the sky.
  for (const item of world.items) {
    if (!item.active) continue;
    const bobY = item.kind === 'corn' || item.kind === 'feather' || item.kind === 'heart'
      ? Math.sin((item.bob || 0) * 5) * 4
      : 0;
    if (item.kind === 'corn') drawCorn(ctx, item.x, item.y + bobY, t);
    else if (item.kind === 'feather') drawFeather(ctx, item.x, item.y + bobY, t);
    else if (item.kind === 'heart') drawHeart(ctx, item.x, item.y + bobY, t);
    else if (item.kind === 'knife') {
      // A warning shadow on the ground under a falling knife.
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(item.x, GROUND_Y + 8, 26, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      drawHazard(ctx, 'knife', item.x, item.y, item.w, item.h, t, item.seed || 0);
    } else {
      drawHazard(ctx, item.kind, item.x, item.y, item.w, item.h, t, item.seed || 0);
    }
  }

  // Particles.
  for (const pt of world.particles) {
    ctx.globalAlpha = Math.max(0, pt.life * 2);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The farmer, always on your tail: his distance from the left edge is the gap.
  const farmerX = 30 + (world.gap / 100) * 130;
  const shouting = world.gap < 30;
  drawFarmer(ctx, farmerX, GROUND_Y - 46, 92, 96, t, shouting);
  if (shouting) text(ctx, 'GET BACK HERE!', farmerX + 70, GROUND_Y - 170, 20, '#fff', 'left');

  // The turkey.
  const p = world.player;
  const flapping = !p.onGround && p.jumps >= 1;
  drawTurkey(ctx, p.x, p.y + TURKEY.height / 2, TURKEY.width, TURKEY.height, t, {
    running: screen === SCREEN_PLAY,
    flapping,
    invincible: t < world.invincibleUntil || t < world.featherUntil,
    dead: world.over,
  });

  if (world.flash > 0) {
    ctx.fillStyle = `rgba(226, 72, 61, ${world.flash * 0.8})`;
    ctx.fillRect(0, 0, w, h);
  }

  if (screen === SCREEN_PLAY || screen === SCREEN_OVER || screen === SCREEN_WIN) drawHud(ctx, world, t);
  if (screen === SCREEN_TITLE) drawTitle(ctx, t, best);
  if (screen === SCREEN_OVER) drawOver(ctx, world, best, t, newBest);
  if (screen === SCREEN_WIN) drawWin(ctx, world, best, t, newBest);
  ctx.restore();
}

function drawHud(ctx, world, t) {
  const w = VIEW.width;
  // Top bar: score left, stage + distance centre, hearts right.
  panel(ctx, 16, 14, 250, 54, 'rgba(30, 12, 6, 0.6)');
  text(ctx, `SCORE ${Math.floor(world.score)}`, 30, 42, 24, '#ffd76a', 'left');
  hearts(ctx, world.lives, 3, w - 120, 42);
  text(ctx, `🌽 ${world.corn}`, w - 150, 42, 22, '#f2c531', 'right');
  // Progress: farmhouse → kitchen → forest → freedom.
  const px = 300;
  const pw = w - 600;
  const py = 34;
  ctx.fillStyle = 'rgba(30, 12, 6, 0.6)';
  ctx.beginPath();
  ctx.roundRect(px - 8, py - 12, pw + 16, 34, 12);
  ctx.fill();
  const frac = Math.min(1, world.distance / GOAL_M);
  const grad = ctx.createLinearGradient(px, 0, px + pw, 0);
  grad.addColorStop(0, '#f7a83c');
  grad.addColorStop(0.5, '#e2583e');
  grad.addColorStop(1, '#3e7d4e');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(px, py - 4, pw * frac, 18, 8);
  ctx.fill();
  // Stage ticks.
  ctx.fillStyle = '#fff';
  for (const s of [300, 600]) {
    const tx = px + (s / GOAL_M) * pw;
    ctx.fillRect(tx - 1, py - 10, 2, 30);
  }
  text(ctx, `${world.stage.name}  ·  ${Math.floor(world.distance)}m / ${GOAL_M}m`, px + pw / 2, py + 26, 15, '#fff');
  // Farmer gap meter (bottom left): how close he is.
  panel(ctx, 16, VIEW.height - 58, 260, 42, 'rgba(30, 12, 6, 0.6)');
  text(ctx, 'FARMER', 30, VIEW.height - 37, 15, '#fff', 'left');
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.beginPath();
  ctx.roundRect(100, VIEW.height - 46, 160, 16, 8);
  ctx.fill();
  const gapFrac = world.gap / 100;
  ctx.fillStyle = gapFrac > 0.5 ? '#7ed957' : gapFrac > 0.25 ? '#ffd94a' : '#e2483d';
  ctx.beginPath();
  ctx.roundRect(100, VIEW.height - 46, 160 * gapFrac, 16, 8);
  ctx.fill();
  if (t < world.featherUntil) text(ctx, '✦ GOLDEN FEATHER — INVINCIBLE ✦', VIEW.width / 2, 84, 20, '#ffd94a');
}

function drawTitle(ctx, t, best) {
  const w = VIEW.width;
  const h = VIEW.height;
  ctx.fillStyle = 'rgba(20, 8, 20, 0.35)';
  ctx.fillRect(0, 0, w, h);
  // Big hero turkey, bobbing.
  drawTurkey(ctx, w / 2, 300 + Math.sin(t * 2) * 8, 190, 160, t, { running: false });
  text(ctx, "TURKEY'S GREAT ESCAPE", w / 2, 120, 64, '#ffd76a');
  text(ctx, 'One turkey. One farmer. One Thanksgiving dinner to dodge.', w / 2, 168, 24, '#fff');
  panel(ctx, w / 2 - 330, 400, 660, 150);
  text(ctx, 'RUN from the farmhouse to the forest — 900m to freedom!', w / 2, 432, 22, '#fff');
  text(ctx, 'SPACE / CLICK — jump & double-flap    ← → — steer    SHIFT — sprint', w / 2, 466, 19, '#ffd76a');
  text(ctx, 'Grab corn to slow the farmer. Golden feathers make you untouchable.', w / 2, 498, 19, '#fff');
  text(ctx, 'PRESS SPACE OR CLICK TO RUN', w / 2, 600, 26, Math.floor(t * 2) % 2 ? '#ffd76a' : '#fff');
  if (best > 0) text(ctx, `Best score: ${Math.floor(best)}`, w / 2, 648, 20, '#fff');
}

function drawOver(ctx, world, best, t, newBest = false) {
  const w = VIEW.width;
  const h = VIEW.height;
  ctx.fillStyle = 'rgba(20, 5, 5, 0.55)';
  ctx.fillRect(0, 0, w, h);
  panel(ctx, w / 2 - 340, 190, 680, 300);
  text(ctx, 'CAUGHT!', w / 2, 250, 64, '#ff7a5c');
  text(ctx, 'The farmer got you. Dinner is served...', w / 2, 312, 24, '#fff');
  text(ctx, `You ran ${Math.floor(world.distance)}m  ·  Score ${Math.floor(world.score)}  ·  🌽 ${world.corn}`, w / 2, 362, 22, '#ffd76a');
  if (newBest) text(ctx, '★ NEW BEST SCORE! ★', w / 2, 402, 22, '#ffd94a');
  text(ctx, 'Press R or CLICK to try again', w / 2, 452, 24, Math.floor(t * 2) % 2 ? '#ffd76a' : '#fff');
}

function drawWin(ctx, world, best, t, newBest = false) {
  const w = VIEW.width;
  const h = VIEW.height;
  ctx.fillStyle = 'rgba(8, 30, 12, 0.45)';
  ctx.fillRect(0, 0, w, h);
  panel(ctx, w / 2 - 340, 170, 680, 330);
  text(ctx, 'ESCAPED!', w / 2, 232, 64, '#7ed957');
  text(ctx, 'You made it to the forest. No Thanksgiving dinner this year!', w / 2, 292, 24, '#fff');
  text(ctx, `900m in ${world.runTime.toFixed(1)}s  ·  Score ${Math.floor(world.score)}  ·  🌽 ${world.corn}`, w / 2, 342, 22, '#ffd76a');
  if (newBest) text(ctx, '★ NEW BEST SCORE! ★', w / 2, 382, 22, '#ffd94a');
  text(ctx, 'Press R or CLICK to run again', w / 2, 442, 24, Math.floor(t * 2) % 2 ? '#ffd76a' : '#fff');
}
