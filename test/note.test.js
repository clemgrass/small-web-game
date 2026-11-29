import { test } from 'node:test'
import assert from 'node:assert/strict'
import { note, wrong, chord, PENTA } from '../src/note.js'

// Every cell of the largest drawing: 16 colors × 64 rows × 64 columns.
const every = f => {
  for (let color = 0; color < 16; color++)
    for (let up = 0; up < 64; up++)
      for (let col = 0; col < 64; col++) f(color, up, col)
}

test('every note is a whole MIDI number between C4 (60) and C7 (96), clear on a phone', () => {
  every((color, up, col) => {
    const [m] = note(color, up, col)
    assert.ok(Number.isInteger(m) && m >= 60 && m <= 96, `${color},${up},${col} → ${m}`)
  })
})

test('every note is in the pentatonic scale, so no combination clashes', () => {
  every((color, up, col) => {
    const [m] = note(color, up, col)
    assert.ok(PENTA.includes(m % 12), `${color},${up},${col} → ${m}`)
  })
})

test('the wave is one of the four Web Audio types, and colors 0–3 use all four', () => {
  every((color, up, col) => assert.ok([0, 1, 2, 3].includes(note(color, up, col)[1])))
  const waves = new Set([0, 1, 2, 3].map(color => note(color, 0, 0)[1]))
  assert.equal(waves.size, 4)
})

test('higher rows sound higher, at least for the first three rows of a column', () => {
  for (let color = 0; color < 16; color++)
    for (let col = 0; col < 64; col++) {
      const [a, b, c] = [0, 1, 2].map(up => note(color, up, col)[0])
      assert.ok(a < b && b < c, `color ${color}, column ${col}: ${a} ${b} ${c}`)
    }
})

test('the columns follow a progression that repeats within 16 columns', () => {
  const period = [...Array(16).keys()].slice(1).find(p => {
    let same = true
    every((color, up, col) => {
      if (col + p < 64 && note(color, up, col)[0] != note(color, up, col + p)[0]) same = false
    })
    return same
  })
  assert.ok(period, 'no period from 1 to 15 columns')
  const changes = [...Array(period).keys()].some(col => note(0, 0, col)[0] != note(0, 0, 0)[0])
  assert.ok(changes, 'every column has the same harmony')
})

test('a wrong paint sounds out of the scale, a semitone above the right note', () => {
  every((color, up, col) => {
    const [m, w] = wrong(color, up, col)
    assert.equal(m, note(color, up, col)[0] + 1)
    assert.equal(w, note(color, up, col)[1])
    assert.ok(!PENTA.includes(m % 12))
  })
})

// A tall drawing: 3 columns × 64 rows, every color used, read like the game does
// (cells row by row from the top, so the bottom row is the last one).
const tall = () => ({ w: 3, h: 64, cells: Array.from({ length: 192 }, (_, i) => i * 7 % 16) })
const column = (g, col) =>
  Array.from({ length: g.h }, (_, up) => note(g.cells[(g.h - 1 - up) * g.w + col], up, col))

test('chord: a column sounds each of its pitches once, five at most', () => {
  const g = tall()
  for (let col = 0; col < g.w; col++) {
    const pitches = chord(g, col).map(n => n[0])
    assert.ok(pitches.length <= 5, `column ${col}: ${pitches.length} voices`)
    assert.equal(new Set(pitches).size, pitches.length, `column ${col} repeats a pitch`)
    assert.deepEqual([...new Set(column(g, col).map(n => n[0]))].sort(), [...pitches].sort())
  }
})

test('chord: goes bottom to top, and a shared pitch keeps the lowest cell\'s wave', () => {
  const g = tall()
  for (let col = 0; col < g.w; col++) {
    const all = column(g, col)
    for (const [m, w] of chord(g, col)) assert.deepEqual([m, w], all.find(n => n[0] == m))
    assert.deepEqual(chord(g, col)[0], all[0])
  }
})

test('chord: a one-row drawing plays one note per column', () => {
  const g = { w: 2, h: 1, cells: [3, 5] }
  assert.deepEqual(chord(g, 0), [note(3, 0, 0)])
  assert.deepEqual(chord(g, 1), [note(5, 0, 1)])
})
