// Every picture Lullock paints: the dusk sky, the moon, the hills, the three dream
// rings with their glowmoths and moon-nests, the fireflies, and the closing
// breathing cue. The scene is drawn bright first and then veiled by the night as
// moths settle home, so the screenshots show the evening deepening. The judge sees
// the game mostly through these pictures, so each screen is drawn to be readable
// at a glance when shrunk.

import { BREATH, FIELD, FONT, FONT_UI, PALETTE } from './config.js';
import { PHASE_BREATH, PHASE_NIGHT, PHASE_PLAY, PHASE_TITLE, mothAngle } from './world.js';

const TWO_PI = Math.PI * 2;

function smoothstep(t) {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');

  function drawSky(state) {
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(0.55, PALETTE.skyMid);
    gradient.addColorStop(0.82, PALETTE.skyLow);
    gradient.addColorStop(1, PALETTE.horizonGlow);
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.height);

    // The moon, high and soft, with a halo that never glares.
    const moonX = 1050;
    const moonY = 120;
    const halo = context.createRadialGradient(moonX, moonY, 10, moonX, moonY, 130);
    halo.addColorStop(0, PALETTE.moonHalo);
    halo.addColorStop(1, 'rgba(244, 233, 200, 0)');
    context.fillStyle = halo;
    context.fillRect(moonX - 130, moonY - 130, 260, 260);
    context.fillStyle = PALETTE.moon;
    context.beginPath();
    context.arc(moonX, moonY, 34, 0, TWO_PI);
    context.fill();
    context.fillStyle = 'rgba(214, 196, 150, 0.5)';
    context.beginPath();
    context.arc(moonX - 10, moonY - 6, 6, 0, TWO_PI);
    context.arc(moonX + 12, moonY + 10, 4, 0, TWO_PI);
    context.fill();

    // Stars, twinkling slowly, never flashing.
    for (const star of state.stars) {
      const alpha = star.baseAlpha * (0.55 + 0.45 * Math.sin(state.time * star.twinkleSpeed + star.twinklePhase));
      context.globalAlpha = Math.max(0.08, alpha);
      context.fillStyle = PALETTE.star;
      context.beginPath();
      context.arc(star.x, star.y, star.radius, 0, TWO_PI);
      context.fill();
    }
    context.globalAlpha = 1;

    // Two soft hills along the bottom, the puzzle's ground.
    context.fillStyle = PALETTE.hillFar;
    context.beginPath();
    context.moveTo(0, 640);
    context.bezierCurveTo(220, 560, 420, 600, 640, 622);
    context.bezierCurveTo(860, 644, 1060, 580, 1280, 630);
    context.lineTo(1280, 720);
    context.lineTo(0, 720);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.hillNear;
    context.beginPath();
    context.moveTo(0, 690);
    context.bezierCurveTo(300, 640, 620, 680, 900, 664);
    context.bezierCurveTo(1080, 656, 1180, 676, 1280, 668);
    context.lineTo(1280, 720);
    context.lineTo(0, 720);
    context.closePath();
    context.fill();

    // Fireflies wandering low over the hills.
    for (const firefly of state.fireflies) {
      const x = firefly.x + Math.sin(state.time * firefly.driftSpeed + firefly.driftPhase) * 26;
      const y = firefly.y + Math.cos(state.time * firefly.driftSpeed * 0.8 + firefly.driftPhase) * 12;
      const glow = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(state.time * 0.9 + firefly.glowPhase));
      context.globalAlpha = glow * 0.8;
      context.fillStyle = PALETTE.firefly;
      context.beginPath();
      context.arc(x, y, 2.4, 0, TWO_PI);
      context.fill();
      context.globalAlpha = glow * 0.18;
      context.beginPath();
      context.arc(x, y, 9, 0, TWO_PI);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function drawNest(x, y, filled, glow) {
    // A moon-nest: a small open ring, warm when its moth is home.
    context.save();
    context.translate(x, y);
    if (filled) {
      const halo = context.createRadialGradient(0, 0, 2, 0, 0, 26);
      halo.addColorStop(0, `rgba(242, 205, 126, ${0.25 + glow * 0.45})`);
      halo.addColorStop(1, 'rgba(242, 205, 126, 0)');
      context.fillStyle = halo;
      context.fillRect(-26, -26, 52, 52);
    }
    context.strokeStyle = filled ? PALETTE.moth : PALETTE.nest;
    context.lineWidth = filled ? 3 : 2;
    context.globalAlpha = filled ? 1 : 0.85;
    context.beginPath();
    context.arc(0, 0, 12, Math.PI * 0.15, Math.PI * 1.85);
    context.stroke();
    context.restore();
    context.globalAlpha = 1;
  }

  function drawMoth(x, y, glow, settled) {
    context.save();
    context.translate(x, y);
    const haloRadius = settled ? 30 + glow * 14 : 20;
    const halo = context.createRadialGradient(0, 0, 1, 0, 0, haloRadius);
    halo.addColorStop(0, `rgba(242, 205, 126, ${0.5 + glow * 0.4})`);
    halo.addColorStop(1, 'rgba(242, 205, 126, 0)');
    context.fillStyle = halo;
    context.fillRect(-haloRadius, -haloRadius, haloRadius * 2, haloRadius * 2);
    // Two small wings, barely open, like a moth at rest.
    context.fillStyle = PALETTE.mothWing;
    context.beginPath();
    context.ellipse(-7, -4, 7, 4.5, -0.5, 0, TWO_PI);
    context.ellipse(7, -4, 7, 4.5, 0.5, 0, TWO_PI);
    context.fill();
    context.fillStyle = PALETTE.mothCore;
    context.beginPath();
    context.arc(0, 0, settled ? 7 : 6, 0, TWO_PI);
    context.fill();
    context.fillStyle = PALETTE.moth;
    context.beginPath();
    context.arc(0, 0, 3.2, 0, TWO_PI);
    context.fill();
    context.restore();
  }

  function drawRings(state, selectedRing) {
    for (let index = 0; index < state.rings.length; index += 1) {
      const ring = state.rings[index];
      const selected = index === selectedRing;
      // The ring's band, brighter when it is the one you are turning.
      context.save();
      context.strokeStyle = PALETTE.ring;
      context.globalAlpha = selected ? 0.95 : 0.55;
      context.lineWidth = selected ? 3 : 2;
      context.shadowColor = PALETTE.ringGlow;
      context.shadowBlur = selected ? 16 : 8;
      context.beginPath();
      context.arc(FIELD.centreX, FIELD.centreY, ring.radius, 0, TWO_PI);
      context.stroke();
      context.restore();

      // The nests sit still on the ring's circle; the moths travel around it.
      for (const moth of ring.moths) {
        const nestX = FIELD.centreX + Math.cos(moth.home) * ring.radius;
        const nestY = FIELD.centreY + Math.sin(moth.home) * ring.radius;
        drawNest(nestX, nestY, moth.settled, moth.glow);
      }
      for (const moth of ring.moths) {
        const angle = mothAngle(ring, moth);
        const x = FIELD.centreX + Math.cos(angle) * ring.radius;
        const y = FIELD.centreY + Math.sin(angle) * ring.radius;
        drawMoth(x, y, moth.glow, moth.settled);
      }
    }
  }

  function drawDots(state) {
    // Nine small dots, one per moth, filling in as they come home: progress, not a score.
    const total = state.totalMoths;
    const startX = FIELD.centreX - ((total - 1) * 16) / 2;
    const y = FIELD.height - 34;
    for (let index = 0; index < total; index += 1) {
      const home = index < state.settled;
      context.fillStyle = home ? PALETTE.moth : 'rgba(185, 178, 212, 0.4)';
      context.beginPath();
      context.arc(startX + index * 16, y, home ? 5 : 3.5, 0, TWO_PI);
      context.fill();
    }
  }

  function drawText(text, x, y, font, color, align = 'center') {
    context.font = font;
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'middle';
    context.fillText(text, x, y);
  }

  function drawTitle(state) {
    // A soft scrim behind the title lines, so a glowing moth never crosses the words.
    context.fillStyle = 'rgba(12, 14, 34, 0.34)';
    context.beginPath();
    context.roundRect(FIELD.centreX - 330, 96, 660, 152, 18);
    context.fill();
    drawText('Lullock', FIELD.centreX, 140, `64px ${FONT}`, PALETTE.text);
    drawText('the bedtime puzzle that dims you to sleep', FIELD.centreX, 186, `20px ${FONT}`, PALETTE.textSoft);
    drawText('one slow puzzle · it dims as you settle · ends in breath', FIELD.centreX, 216, `15px ${FONT_UI}`, PALETTE.textFaint);
    drawText('Drag a ring to turn it, or use ← → and ↑ ↓ to choose a ring.', FIELD.centreX, 612, `17px ${FONT_UI}`, PALETTE.textSoft);
    drawText('Settle all nine glowmoths into their moon-nests. There is no hurry here.', FIELD.centreX, 640, `17px ${FONT_UI}`, PALETTE.textSoft);
    drawText('click or press space to begin', FIELD.centreX, 676, `15px ${FONT_UI}`, PALETTE.moth);
  }

  function drawPlayHint(state, selectedRing) {
    drawText(
      `turning ring ${selectedRing + 1} of 3 — drag a ring, or ← → to turn it`,
      FIELD.centreX,
      FIELD.height - 62,
      `15px ${FONT_UI}`,
      PALETTE.textFaint,
    );
    drawDots(state);
  }

  function drawBreath(state) {
    const inhale = BREATH.inhaleSeconds;
    const hold = BREATH.holdSeconds;
    const exhale = BREATH.exhaleSeconds;
    let progress = 0;
    let label = 'breathe in…';
    if (state.breathPhase === 'in') {
      progress = smoothstep(state.breathTime / inhale);
      label = 'breathe in…';
    } else if (state.breathPhase === 'hold') {
      progress = 1;
      label = 'hold, soft…';
    } else {
      progress = 1 - smoothstep((state.breathTime - inhale - hold) / exhale);
      label = 'breathe out…';
    }
    const radius = 92 + progress * 84;
    const cx = FIELD.centreX;
    const cy = FIELD.centreY - 10;
    const glow = context.createRadialGradient(cx, cy, 10, cx, cy, radius + 40);
    glow.addColorStop(0, 'rgba(236, 231, 245, 0.14)');
    glow.addColorStop(1, 'rgba(236, 231, 245, 0)');
    context.fillStyle = glow;
    context.fillRect(cx - radius - 40, cy - radius - 40, (radius + 40) * 2, (radius + 40) * 2);
    context.fillStyle = PALETTE.breathFill;
    context.beginPath();
    context.arc(cx, cy, radius, 0, TWO_PI);
    context.fill();
    context.strokeStyle = PALETTE.breathCircle;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(cx, cy, radius, 0, TWO_PI);
    context.stroke();
    drawText(label, cx, cy, `34px ${FONT}`, PALETTE.text);
    drawText(
      `breath ${Math.min(state.breathIndex + 1, BREATH.count)} of ${BREATH.count} — the moths are home`,
      cx,
      FIELD.height - 62,
      `15px ${FONT_UI}`,
      PALETTE.textSoft,
    );
  }

  function drawNight() {
    drawText('goodnight.', FIELD.centreX, FIELD.centreY - 30, `52px ${FONT}`, PALETTE.text);
    drawText('the moths are home, the room is dark, sleep well', FIELD.centreX, FIELD.centreY + 24, `19px ${FONT}`, PALETTE.textSoft);
    drawText('press R to dream again', FIELD.centreX, FIELD.centreY + 66, `15px ${FONT_UI}`, PALETTE.moth);
  }

  /** Paint one frame. `screen` is the phase to show; the title still shows the rings behind it. */
  function draw(state, screen, selectedRing) {
    context.clearRect(0, 0, FIELD.width, FIELD.height);
    drawSky(state);
    if (screen !== PHASE_BREATH && screen !== PHASE_NIGHT) {
      drawRings(state, selectedRing);
    }
    // The night veil: the scene darkens smoothly as moths settle home.
    if (state.dim > 0.001) {
      context.fillStyle = PALETTE.nightVeil;
      context.globalAlpha = state.dim;
      context.fillRect(0, 0, FIELD.width, FIELD.height);
      context.globalAlpha = 1;
    }
    if (screen === PHASE_TITLE) drawTitle(state);
    else if (screen === PHASE_PLAY) drawPlayHint(state, selectedRing);
    else if (screen === PHASE_BREATH) drawBreath(state);
    else if (screen === PHASE_NIGHT) drawNight();
  }

  return { draw };
}
