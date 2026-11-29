import { test } from 'node:test'
import assert from 'node:assert/strict'
import { paint, complete } from '../src/rules.js'

// Two cells: cell 0 wants color 0, cell 1 wants color 1. Nothing painted yet.
const game = () => ({ cells: [0, 1], done: [0, 0], painted: [-1, -1] })

test('a right color paints the cell and locks it', () => {
  const g = game()
  assert.equal(paint(g, 1, 1), 1)
  assert.deepEqual(g.painted, [-1, 1])
  assert.deepEqual(g.done, [0, 1])
})

test('a wrong color stays painted, and the cell is not done', () => {
  const g = game()
  assert.equal(paint(g, 1, 0), 0)
  assert.deepEqual(g.painted, [-1, 0])
  assert.deepEqual(g.done, [0, 0])
})

test('the same wrong color again is wrong again, so the error sounds again', () => {
  const g = game()
  paint(g, 0, 1)
  assert.equal(paint(g, 0, 1), 0)
})

test('a wrong color can go over a wrong color, and a right one fixes it', () => {
  const g = game()
  paint(g, 1, 0)
  g.cells.push(2) // a third color, so there are two wrong colors for cell 1
  g.done.push(0)
  g.painted.push(-1)
  assert.equal(paint(g, 1, 2), 0)
  assert.equal(g.painted[1], 2)
  assert.equal(paint(g, 1, 1), 1)
  assert.equal(g.done[1], 1)
})

test('a locked cell ignores any color', () => {
  const g = game()
  paint(g, 0, 0)
  assert.equal(paint(g, 0, 1), -1)
  assert.equal(g.painted[0], 0)
})

test('the drawing is complete only when every cell is done', () => {
  const g = game()
  assert.equal(complete(g), false)
  paint(g, 0, 0)
  assert.equal(complete(g), false)
  paint(g, 1, 1)
  assert.equal(complete(g), true)
})
