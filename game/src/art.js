// Every picture in the game is drawn here in code: no image files, no copied art.
// Palette: a Thanksgiving dusk — pumpkin orange, harvest gold, barn red, deep brown.
export const PALETTE = {
  skyTop: '#2e1a4e',
  skyMid: '#c94f2e',
  skyLow: '#f7a83c',
  sun: '#ffd76a',
  hillFar: '#7a4a2b',
  hillNear: '#5d3a22',
  ground: '#8a5a2b',
  grass: '#c98a2e',
  barn: '#a83226',
  fence: '#6e4520',
  turkeyBody: '#b07a35',
  turkeyDark: '#7a4a22',
  turkeyWing: '#8a5a2b',
  turkeyHead: '#d9a05b',
  wattle: '#d93a2b',
  beak: '#f2a541',
  tailA: '#b06a2a',
  tailB: '#7a4a1e',
  tailC: '#d98a3d',
  farmerShirt: '#3e6b8e',
  farmerPants: '#4a3b28',
  farmerHat: '#d9b64a',
  farmerSkin: '#e8b98a',
  corn: '#f2c531',
  cornHusk: '#5e8a3c',
  featherGold: '#ffd94a',
  flameA: '#ffcf3d',
  flameB: '#ff7a1a',
  flameC: '#e2481e',
  knifeBlade: '#dfe6ea',
  knifeHandle: '#4a2c14',
  oven: '#3a3a42',
};

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

