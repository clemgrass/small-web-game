// The note of each cell: the same note when it is painted and in the music box (#6).
// The idea is in CONCEPTO.md, "El sonido".

// C major pentatonic, in semitones above C: no two of its notes clash.
export const PENTA = [0, 2, 4, 7, 9]

// Chord roots in pentatonic steps, a chain of fifths: C G D A E. The pentatonic scale
// is exactly five stacked fifths (3:2), so every chord change is the most consonant
// move after the octave. Each chord lasts two columns: the progression repeats every 10.
const ROOTS = [0, 3, 1, 4, 2]

// Returns [midi, wave] for one cell.
//   color 0–15: the wave (sine, square, triangle, sawtooth)
//   up 0–63:    the row counted from the bottom
//   col 0–63:   the column, which picks the chord
// Notes run from 60 (C4) to 88 (E6). Below C4 a phone speaker sounds like a buzzing
// bass, and an octave per color would push square waves up to a shrill E7.
export const note = (color, up, col) => {
  // Each row climbs two steps of the scale, so a column stacks into an open chord
  // instead of a cluster. Five rows span two octaves; the sixth starts over.
  const step = ROOTS[(col >> 1) % 5] + 2 * (up % 5)
  return [60 + 12 * (step / 5 | 0) + PENTA[step % 5], color % 4]
}

// The notes of one column in the music box, bottom to top. Cells that land on the
// same pitch sound once, with the wave of the lowest one. Rows wrap every five, so a
// column never has more than five voices.
export const chord = (g, col) => {
  const seen = {}
  const out = []
  for (let up = 0; up < g.h; up++) {
    const n = note(g.cells[(g.h - 1 - up) * g.w + col], up, col)
    if (!seen[n[0]]) seen[n[0]] = out.push(n) // push returns the new length, never 0
  }
  return out
}

// Wrong paint: a semitone above the right note. Every pentatonic note plus one
// semitone falls out of the scale (C#, D#, F, G#, A#), so it always sounds wrong.
export const wrong = (color, up, col) => {
  const [m, w] = note(color, up, col)
  return [m + 1, w]
}
