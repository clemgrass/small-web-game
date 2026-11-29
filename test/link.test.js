import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parse, compile, decompile } from '../src/link.js'

// The example from docs/link.md.
const EXAMPLE = '4x4.fff0008c4f00.0000.0110.0120.0000'
const example = () => ({
  w: 4,
  h: 4,
  pal: ['fff', '000', '8c4', 'f00'],
  cells: [0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 2, 0, 0, 0, 0, 0],
  done: Array(16).fill(0),
})

// Seeded generator, so the random drawings are the same on every run.
let seed = 1
const rand = n => (seed = seed * 16807 % 2147483647) % n
const randomDrawing = (w, h, colors) => ({
  w,
  h,
  pal: Array.from({ length: colors }, () => (rand(4096) | 4096).toString(16).slice(1)),
  cells: Array.from({ length: w * h }, () => rand(colors)),
  done: Array.from({ length: w * h }, () => rand(2)),
})

test('readable: parses the docs example', () => {
  assert.deepEqual(parse(EXAMPLE), example())
})

test('readable: dots between rows are optional and hex ignores case', () => {
  assert.deepEqual(parse('4x4.FFF0008C4F00.0000011001200000'), example())
})

test('readable: accepts the limits', () => {
  assert.equal(parse('1x1.000.0').w, 1)
  assert.equal(parse('1x1.' + 'abc'.repeat(16) + '.f').pal.length, 16)
  assert.equal(parse('64x64.000.' + '0'.repeat(4096)).cells.length, 4096)
})

test('readable: rejects malformed links', () => {
  for (const s of [
    '4x4.fff0008c4f00.000001100120000', // 15 cells
    '4x4.fff0008c4f00.00000110012000000', // 17 cells
    '4x4.fff0008c4f00.0000011001400000', // cell 4 with 4 colors
    '4x4.fff0008c4f0.0000011001200000', // palette not a multiple of 3
    '4x4.ggg0008c4f00.0000011001200000', // not hex
    '4x4.fff0008c4f00', // no cells
    '0x1.000.', // width 0
    '65x1.000.' + '0'.repeat(65), // width 65
    '1x65.000.' + '0'.repeat(65), // height 65
    '1x1.' + 'abc'.repeat(17) + '.0', // 17 colors
  ]) assert.equal(parse(s), null, s)
})

test('compiled: matches a vector computed by hand', () => {
  // 000000 000000 0000|11 11111111|1111 0000|00 → A A D _ 8 A, then progress 1|00000 → g
  const d = { w: 1, h: 1, pal: ['fff'], cells: [0], done: [1] }
  assert.equal(compile(d), 'AAD_8A')
  assert.equal(compile(d, true), 'AAD_8Ag')
  assert.deepEqual(parse('AAD_8Ag'), d)
  assert.deepEqual(parse('AAD_8A'), { ...d, done: [0] })
})

test('compiled: round trip at the worst case, with the lengths of docs/link.md', () => {
  const d = randomDrawing(64, 64, 16)
  assert.equal(compile(d).length, 2766)
  assert.equal(compile(d, true).length, 3449)
  assert.deepEqual(parse(compile(d, true)), d)
})

test('compiled: round trip on odd sizes', () => {
  for (const [w, h, c] of [[1, 1, 1], [3, 5, 2], [7, 2, 9], [64, 1, 16], [1, 64, 3]]) {
    const d = randomDrawing(w, h, c)
    assert.deepEqual(parse(compile(d, true)), d, `${w}x${h}, ${c} colors`)
  }
})

test('compiled: only the drawing length and the full length are valid', () => {
  const d = randomDrawing(5, 3, 6)
  const full = compile(d, true)
  const drawing = compile(d).length
  for (let i = 0; i <= full.length + 2; i++) {
    const r = parse((full + 'AA').slice(0, i))
    if (i === drawing || i === full.length) assert.notEqual(r, null, `length ${i}`)
    else assert.equal(r, null, `length ${i}`)
  }
})

test('compiled: rejects characters outside the alphabet', () => {
  const s = compile(example())
  for (const c of ['+', '/', '=', ' ', '.']) assert.equal(parse(c + s.slice(1)), null, c)
})

test('compiled: rejects a cell outside the palette', () => {
  assert.equal(parse(compile({ w: 1, h: 1, pal: ['fff'], cells: [1], done: [0] })), null)
})

test('decompile: writes the docs example, one row per dot group', () => {
  assert.equal(decompile(example()), EXAMPLE)
})

test('compile and decompile translate both ways', () => {
  assert.equal(decompile(parse(compile(parse(EXAMPLE)))), EXAMPLE)
})
