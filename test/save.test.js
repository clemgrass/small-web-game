import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parse, compile } from '../src/link.js'
import { key, progress, resume } from '../src/save.js'

const READABLE = '4x4.fff0008c4f00.0000.0110.0120.0000'
const drawing = () => parse(READABLE)
const withDone = (g, cells) => {
  g.done = g.cells.map((_, i) => +cells.includes(i))
  return g
}

test('key: a drawing has one key, from its readable link, compiled link or save link', () => {
  const k = key(drawing())
  assert.equal(key(parse(compile(drawing()))), k)
  assert.equal(key(parse(compile(withDone(drawing(), [1, 5]), true))), k)
})

test('progress: the key plus the progress is the save link, with the same cells done', () => {
  const g = withDone(drawing(), [0, 5, 15])
  assert.equal(key(g) + progress(g), compile(g, true))
  assert.deepEqual(parse(key(g) + progress(g)).done, g.done)
})

test('resume: progress kept in the browser brings back the done cells', () => {
  const saved = progress(withDone(drawing(), [2, 3, 9]))
  assert.deepEqual(resume(drawing(), saved).done, withDone(drawing(), [2, 3, 9]).done)
})

test('resume: progress carried by the link wins over the browser', () => {
  const fromLink = withDone(drawing(), [7])
  const saved = progress(withDone(drawing(), [2, 3, 9]))
  assert.deepEqual(resume(fromLink, saved).done, withDone(drawing(), [7]).done)
})

test('resume: nothing saved, or saved progress that does not fit, changes nothing', () => {
  for (const saved of [undefined, '', '!!!', 'AAAAAAAA']) {
    assert.deepEqual(resume(drawing(), saved).done, drawing().done, String(saved))
  }
})
