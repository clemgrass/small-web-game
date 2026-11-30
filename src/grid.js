// The grid on screen: drawing, painting, and moving around. <canvas id=c> is reached
// by its id (named access on window).
//
// Painting is a decision, one cell and one note at a time: a tap or a click paints
// the cell under it. A drag pans, with a finger or the mouse. Two fingers pinch to
// zoom and pan. The wheel pans and Ctrl + wheel zooms (a trackpad pinch arrives as
// Ctrl + wheel too).
import { paint, complete } from './rules.js'
import { note, wrong, score, lum } from './note.js'
import { play, buzz } from './sound.js'

const ctx = c.getContext('2d')
const SLOP = 8 // px a pointer may wander and still count as a tap
const BEAT = .2 // seconds per step of the music box

let g // the game on screen, or null when the link is broken
let color = 0 // selected palette index
let s = 1 // cell size in CSS px
let x = 0 // grid's top left corner on screen
let y = 0
let W // viewport size in CSS px
let H
let R // device pixels per CSS px
let queued // a frame is already requested
let start = 0 // a lone pointer that may still be a tap: where it went down
let beat = 0 // the music box step that is playing, [column, band, notes], or 0
let timers = [] // the music box steps still to come
let end // what to do after each right cell (main.js saves, and opens the menu at the end)
let edit // the editor is open: painting has no right or wrong
const pts = new Map() // active pointers: id → [x, y]

// Local names, so the minifier can shorten them (it cannot shorten Math.x).
const { min, max, floor, hypot, exp } = Math
const xy = e => [e.clientX, e.clientY]
const clamp = (v, lo, hi) => min(max(v, lo), hi)

// Black or white, whichever reads better over a 3-digit hex color.
export const ink = h => lum(h) > .5 ? '#000' : '#fff'

export const pick = i => color = i

export const show = (game, fin, editing) => {
  g = game
  end = fin
  edit = editing
  hush()
  fit()
}

// Stops the music box, so another drawing never plays the last one's song.
const hush = () => {
  timers.map(clearTimeout)
  beat = 0
}

// Sizes the canvas to the screen and centers the whole drawing above the bars (the
// palette <div id=p> and, in the editor, its tools <div id=q>), and below the editor's
// text box <textarea id=t> when it is open.
export const fit = () => {
  const top = t.hidden ? 0 : t.offsetHeight
  const room = innerHeight - p.offsetHeight - q.offsetHeight - top
  R = devicePixelRatio || 1
  W = innerWidth
  H = innerHeight
  c.width = W * R
  c.height = H * R
  if (g) {
    s = min(W / g.w, room / g.h) * .9
    x = (W - g.w * s) / 2
    y = top + (room - g.h * s) / 2
  }
  redraw()
}

export const redraw = () => queued || (queued = requestAnimationFrame(draw))

const draw = () => {
  queued = 0
  ctx.setTransform(R, 0, 0, R, 0, 0)
  ctx.fillStyle = '#bbb'
  ctx.fillRect(0, 0, W, H)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `bold ${g ? s / 2 : 18}px sans-serif`
  if (!g) {
    ctx.fillStyle = '#000'
    ctx.fillText('Broken link', W / 2, H / 2)
    return
  }
  g.cells.forEach((want, i) => {
    const px = x + i % g.w * s
    const py = y + (i / g.w | 0) * s
    const p = g.painted[i]
    const open = !g.done[i]
    // Open cells keep a 1 px gap, the grid line; done cells join into clean pixel art.
    // The editor keeps every grid line: there all cells are done, yet you aim at them.
    const gap = (open || edit) && s > 6
    if (px > -s && px < W && py > -s && py < H) {
      ctx.fillStyle = p < 0 ? '#fff' : '#' + g.pal[p]
      ctx.fillRect(px, py, s - gap, s - gap)
      if (open && s > 13) {
        ctx.fillStyle = p < 0 ? '#888' : ink(g.pal[p])
        ctx.fillText(want + 1, px + s / 2, py + s / 2)
      }
    }
  })
  // The music box's bar lights the column of the band that is sounding: five cells
  // tall, or fewer in a short top band.
  // It shifts every color under it ('difference'), so it shows on white and on black.
  if (beat) {
    const top = max(g.h - 5 - beat[1] * 5, 0)
    ctx.save()
    ctx.globalCompositeOperation = 'difference'
    ctx.fillStyle = '#666'
    ctx.fillRect(x + beat[0] * s, y + top * s, s, (g.h - beat[1] * 5 - top) * s)
    ctx.restore()
  }
}

