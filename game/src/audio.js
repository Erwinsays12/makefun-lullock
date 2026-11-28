// All sound is synthesized in the browser with WebAudio: a soft two-note pad that
// hums underneath the session, a gentle bell when a moth settles home, and a slow
// swell that follows the breathing cue. Nothing is loaded from a file, and the
// pad starts only after the player's first gesture, as browsers require.

import { MIN_VOLUME } from './config.js';

/** The pentatonic notes the settle bells climb, one per moth that comes home. */
const BELL_NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export function createAudio() {
  let context = null;
  let padGain = null;
  let padOscillators = [];
  let started = false;

  /** Build the audio graph on the player's first gesture; safe to call twice. */
  function ensure() {
    if (started) {
      if (context && context.state === 'suspended') context.resume();
      return true;
    }
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return false;
    context = new AudioContext();

    // Two detuned triangle waves a fifth apart, through a lowpass, so the pad
    // feels warm and round rather than bright.
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    filter.Q.value = 0.4;
    padGain = context.createGain();
    padGain.gain.value = 0.0;
    filter.connect(padGain);
    padGain.connect(context.destination);
    const notes = [196.0, 294.0, 392.0];
    padOscillators = notes.map((frequency, index) => {
      const oscillator = context.createOscillator();
      oscillator.type = index === 0 ? 'sine' : 'triangle';
      oscillator.frequency.value = frequency;
      oscillator.detune.value = index === 1 ? 4 : -3;
      const voiceGain = context.createGain();
      voiceGain.gain.value = index === 0 ? 0.5 : 0.22;
      oscillator.connect(voiceGain);
      voiceGain.connect(filter);
      oscillator.start();
      return oscillator;
    });
    // Fade the pad in slowly, over four seconds, so it never startles.
    padGain.gain.linearRampToValueAtTime(0.05, context.currentTime + 4);
    started = true;
    return true;
  }

  /** How quiet the pad has grown: 0 is the start of the evening, 1 is nearly asleep. */
  function setCalm(calm) {
    if (!started || !padGain) return;
    const volume = 0.05 * (1 - calm * (1 - MIN_VOLUME));
    padGain.gain.setTargetAtTime(volume, context.currentTime, 1.5);
  }

  /** One soft bell, a little higher for each moth that settles. */
  function chime(settledCount) {
    if (!started) return;
    const note = BELL_NOTES[Math.min(settledCount, BELL_NOTES.length - 1)];
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = note;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 2.7);
    // A quiet octave shimmer underneath, so the bell feels like a lullaby note.
    const shimmer = context.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.value = note * 2;
    const shimmerGain = context.createGain();
    shimmerGain.gain.setValueAtTime(0.0, now);
    shimmerGain.gain.linearRampToValueAtTime(0.02, now + 0.05);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(context.destination);
    shimmer.start(now);
    shimmer.stop(now + 1.5);
  }

  /** A slow swell that rises with the inhale and falls with the exhale. */
  function breathSwell(phase) {
    if (!started) return;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = 261.63;
    const gain = context.createGain();
    const peak = phase === 'in' ? 0.045 : 0.02;
    gain.gain.setValueAtTime(0.0, now);
    gain.gain.linearRampToValueAtTime(peak, now + 1.6);
    gain.gain.linearRampToValueAtTime(0.0, now + 3.4);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 3.5);
  }

  return { ensure, setCalm, chime, breathSwell };
}