/** The hero: a plump turkey mid-stride, tail fanned, wings ready to flap. */
export function drawTurkey(ctx, x, y, w, h, t, opts = {}) {
  const { running = true, flapping = false, invincible = false, dead = false } = opts;
  const bob = running ? Math.sin(t * 14) * 3 : 0;
  const legSwing = running ? Math.sin(t * 14) * 9 : 0;
  const flap = flapping ? Math.sin(t * 26) * 0.7 : Math.sin(t * 14) * 0.18;
  ctx.save();
  ctx.translate(x, y + bob);
  if (invincible && Math.floor(t * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  if (dead) ctx.rotate(0.5);
  // Tail fan: five feathers behind the body.
  ctx.save();
  ctx.translate(-w * 0.42, -h * 0.1);
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.42 - 0.5);
    ctx.fillStyle = [PALETTE.tailB, PALETTE.tailA, PALETTE.tailC, PALETTE.tailA, PALETTE.tailB][i + 2];
    ctx.beginPath();
    ctx.ellipse(-w * 0.3, 0, w * 0.26, h * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7d774';
    ctx.beginPath();
    ctx.ellipse(-w * 0.48, 0, w * 0.07, h * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // Legs.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-w * 0.08, h * 0.32);
  ctx.lineTo(-w * 0.08 + legSwing, h * 0.5);
  ctx.moveTo(w * 0.1, h * 0.32);
  ctx.lineTo(w * 0.1 - legSwing, h * 0.5);
  ctx.stroke();
  // Body, with a dark rim so the bird reads against the dirt.
  ellipse(ctx, 0, 0, w * 0.42, h * 0.36, PALETTE.turkeyBody);
  ctx.strokeStyle = 'rgba(40, 20, 5, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.42, h * 0.36, 0, 0, Math.PI * 2);
  ctx.stroke();
  ellipse(ctx, -w * 0.05, h * 0.08, w * 0.3, h * 0.24, PALETTE.turkeyDark);
  // Pale belly patch: the turkey's bright spot.
  ellipse(ctx, w * 0.08, h * 0.12, w * 0.2, h * 0.14, '#e8b878');
  // Wing, flapping.
  ctx.save();
  ctx.translate(-w * 0.05, -h * 0.05);
  ctx.rotate(-0.5 - flap);
  ellipse(ctx, -w * 0.16, 0, w * 0.26, h * 0.16, PALETTE.turkeyWing);
  ctx.restore();
  // Neck + head.
  ctx.strokeStyle = PALETTE.turkeyHead;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(w * 0.28, -h * 0.2);
  ctx.quadraticCurveTo(w * 0.42, -h * 0.42, w * 0.34, -h * 0.55);
  ctx.stroke();
  ellipse(ctx, w * 0.35, -h * 0.58, w * 0.13, h * 0.13, PALETTE.turkeyHead);
  // Beak + wattle + eye.
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(w * 0.44, -h * 0.6);
  ctx.lineTo(w * 0.62, -h * 0.54);
  ctx.lineTo(w * 0.44, -h * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(w * 0.42, -h * 0.44, w * 0.045, h * 0.1, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1206';
  ctx.beginPath();
  ctx.arc(w * 0.38, -h * 0.62, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The farmer: overalls, straw hat, pitchfork, gaining on you from the left. */
export function drawFarmer(ctx, x, y, w, h, t, shouting = false) {
  const swing = Math.sin(t * 11);
  ctx.save();
  ctx.translate(x, y);
  // Back leg / front leg.
  ctx.strokeStyle = PALETTE.farmerPants;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-w * 0.05, h * 0.1);
  ctx.lineTo(-w * 0.05 + swing * 8, h * 0.42);
  ctx.moveTo(w * 0.12, h * 0.1);
  ctx.lineTo(w * 0.12 - swing * 8, h * 0.42);
  ctx.stroke();
  // Body: shirt + overalls.
  roundRect(ctx, -w * 0.24, -h * 0.28, w * 0.48, h * 0.42, 8, PALETTE.farmerShirt);
  roundRect(ctx, -w * 0.2, -h * 0.08, w * 0.4, h * 0.24, 6, PALETTE.farmerPants);
  // Arm pumping, pitchfork in hand.
  ctx.strokeStyle = PALETTE.farmerSkin;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(w * 0.2, -h * 0.18);
  ctx.lineTo(w * 0.42, -h * 0.05 + swing * 6);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(w * 0.42, -h * 0.42);
  ctx.lineTo(w * 0.42, h * 0.1);
  ctx.stroke();
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(w * 0.42 + i * 7, -h * 0.42);
    ctx.lineTo(w * 0.42 + i * 7, -h * 0.58);
    ctx.stroke();
  }
  // Head + beard + straw hat.
  ellipse(ctx, w * 0.05, -h * 0.42, w * 0.16, h * 0.15, PALETTE.farmerSkin);
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.ellipse(w * 0.08, -h * 0.3, w * 0.13, h * 0.09, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(w * 0.05, -h * 0.52, w * 0.3, h * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();
  roundRect(ctx, -w * 0.09, -h * 0.68, w * 0.28, h * 0.16, 5, PALETTE.farmerHat);
  // Angry eyes + shout.
  ctx.fillStyle = '#1d1206';
  ctx.beginPath();
  ctx.arc(w * 0.1, -h * 0.46, 3, 0, Math.PI * 2);
  ctx.arc(w * 0.2, -h * 0.46, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1d1206';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w * 0.05, -h * 0.52);
  ctx.lineTo(w * 0.15, -h * 0.5);
  ctx.moveTo(w * 0.25, -h * 0.52);
  ctx.lineTo(w * 0.15, -h * 0.5);
  ctx.stroke();
  if (shouting) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('!', w * 0.42, -h * 0.72);
  }
  ctx.restore();
}

/** Hazards and pickups, each drawn from the same autumn toy-box. */
export function drawHazard(ctx, kind, x, y, w, h, t, seed = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (kind === 'fence') {
    ctx.fillStyle = PALETTE.fence;
    ctx.fillRect(-w / 2, -h, 8, h);
    ctx.fillRect(w / 2 - 8, -h, 8, h);
    ctx.fillRect(-w / 2 - 6, -h + 12, w + 12, 9);
    ctx.fillRect(-w / 2 - 6, -h + 38, w + 12, 9);
  } else if (kind === 'hay') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(0, -h / 2, w / 2, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#a87a1e';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * w * 0.16, -h + 8);
      ctx.lineTo(i * w * 0.16, -h / 2 - 6);
      ctx.stroke();
    }
  } else if (kind === 'log') {
    ctx.fillStyle = '#6e4520';
    roundRect(ctx, -w / 2, -h, w, h, h / 2, '#6e4520');
    ctx.fillStyle = '#c99a5b';
    ctx.beginPath();
    ctx.ellipse(-w / 2 + 6, -h / 2, 10, h / 2 - 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a3b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-w / 2 + 6, -h / 2, 5, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'bramble') {
    ctx.strokeStyle = '#3c5a24';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 7; i += 1) {
      const a = -Math.PI * (0.15 + (i / 7) * 0.7) + Math.sin(seed + i) * 0.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * w * 0.55, Math.sin(a) * h);
      ctx.stroke();
    }
    ctx.fillStyle = '#7a2b3c';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(-w * 0.3 + i * w * 0.15, -h * (0.5 + ((seed + i) % 3) * 0.14), 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'pin') {
    ctx.save();
    ctx.rotate(t * 9);
    ctx.fillStyle = '#c99a5b';
    roundRect(ctx, -w / 2, -h / 2, w, h, h / 2, '#c99a5b');
    ctx.fillStyle = '#8a6a3b';
    ctx.fillRect(-w / 2 - 8, -h / 2 + 4, 8, h - 8);
    ctx.fillRect(w / 2, -h / 2 + 4, 8, h - 8);
    ctx.restore();
  } else if (kind === 'oven') {
    // Heat glow behind the box so the oven reads as danger from afar.
    ctx.fillStyle = 'rgba(255, 122, 26, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.4, w * 0.75, h * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    roundRect(ctx, -w / 2, -h, w, h, 8, PALETTE.oven);
    ctx.fillStyle = '#22222a';
    roundRect(ctx, -w / 2 + 12, -h + 16, w - 24, h * 0.45, 6, '#22222a');
    const flick = 0.7 + Math.sin(t * 17 + seed) * 0.3;
    ctx.fillStyle = PALETTE.flameB;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 22, -h + 16 + h * 0.45);
    ctx.quadraticCurveTo(-w * 0.2, -h - 58 * flick, -w / 2 + w * 0.32, -h + 16 + h * 0.45);
    ctx.quadraticCurveTo(0, -h - 76 * flick, w / 2 - 22, -h + 16 + h * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.flameA;
    ctx.beginPath();
    ctx.moveTo(-w * 0.22, -h + 16 + h * 0.45);
    ctx.quadraticCurveTo(0, -h - 34 * flick, w * 0.22, -h + 16 + h * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', 0, -h + h * 0.82);
  } else if (kind === 'knife') {
    ctx.save();
    ctx.rotate(Math.sin(t * 3 + seed) * 0.25);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h * 0.4);
    ctx.lineTo(0, -h);
    ctx.lineTo(w / 2, -h * 0.4);
    ctx.lineTo(w / 2, h * 0.1);
    ctx.lineTo(-w / 2, h * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.knifeHandle;
    roundRect(ctx, -w / 2, h * 0.1, w, h * 0.3, 4, PALETTE.knifeHandle);
    ctx.restore();
  }
  ctx.restore();
}

export function drawCorn(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 5) * 3);
  ctx.rotate(-0.35);
  ctx.fillStyle = PALETTE.cornHusk;
  ctx.beginPath();
  ctx.moveTo(-12, 14);
  ctx.lineTo(-20, 26);
  ctx.lineTo(-4, 20);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(12, 14);
  ctx.lineTo(20, 26);
  ctx.lineTo(4, 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.corn;
  ellipse(ctx, 0, 0, 13, 17, PALETTE.corn);
  ctx.fillStyle = '#d9a41e';
  for (let r = -1; r <= 1; r += 1) {
    for (let c = -1; c <= 1; c += 1) {
      ctx.beginPath();
      ctx.arc(c * 7, r * 9, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawFeather(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 4) * 4);
  ctx.rotate(Math.sin(t * 3) * 0.3);
  ctx.fillStyle = PALETTE.featherGold;
  ctx.beginPath();
  ctx.ellipse(0, -6, 9, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.ellipse(0, -10, 4, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9962e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.lineTo(0, 26);
  ctx.stroke();
  ctx.restore();
}

export function drawHeart(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 5) * 3);
  ctx.fillStyle = '#e2483d';
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-16, -4, -10, -16, 0, -7);
  ctx.bezierCurveTo(10, -16, 16, -4, 0, 10);
  ctx.fill();
  ctx.restore();
}

/** Dusk sky, low sun, drifting clouds and far hills — the parallax backdrop. */
export function drawSky(ctx, w, h, t, scroll, stageTint) {
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.75);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Low sun.
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(w * 0.78, h * 0.3, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 215, 106, 0.25)';
  ctx.beginPath();
  ctx.arc(w * 0.78, h * 0.3, 74, 0, Math.PI * 2);
  ctx.fill();
  // Clouds drift slowly with the scroll.
  ctx.fillStyle = 'rgba(255, 214, 170, 0.5)';
  for (let i = 0; i < 5; i += 1) {
    const cx = ((i * 397 - scroll * 0.12) % (w + 320) + w + 320) % (w + 320) - 160;
    const cy = 70 + (i % 3) * 52;
    ellipse(ctx, cx, cy, 62, 16, 'rgba(255, 214, 170, 0.5)');
    ellipse(ctx, cx + 34, cy + 6, 44, 13, 'rgba(255, 214, 170, 0.5)');
  }
  // Far hills.
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.62);
  for (let x = 0; x <= w; x += 40) {
    ctx.lineTo(x, h * 0.62 - Math.sin((x + scroll * 0.25) * 0.006) * 34 - 12);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  // Stage tint wash, stronger as the stage deepens.
  ctx.fillStyle = stageTint;
  ctx.globalAlpha = 0.08;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;
}

/** Near ground: dirt, grass tufts and the odd pumpkin, scrolling past. */
export function drawGround(ctx, w, groundY, h, scroll, t) {
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, groundY, w, 10);
  ctx.strokeStyle = '#7a4a1e';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i += 1) {
    const gx = ((i * 173 - scroll) % (w + 120) + w + 120) % (w + 120) - 60;
    ctx.beginPath();
    ctx.moveTo(gx, groundY + 10);
    ctx.lineTo(gx + 4, groundY + 2);
    ctx.lineTo(gx + 8, groundY + 10);
    ctx.stroke();
  }
  // Pumpkins rolling by in the farmyard.
  for (let i = 0; i < 3; i += 1) {
    const px = ((i * 521 + 260 - scroll * 0.9) % (w + 240) + w + 240) % (w + 240) - 120;
    ctx.fillStyle = '#e2701d';
    ellipse(ctx, px, groundY + 26, 20, 15, '#e2701d');
    ctx.strokeStyle = '#a34d0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, groundY + 12);
    ctx.lineTo(px, groundY + 40);
    ctx.stroke();
  }
}
