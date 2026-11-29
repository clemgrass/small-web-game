import { test } from 'node:test'
import assert from 'node:assert/strict'
import { note, wrong, score, lum, PENTA } from '../src/note.js'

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

// Drawings are written like the link: cells row by row from the top. In these,
// 0 is the most used color, so it is the background.
const PAL = ['fff', '000', '888', 'f00']
const drawing = (rows, pal = PAL) => ({ w: rows[0].length, h: rows.length, pal, cells: [].concat(...rows) })
// What the score holds for one note: its note, how many cells its color runs, how loud.
const sound = (c, up, col, len, pal = PAL) => [...note(c, up, col), len, 1 - .6 * lum(pal[c])]

test('score: the most used color is silent, every other color sounds', () => {
  const g = drawing([[0, 0, 0], [0, 2, 0], [1, 0, 0]])
  assert.deepEqual(score(g).map(s => s[2]), [[sound(1, 0, 0, 1)], [sound(2, 1, 1, 1)], []])
})

test('score: reads bands of five rows from the top band down, each left to right', () => {
  // 8 rows: the top band has rows 0–2 (up 7–5), the bottom band rows 3–7 (up 4–0).
  const rows = Array.from({ length: 8 }, () => [0, 0])
  rows[1][1] = 1 // top band, column 1, up 6
  rows[7][0] = 1 // bottom band, column 0, up 0
  assert.deepEqual(score(drawing(rows)), [
    [0, 1, []], [1, 1, [sound(1, 6, 1, 1)]],
    [0, 0, [sound(1, 0, 0, 1)]], [1, 0, []],
  ])
})

test('score: a shape is one long note: it sounds where its color starts, for its run', () => {
  const g = drawing([[0, 1, 1, 1, 0, 2, 2, 0, 0, 0]])
  assert.deepEqual(score(g).map(s => s[2]), [
    [], [sound(1, 0, 1, 3)], [], [], [], [sound(2, 0, 5, 2)], [], [], [], [],
  ])
})

test('score: a new color inside a row starts a new note right away', () => {
  const g = drawing([[0, 0, 0, 0, 0, 1, 1, 2, 2, 2]])
  assert.deepEqual(score(g).map(s => s[2]).filter(n => n[0]), [[sound(1, 0, 5, 2)], [sound(2, 0, 7, 3)]])
})

test('score: darker colors sound louder, from 1 for black to 0.4 for white', () => {
  const g = drawing([[0, 0, 0, 1, 2]], ['888', '000', 'fff'])
  const [black, white] = score(g).map(s => s[2]).filter(n => n[0]).map(n => n[0][3])
  assert.ok(Math.abs(black - 1) < 1e-9 && Math.abs(white - .4) < 1e-9, `${black} ${white}`)
})

test('score: a band with only background is skipped', () => {
  const rows = Array.from({ length: 10 }, () => [0, 0])
  rows[9][0] = 1 // only the bottom band (up 0–4) has a note
  assert.deepEqual(score(drawing(rows)).map(s => s[1]), [0, 0])
})

test('score: inside a band each row is a different note, low at the bottom', () => {
  // Colors 1 and 2 tie; the lower one, 1, is the background, so column 0 is silent.
  const [silent, [, , notes]] = score(drawing(Array.from({ length: 5 }, () => [1, 2])))
  assert.deepEqual(silent[2], [])
  const pitches = notes.map(n => n[0])
  assert.equal(new Set(pitches).size, 5)
  assert.deepEqual(pitches, [...pitches].sort((a, b) => a - b))
})

test('score: a bigger drawing plays longer', () => {
  const steps = n => score(drawing(Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => (r + c) % 3)))).length
  assert.ok(steps(4) < steps(16) && steps(16) < steps(64), `${steps(4)} ${steps(16)} ${steps(64)}`)
  assert.equal(steps(64), 13 * 64)
})
