// The screenshot scenes behind ?shot=start|mid|late|breath. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a simple
// autopilot that turns each ring toward its nearest unsettled moth's nest, so the
// frame is what a real session looks like and the same seed always gives the same
// frame. The four shots show the evening as it goes: bright at the start, dimmed
// halfway, nearly dark near the end, and the closing breathing cue.

import { STEP } from './config.js';
import {
  EVENT_SETTLE,
  PHASE_BREATH,
  PHASE_NIGHT,
  PHASE_PLAY,
  PHASE_TITLE,
  mothAngle,
} from './world.js';

const MAX_TURN = 42;
const SAMPLE = STEP;

/** The turning speed, in degrees per second, that brings a ring's nearest unsettled moth home. */
function autopilotTurn(world, ringIndex) {
  const ring = world.state.rings[ringIndex];
  let bestDistance = null;
  for (const moth of ring.moths) {
    if (moth.settled) continue;
    let distance = moth.home - mothAngle(ring, moth);
    while (distance > Math.PI) distance -= Math.PI * 2;
    while (distance < -Math.PI) distance += Math.PI * 2;
    if (bestDistance === null || Math.abs(distance) < Math.abs(bestDistance)) bestDistance = distance;
  }
  if (bestDistance === null) return 0;
  const degrees = (bestDistance * 180) / Math.PI;
  return Math.max(-MAX_TURN, Math.min(MAX_TURN, degrees * 2));
}

/** Step the world until `target` moths have settled, or the step budget runs out. */
function settleUntil(world, target, maxSeconds) {
  const turns = [0, 0, 0];
  const steps = Math.floor(maxSeconds / STEP);
  for (let index = 0; index < steps; index += 1) {
    if (world.state.settled >= target) return;
    for (let ring = 0; ring < 3; ring += 1) turns[ring] = autopilotTurn(world, ring);
    world.step(STEP, turns, false);
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Any name other than mid, late or breath is the bright opening scene.
 */
export function stageShot(name, world) {
  world.reset();
  // Step once with start so the world leaves its title behind the scenes.
  world.step(STEP, [0, 0, 0], true);

  if (name === 'mid') {
    settleUntil(world, 4, 240);
    // Let the dim catch up with the settled moths before the picture is taken.
    for (let index = 0; index < 120; index += 1) world.step(STEP, [0, 0, 0], false);
    return { screen: PHASE_PLAY };
  }
  if (name === 'late') {
    settleUntil(world, 8, 300);
    for (let index = 0; index < 120; index += 1) world.step(STEP, [0, 0, 0], false);
    return { screen: PHASE_PLAY };
  }
  if (name === 'breath') {
    settleUntil(world, 9, 300);
    // Walk into the second breath and hold it halfway through the inhale.
    let guard = 0;
    while (world.state.phase !== PHASE_BREATH && guard < 600) {
      world.step(STEP, [0, 0, 0], false);
      guard += 1;
    }
    guard = 0;
    while (world.state.breathIndex < 1 && guard < 1200) {
      world.step(STEP, [0, 0, 0], false);
      guard += 1;
    }
    guard = 0;
    while (world.state.breathTime < 1.7 && guard < 600) {
      world.step(STEP, [0, 0, 0], false);
      guard += 1;
    }
    return { screen: PHASE_BREATH };
  }
  // start: a few quiet seconds of drift behind the title, bright and open.
  for (let index = 0; index < 5 / STEP; index += 1) world.step(STEP, [0, 0, 0], false);
  world.state.phase = PHASE_TITLE;
  return { screen: PHASE_TITLE };
}
