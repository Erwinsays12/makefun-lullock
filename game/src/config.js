// Lullock: every tuning number and colour in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size. Everything is slow on purpose: the rings turn at a
// gentle pace, the scene dims a little with every moth that settles, and the
// session closes on slow breaths. There is no score, no timer and no fail state.

export const FIELD = { width: 1280, height: 720, centreX: 640, centreY: 360 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** One slow rotating puzzle: three concentric dream rings around the same centre. */
export const RINGS = [
  {
    radius: 150,
    // Where each glowmoth starts on its ring, in degrees, and the angle of the
    // moon-nest it belongs in. The offsets differ per moth, so turning the ring
    // settles them one at a time instead of all at once.
    moths: [20, 140, 265],
    nests: [55, 190, 300],
  },
  {
    radius: 210,
    moths: [80, 190, 310],
    nests: [140, 235, 350],
  },
  {
    radius: 270,
    moths: [10, 130, 250],
    nests: [45, 200, 285],
  },
];

/** How close, in degrees, a moth must drift to its nest before it settles home. */
export const SETTLE_TOLERANCE_DEG = 5;

/** The fastest a ring ever turns, in degrees per second, however hard you drag. */
export const MAX_TURN_DEG_PER_SEC = 42;

/** How fast a ring's turning eases toward the speed you ask for, per second. */
export const TURN_EASE_PER_SEC = 6;

/** The rings' own barely-there drift, degrees per second, so the scene never sits dead still. */
export const IDLE_DRIFT_DEG_PER_SEC = 1.2;

/** How dark the scene gets, at most, as moths settle home (0 is full daylight-dusk, 1 is night). */
export const MAX_DIM = 0.74;

/** How far the ambient sound quiets as the scene dims (1 is full volume, 0 is silent). */
export const MIN_VOLUME = 0.22;

/** The closing breathing cue: slow breaths, inhale then exhale, before goodnight. */
export const BREATH = {
  count: 4,
  inhaleSeconds: 3.4,
  exhaleSeconds: 4.2,
  holdSeconds: 0.8,
};

/** A soft dusk palette that stays readable as it darkens: low contrast, warm gold on indigo. */
export const PALETTE = {
  skyTop: '#1c2140',
  skyMid: '#3a3160',
  skyLow: '#6b4a6e',
  horizonGlow: '#d99a7a',
  moon: '#f4e9c8',
  moonHalo: 'rgba(244, 233, 200, 0.16)',
  hillFar: '#2c2750',
  hillNear: '#221d42',
  star: '#e8ecff',
  ring: '#8f86c9',
  ringGlow: 'rgba(143, 134, 201, 0.35)',
  nest: '#6f659f',
  nestGlow: 'rgba(214, 186, 120, 0.4)',
  moth: '#f2cd7e',
  mothCore: '#fff3cf',
  mothWing: 'rgba(242, 205, 126, 0.5)',
  firefly: '#ffe9a8',
  text: '#ece7f5',
  textSoft: '#b9b2d4',
  textFaint: '#8d86ad',
  breathCircle: 'rgba(236, 231, 245, 0.55)',
  breathFill: 'rgba(143, 134, 201, 0.16)',
  nightVeil: 'rgba(7, 9, 24, 1)',
};

export const FONT = '"Georgia", "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';
