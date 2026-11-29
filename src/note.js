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

// How light a 3-digit hex color looks, from 0 (black) to 1 (white).
export const lum = h => {
  const n = parseInt(h, 16)
  return ((n >> 8) * 3 + (n >> 4 & 15) * 6 + (n & 15)) / 150
}

// The music box score. Like a music box cylinder, where only the pins sound, the most
// used color is the background and stays silent.
// The drawing is read like text, in bands of five rows: one staff (five lines, five
// notes, since rows wrap every five). Bands count from the bottom, like the notes, so a
// short band, if any, is the top one. Bands go top to bottom, each left to right, and a
// band with no notes is skipped.
// A shape is one note, not a burst: a note sounds where its color starts in its row and
// carries how many cells that color runs, so the box can let it ring that long. Darker
// colors sound louder (1 for black down to 0.4 for white), as they weigh more to the eye.
// Returns the steps as [column, band, notes bottom to top], a note as
// [midi, wave, run, loudness].
export const score = g => {
  const count = Array(16).fill(0)
  g.cells.map(c => count[c]++)
  const bg = count.indexOf(Math.max(...count)) // a tie keeps the lower color
  const at = (up, col) => g.cells[(g.h - 1 - up) * g.w + col]
  const steps = []
  for (let band = (g.h - 1) / 5 | 0; band >= 0; band--) {
    const row = []
    for (let col = 0; col < g.w; col++) {
      const notes = []
      for (let up = band * 5; up < Math.min(band * 5 + 5, g.h); up++) {
        const c = at(up, col)
        if (c != bg && (!col || at(up, col - 1) != c)) {
          let run = 1
          while (col + run < g.w && at(up, col + run) == c) run++
          notes.push([...note(c, up, col), run, 1 - .6 * lum(g.pal[c])])
        }
      }
      row.push([col, band, notes])
    }
    if (row.some(s => s[2][0])) steps.push(...row)
  }
  return steps
}

// Wrong paint: a semitone above the right note. Every pentatonic note plus one
// semitone falls out of the scale (C#, D#, F, G#, A#), so it always sounds wrong.
export const wrong = (color, up, col) => {
  const [m, w] = note(color, up, col)
  return [m + 1, w]
}
