// The synth: every sound is made with Web Audio, no sound files.
import { PENTA } from './note.js'

const WAVES = ['sine', 'square', 'triangle', 'sawtooth']

// Just intonation for the pentatonic notes: C D E G A as the pure ratios 1, 9/8, 5/4,
// 3/2, 5/3. The game never changes key, so its chords can be pure and never beat, as
// equal temperament's do. Notes out of the scale (wrong paints) keep equal temperament.
const JUST = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3]
const hz = m => {
  const i = PENTA.indexOf(m % 12)
  // 8.1758 Hz is MIDI 0, a C.
  return i < 0 ? 440 * Math.pow(2, (m - 69) / 12) : 8.1758 * Math.pow(2, m / 12 | 0) * JUST[i]
}

let A // the audio context, made on the first tap: browsers only start audio after a gesture

// Plays MIDI note m with wave w, t seconds from now, as a pluck that rings for len
// seconds, at volume vol.
export const play = (m, w, t = 0, vol = 1, len = .6) => {
  A = A || new (window.AudioContext || webkitAudioContext)() // webkit: iOS 13
  const o = A.createOscillator()
  const v = A.createGain()
  const at = A.currentTime + t
  o.type = WAVES[w]
  o.frequency.value = hz(m)
  // Square and sawtooth sound louder than sine and triangle, so they get less gain.
  v.gain.setValueAtTime((w & 1 ? .1 : .3) * vol, at)
  v.gain.exponentialRampToValueAtTime(.001, at + len)
  o.connect(v)
  v.connect(A.destination)
  o.start(at)
  o.stop(at + len)
  return o
}

// The error, made to sound bad: the wrong note m and the right one a semitone below,
// together (a minor second, the harshest clash), both sawtooth, both sinking a semitone.
export const buzz = m => [m, m - 1].map(k =>
  play(k, 3).frequency.exponentialRampToValueAtTime(hz(k) * .94, A.currentTime + .4))
