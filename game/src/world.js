// The puzzle itself: three concentric rings, each carrying glowmoths that belong in
// moon-nests around the ring. Turn a ring slowly and a moth drifts toward its nest;
// when it arrives it settles home with a soft glow, the scene dims a little and the
// sound quiets a little. When all nine moths are home the rings fade and the session
// closes on slow breaths. There is no score, no timer and no fail state.

import {
  BREATH,
  FIELD,
  IDLE_DRIFT_DEG_PER_SEC,
  MAX_DIM,
  MAX_TURN_DEG_PER_SEC,
  RINGS,
  SETTLE_TOLERANCE_DEG,
  STEP,
  TURN_EASE_PER_SEC,
} from './config.js';
import { range } from './random.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_BREATH = 'breath';
export const PHASE_NIGHT = 'night';

export const EVENT_SETTLE = 1;
export const EVENT_BREATH = 2;
export const EVENT_NIGHT = 4;

const DEG = Math.PI / 180;
const TWO_PI = Math.PI * 2;

/** The shortest signed distance between two angles, in radians. */
function angleDistance(a, b) {
  let d = (a - b) % TWO_PI;
  if (d > Math.PI) d -= TWO_PI;
  if (d < -Math.PI) d += TWO_PI;
  return d;
}

/** A moth's current angle on its ring: its nest, once settled, or its place on the turning ring. */
export function mothAngle(ring, moth) {
  if (moth.settled) return moth.home;
  return ring.rotation + moth.base;
}

export function createWorld(random) {
  // The night sky above the rings: seeded stars that twinkle and fireflies that wander.
  const stars = [];
  for (let index = 0; index < 110; index += 1) {
    stars.push({
      x: range(random, 0, FIELD.width),
      y: range(random, 0, FIELD.height * 0.62),
      radius: range(random, 0.6, 1.9),
      twinkleSpeed: range(random, 0.4, 1.4),
      twinklePhase: range(random, 0, TWO_PI),
      baseAlpha: range(random, 0.35, 0.9),
    });
  }
  const fireflies = [];
  for (let index = 0; index < 14; index += 1) {
    fireflies.push({
      x: range(random, 60, FIELD.width - 60),
      y: range(random, FIELD.height * 0.45, FIELD.height - 60),
      driftPhase: range(random, 0, TWO_PI),
      driftSpeed: range(random, 0.05, 0.16),
      glowPhase: range(random, 0, TWO_PI),
    });
  }

  const state = {
    phase: PHASE_TITLE,
    time: 0,
    dim: 0,
    settled: 0,
    totalMoths: 0,
    breathIndex: 0,
    breathPhase: 'in',
    breathTime: 0,
    breathCycle: 0,
    rings: [],
    stars,
    fireflies,
  };

  function reset() {
    state.phase = PHASE_TITLE;
    state.time = 0;
    state.dim = 0;
    state.settled = 0;
    state.totalMoths = 0;
    state.breathIndex = 0;
    state.breathPhase = 'in';
    state.breathTime = 0;
    state.breathCycle = 0;
    state.rings = RINGS.map((ring, ringIndex) => ({
      radius: ring.radius,
      rotation: 0,
      velocity: 0,
      driftDirection: ringIndex % 2 === 0 ? 1 : -1,
      moths: ring.moths.map((baseDeg, mothIndex) => {
        state.totalMoths += 1;
        return {
          base: baseDeg * DEG,
          home: ring.nests[mothIndex] * DEG,
          settled: false,
          glow: 0,
        };
      }),
    }));
  }

  reset();

  /**
   * Advance the world one fixed step. `turns` holds, per ring, the turning speed the
   * player asks for in degrees per second (already capped by the input layer).
   * Returns a bitmask of events that happened on this step.
   */
  function step(dt, turns, start) {
    let events = 0;
    state.time += dt;

    // The settle glows fade gently after they flare.
    for (const ring of state.rings) {
      for (const moth of ring.moths) {
        if (moth.glow > 0) moth.glow = Math.max(0, moth.glow - dt * 0.35);
      }
    }

    if (state.phase === PHASE_TITLE) {
      // The rings drift on their own behind the title, barely, so the scene is alive.
      for (const ring of state.rings) {
        ring.rotation += ring.driftDirection * IDLE_DRIFT_DEG_PER_SEC * DEG * dt * 0.4;
      }
      if (start) state.phase = PHASE_PLAY;
      return events;
    }

    if (state.phase === PHASE_PLAY) {
      for (let index = 0; index < state.rings.length; index += 1) {
        const ring = state.rings[index];
        const wanted = Math.max(
          -MAX_TURN_DEG_PER_SEC,
          Math.min(MAX_TURN_DEG_PER_SEC, turns[index] ?? 0),
        ) * DEG;
        // Ease toward the wanted speed: nothing ever starts or stops abruptly.
        const ease = Math.min(1, TURN_EASE_PER_SEC * dt);
        ring.velocity += (wanted - ring.velocity) * ease;
        // The idle drift keeps turning underneath the player's own turning.
        ring.rotation += (ring.velocity + ring.driftDirection * IDLE_DRIFT_DEG_PER_SEC * DEG) * dt;
      }

      // A moth settles the moment it drifts into its nest.
      for (const ring of state.rings) {
        for (const moth of ring.moths) {
          if (moth.settled) continue;
          if (Math.abs(angleDistance(mothAngle(ring, moth), moth.home)) <= SETTLE_TOLERANCE_DEG * DEG) {
            moth.settled = true;
            moth.glow = 1;
            state.settled += 1;
            events |= EVENT_SETTLE;
          }
        }
      }

      // The scene dims smoothly toward its target as moths come home.
      const targetDim = MAX_DIM * (state.settled / state.totalMoths);
      state.dim += (targetDim - state.dim) * Math.min(1, 1.2 * dt);

      if (state.settled >= state.totalMoths) {
        state.phase = PHASE_BREATH;
        state.breathIndex = 0;
        state.breathPhase = 'in';
        state.breathTime = 0;
        state.breathCycle = 0;
        events |= EVENT_BREATH;
      }
      return events;
    }

    if (state.phase === PHASE_BREATH) {
      state.breathTime += dt;
      const inhale = BREATH.inhaleSeconds;
      const hold = BREATH.holdSeconds;
      const exhale = BREATH.exhaleSeconds;
      const cycle = inhale + hold + exhale;
      state.breathCycle = state.breathTime;
      if (state.breathTime < inhale) state.breathPhase = 'in';
      else if (state.breathTime < inhale + hold) state.breathPhase = 'hold';
      else state.breathPhase = 'out';
      if (state.breathTime >= cycle) {
        state.breathTime = 0;
        state.breathIndex += 1;
        if (state.breathIndex >= BREATH.count) {
          state.phase = PHASE_NIGHT;
          events |= EVENT_NIGHT;
        }
      }
      // The last light fades out across the breathing cue.
      state.dim += (0.86 - state.dim) * Math.min(1, 0.5 * dt);
      return events;
    }

    // PHASE_NIGHT: the session is over; the stars keep twinkling and nothing moves.
    return events;
  }

  return { state, reset, step, mothAngle };
}
