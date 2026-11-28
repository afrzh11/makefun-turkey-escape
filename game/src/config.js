// Tuning for Turkey's Great Escape: a side-view escape run in three stages.
// All distances are in metres; the world scrolls in pixels (PX_PER_M = 12).
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 600;
export const PX_PER_M = 24;

// The escape: 900 m from the farmhouse door to the freedom gate in the forest.
export const GOAL_M = 900;
export const STAGES = [
  { name: 'Farmyard', from: 0, to: 300, drain: 1.2, tint: '#f7a83c' },
  { name: 'Kitchen', from: 300, to: 600, drain: 1.7, tint: '#e2583e' },
  { name: 'Forest', from: 600, to: 900, drain: 1.4, tint: '#3e7d4e' },
];

// The turkey: a plump bird that runs, jumps and double-flaps.
export const TURKEY = {
  xMin: 170,
  xMax: 560,
  width: 78,
  height: 68,
  groundY: GROUND_Y,
  moveSpeed: 320,
  jumpVel: -1080,
  flapVel: -880,
  gravity: 2300,
};

// The farmer behind you: the gap is your life. Corn and sprinting widen it,
// stumbles and hits shrink it. Gap 0 means caught.
export const FARMER = {
  gapStart: 100,
  gapPerHit: 15,
  gapPerCorn: 3,
  gapPerFeather: 10,
  sprintGain: 4,
};

// Scroll speed and how it grows with distance.
export const RUN = {
  baseSpeed: 240,
  speedPerMetre: 0.25,
  maxSpeed: 480,
  sprintMult: 1.35,
};

export const LIVES = 3;
export const SCORE_CORN = 25;
export const SCORE_FEATHER = 100;
export const SCORE_METRE = 2;

// Hazard spawn pacing (seconds between spawns, shrinking as you run further).
export const SPAWN = { first: 1.25, last: 0.8 };

// Hazard shapes: width/height in px, and how much of the box actually hurts
// (a little forgiveness keeps narrow escapes fair).
export const HAZARDS = {
  fence: { w: 26, h: 74, hurt: 0.8 },
  hay: { w: 78, h: 58, hurt: 0.8 },
  log: { w: 96, h: 46, hurt: 0.8 },
  bramble: { w: 84, h: 52, hurt: 0.8 },
  pin: { w: 66, h: 30, hurt: 0.8, speed: 420 },
  oven: { w: 88, h: 96, hurt: 0.8 },
  knife: { w: 22, h: 74, hurt: 0.7, fall: 760 },
};

export const STEP = 1 / 60;
