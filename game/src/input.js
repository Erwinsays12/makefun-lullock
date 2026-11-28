// Keyboard and mouse for Lullock. Drag a ring's band and it turns under your hand;
// arrow keys turn the ring you have selected, up and down (or Tab) move between
// rings. Nothing is fast: every turn the player asks for is capped and eased in
// the world, so a flick of the wrist still turns the ring gently.

import { FIELD, MAX_TURN_DEG_PER_SEC, RINGS } from './config.js';

export const ACTION_START = 1;
export const ACTION_RESTART = 2;

const DEG = Math.PI / 180;

export function createInput(canvas) {
  let selectedRing = 0;
  let draggingRing = -1;
  let lastPointerAngle = 0;
  let dragVelocity = 0;
  let keyDirection = 0;
  let actions = 0;

  /** Pointer position in the playfield's logical coordinates. */
  function logicalPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  function pointerAngle(point) {
    return Math.atan2(point.y - FIELD.centreY, point.x - FIELD.centreX);
  }

  function ringAt(point) {
    const dx = point.x - FIELD.centreX;
    const dy = point.y - FIELD.centreY;
    const radius = Math.hypot(dx, dy);
    let best = -1;
    let bestDistance = 34;
    for (let index = 0; index < RINGS.length; index += 1) {
      const distance = Math.abs(radius - RINGS[index].radius);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    }
    return best;
  }

  function angleDelta(from, to) {
    let d = to - from;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  canvas.addEventListener('pointerdown', (event) => {
    const point = logicalPoint(event);
    const ring = ringAt(point);
    if (ring >= 0) {
      draggingRing = ring;
      selectedRing = ring;
      lastPointerAngle = pointerAngle(point);
      dragVelocity = 0;
      canvas.setPointerCapture(event.pointerId);
    }
    actions |= ACTION_START;
  });

  canvas.addEventListener('pointermove', (event) => {
    if (draggingRing < 0) return;
    const angle = pointerAngle(logicalPoint(event));
    const delta = angleDelta(lastPointerAngle, angle);
    lastPointerAngle = angle;
    // The drag's speed, in degrees per second, from this one movement.
    dragVelocity = (delta / DEG) * 60;
  });

  function endDrag() {
    draggingRing = -1;
    dragVelocity = 0;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      actions |= ACTION_START;
      event.preventDefault();
    } else if (event.key === 'ArrowLeft') {
      keyDirection = -1;
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      keyDirection = 1;
      event.preventDefault();
    } else if (event.key === 'ArrowUp' || event.key === 'Tab') {
      selectedRing = (selectedRing + 1) % RINGS.length;
      event.preventDefault();
    } else if (event.key === 'ArrowDown') {
      selectedRing = (selectedRing + RINGS.length - 1) % RINGS.length;
      event.preventDefault();
    } else if (event.key === 'r' || event.key === 'R') {
      actions |= ACTION_RESTART;
    }
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft' && keyDirection === -1) keyDirection = 0;
    if (event.key === 'ArrowRight' && keyDirection === 1) keyDirection = 0;
  });

  /** The turning speed to ask of each ring this frame, in degrees per second. */
  function takeTurns() {
    const turns = [0, 0, 0];
    if (draggingRing >= 0) {
      turns[draggingRing] = Math.max(
        -MAX_TURN_DEG_PER_SEC,
        Math.min(MAX_TURN_DEG_PER_SEC, dragVelocity),
      );
      // The drag's speed decays between movements, so the ring coasts to a stop.
      dragVelocity *= 0.82;
    } else if (keyDirection !== 0) {
      turns[selectedRing] = keyDirection * MAX_TURN_DEG_PER_SEC;
    }
    return turns;
  }

  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  return { takeTurns, takeActions, selectedRing: () => selectedRing, draggingRing: () => draggingRing };
}
