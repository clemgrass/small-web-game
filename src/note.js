// The note of each cell: the same note when it is painted and in the music box (#6).
// The idea is in CONCEPTO.md, "El sonido".

// C major pentatonic, in semitones above C: no two of its notes clash.
export const PENTA = [0, 2, 4, 7, 9]

// Chord roots in pentatonic steps, a chain of fifths: C G D A E. The pentatonic scale
// is exactly five stacked fifths (3:2), so every chord change is the most consonant
// move after the octave. Each chord lasts two columns: the progression repeats every 10.
const ROOTS = [0, 3, 1, 4, 2]

// Returns [midi, wave] for one cell.
//   color 0–15: the wave (sine, square, triangle, sawtooth) and one of two octaves
//   up 0–63:    the row counted from the bottom
//   col 0–63:   the column, which picks the chord
// Notes run from 48 (C3) to 88 (E6): phone speakers barely play below C3.
export const note = (color, up, col) => {
  // Each row climbs two steps of the scale, so a column stacks into an open chord
  // instead of a cluster. Five rows span two octaves; the sixth starts over.
  const step = ROOTS[(col >> 1) % 5] + 2 * (up % 5)
  const octave = (color >> 2) % 2 + (step / 5 | 0)
  return [48 + 12 * octave + PENTA[step % 5], color % 4]
}

// Wrong paint: a semitone above the right note. Every pentatonic note plus one
// semitone falls out of the scale (C#, D#, F, G#, A#), so it always sounds wrong.
export const wrong = (color, up, col) => {
  const [m, w] = note(color, up, col)
  return [m + 1, w]
}