// The music box: after a short breath, the finished drawing plays its score (note.js).
// Each step makes its notes when its turn comes, together with the bar. Making them
// all at once froze the page for half a second and left Chrome silent on a 64×64
// (3,624 notes). A note rings as long as its shape runs, from 0.6 s up to 2 s. Each
// row of a band is one voice, so at most five ring together: each gets 0.6 of its
// loudness, so five dark notes stay under clipping.
export const box = () => {
  const steps = score(g)
  steps.push(0) // a last step that turns the bar off
  hush()
  timers = steps.map((step, i) => setTimeout(() => {
    if (step) step[2].map(([m, w, run, loud]) => play(m, w, 0, loud * .6, max(.6, min(run * BEAT, 2))))
    beat = step
    redraw()
  }, BEAT * (i + 2) * 1000))
}

// Zooms by f around the screen point (px, py), then keeps the grid over the screen center.
const zoom = (f, px, py) => {
  const n = clamp(s * f, 2, 99)
  x = clamp(px - (px - x) * n / s, W / 2 - g.w * n, W / 2)
  y = clamp(py - (py - y) * n / s, H / 2 - g.h * n, H / 2)
  s = n
  redraw()
}

const cellAt = (px, py) => {
  const col = floor((px - x) / s)
  const row = floor((py - y) / s)
  return col < 0 || row < 0 || col >= g.w || row >= g.h ? -1 : row * g.w + col
}

// Midpoint and distance of the two active pointers.
const pinch = () => {
  const [a, b] = [...pts.values()]
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, hypot(a[0] - b[0], a[1] - b[1])]
}

c.onpointerdown = e => {
  if (!g) return
  const [px, py] = xy(e)
  c.setPointerCapture(e.pointerId)
  pts.set(e.pointerId, [px, py])
  // A second finger makes it a pinch; other mouse buttons only pan.
  start = pts.size == 1 && !e.button && [px, py]
}

c.onpointermove = e => {
  const p = pts.get(e.pointerId)
  if (!p) return
  const [px, py] = xy(e)
  const [ox, oy] = p
  const [mx, my, d0] = pts.size == 2 ? pinch() : []
  p[0] = px
  p[1] = py
  if (d0) {
    const [nx, ny, d1] = pinch()
    x += nx - mx
    y += ny - my
    return zoom(d1 / d0, nx, ny)
  }
  // One pointer pans. Wandering past SLOP means it is no longer a tap.
  if (start && hypot(px - start[0], py - start[1]) > SLOP) start = 0
  x += px - ox
  y += py - oy
  zoom(1, 0, 0)
}

c.onpointerup = c.onpointercancel = e => {
  pts.delete(e.pointerId)
  // A pointer that went up without wandering was a tap: it paints its cell and sounds.
  // A done cell stays silent, so a note always means a new right cell. In the editor
  // there is no right or wrong: the cell takes the color and plays its note.
  const i = start ? cellAt(...start) : -1
  const r = i < 0 ? -1 : edit ? (g.cells[i] = g.painted[i] = color, 1) : paint(g, i, color)
  if (r >= 0) {
    const up = g.h - 1 - (i / g.w | 0)
    const col = i % g.w
    if (r) play(...note(color, up, col))
    else buzz(wrong(color, up, col)[0])
    if (r) {
      if (!edit && complete(g)) box()
      end()
    }
    redraw()
  }
  start = 0
}

c.onwheel = e => {
  e.preventDefault()
  if (!g) return
  if (e.ctrlKey) return zoom(exp(-e.deltaY / 100), e.clientX, e.clientY)
  x -= e.deltaX
  y -= e.deltaY
  zoom(1, 0, 0)
}
