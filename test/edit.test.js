import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parse, decompile } from '../src/link.js'
import { blank, nextSize, resize, long, short } from '../src/edit.js'

test('blank: a new drawing is 8×8, white with black ready, all done', () => {
  const g = blank()
  assert.deepEqual([g.w, g.h, g.pal], [8, 8, ['fff', '000']])
  assert.ok(g.cells.every(c => c == 0) && g.done.every(d => d == 1))
})

test('nextSize: the size button walks 4, 8, 16, 32, 64 and back to 4', () => {
  assert.deepEqual([4, 8, 16, 32, 64].map(nextSize), [8, 16, 32, 64, 4])
  assert.equal(nextSize(5), 8) // a size typed by hand joins the walk at 8
})

test('resize: keeps the top left, cuts what does not fit, fills new cells with color 1', () => {
  const g = parse('3x2.fff000f00.012.120')
  assert.equal(decompile(resize(g, 4)), '4x4.fff000f00.0120.1200.0000.0000')
  assert.equal(decompile(resize(g, 2)), '2x2.fff000f00.01.12')
})

test('resize: the result is all done, so the editor shows it as finished pixel art', () => {
  const g = resize(parse('2x2.fff000.01.10'), 4)
  assert.ok(g.done.every(d => d == 1) && g.done.length == 16)
})

test('long and short: between the 3-digit colors of the link and the color picker', () => {
  assert.equal(long('f80'), '#ff8800')
  assert.equal(short('#ff8800'), 'f80')
  assert.equal(short('#91f008'), '9e0') // rounds to the nearest of the 16 steps: 145/17 = 8.53 → 9
  for (const h of ['000', 'fff', '3a9']) assert.equal(short(long(h)), h)
})
