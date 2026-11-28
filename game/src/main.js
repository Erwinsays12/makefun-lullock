// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The session moves between four screens: title, play, breathing cue and goodnight.
//
// ?seed=N fixes the stars and fireflies. ?shot=start|mid|late|breath (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { EVENT_BREATH, EVENT_NIGHT, EVENT_SETTLE, createWorld } from './world.js';
import { ACTION_RESTART, ACTION_START, createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, 0);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let accumulator = 0;
  let last = performance.now();
  let lastBreathPhase = null;

  // Screen readers (and anyone watching the page's text) hear the screen changes and each settle.
  function announce(message) {
    status.textContent = message;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;

    const actions = input.takeActions();
    if (actions & ACTION_START) {
      audio.ensure();
      audio.setCalm(world.state.dim);
    }
    if (actions & ACTION_RESTART) {
      world.reset();
      announce('Lullock. Drag a ring to turn it, or press space to begin.');
      accumulator = 0;
    }

    let steps = 0;
    while (accumulator >= STEP && steps < 20) {
      const events = world.step(STEP, input.takeTurns(), Boolean(actions & ACTION_START));
      if (events & EVENT_SETTLE) {
        audio.chime(world.state.settled - 1);
        announce(`A glowmoth came home. ${world.state.settled} of ${world.state.totalMoths} home.`);
      }
      if (events & EVENT_BREATH) {
        announce('All nine moths are home. Breathe in… breathe out…');
      }
      if (events & EVENT_NIGHT) {
        announce('Goodnight. The moths are home. Press R to dream again.');
      }
      accumulator -= STEP;
      steps += 1;
    }
    if (steps >= 20) accumulator = 0;

    // The breathing swell follows the cue's own phases.
    if (world.state.phase === 'breath' && world.state.breathPhase !== lastBreathPhase) {
      lastBreathPhase = world.state.breathPhase;
      if (world.state.breathPhase === 'in' || world.state.breathPhase === 'out') {
        audio.breathSwell(world.state.breathPhase);
      }
    }
    audio.setCalm(world.state.dim);

    renderer.draw(world.state, world.state.phase, input.selectedRing());
  }

  // Leaving the tab does nothing dangerous here: there is no timer to lose.
  announce('Lullock. Drag a ring to turn it, or press space to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
