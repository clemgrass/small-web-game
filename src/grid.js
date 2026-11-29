// The grid on screen: drawing, painting, and moving around. <canvas id=c> is reached
// by its id (named access on window).
//
// Touch: a tap paints a cell, a drag pans, holding still for HOLD ms then dragging
// paints along the way, two fingers pinch to zoom and pan.
// Mouse: a click or a drag paints at once, the wheel pans, Ctrl + wheel zooms
// (a trackpad pinch arrives as Ctrl + wheel too).
import { paint } from './rules.js'

const ctx = c.getContext('2d')
const BAR = 44 // palette bar height in CSS px, as in #p b of index.html
const HOLD = 300 // ms a finger stays still before it starts painting
const SLOP = 8 // px a finger may wander and still count as still

let g // the game on screen, or null when the link is broken
let color = 0 // selected palette index
let s = 1 // cell size in CSS px
let x = 0 // grid's top left corner on screen
let y = 0
let W // viewport size in CSS px
let H
let R // device pixels per CSS px
let queued // a frame is already requested
let brush = 0 // while painting: [last x, last y, last cell]
let start = 0 // a lone finger not yet a tap, a pan or a hold: where it went down
let hold // timer that turns a still finger into painting
const pts = new Map() // active pointers: id → [x, y]

// Local names, so the minifier can shorten them (it cannot shorten Math.x).
const { min, max, floor, ceil, hypot, exp } = Math
const xy = e => [e.clientX, e.clientY]
const clamp = (v, lo, hi) => min(max(v, lo), hi)

// Black or white, whichever reads better over a 3-digit hex color.
export const ink = h => {
  const n = parseInt(h, 16)
  return (n >> 8) * 3 + (n >> 4 & 15) * 6 + (n & 15) > 75 ? '#000' : '#fff'
}

export const pick = i => color = i

export const show = game => {
  g = game
  fit()
}

// Sizes the canvas to the screen and centers the whole drawing above the palette.
export const fit = () => {
  R = devicePixelRatio || 1
  W = innerWidth
  H = innerHeight
  c.width = W * R
  c.height = H * R
  if (g) {
    s = min(W / g.w, (H - BAR) / g.h) * .9
    x = (W - g.w * s) / 2
    y = (H - BAR - g.h * s) / 2
  }
  redraw()
}

const redraw = () => queued || (queued = requestAnimationFrame(draw))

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
    const gap = open && s > 6
    if (px > -s && px < W && py > -s && py < H) {
      ctx.fillStyle = p < 0 ? '#fff' : '#' + g.pal[p]
      ctx.fillRect(px, py, s - gap, s - gap)
      if (open && s > 13) {
        ctx.fillStyle = p < 0 ? '#888' : ink(g.pal[p])
        ctx.fillText(want + 1, px + s / 2, py + s / 2)
      }
    }
  })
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

// Paints from the last point to (px, py) in half-cell steps, so a fast drag skips no cell.
// A cell is painted once each time the pointer enters it.
const stroke = (px, py) => {
  const [ax, ay] = brush
  const n = ceil(hypot(px - ax, py - ay) * 2 / s) || 1
  for (let k = 1; k <= n; k++) {
    const i = cellAt(ax + (px - ax) * k / n, ay + (py - ay) * k / n)
    if (i >= 0 && i != brush[2]) {
      brush[2] = i
      paint(g, i, color)
    }
  }
  brush[0] = px
  brush[1] = py
  redraw()
}

const paintFrom = (px, py) => {
  brush = [px, py, -1]
  stroke(px, py)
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
  clearTimeout(hold)
  brush = start = 0
  // A second finger makes it a pinch; other buttons only pan.
  if (pts.size > 1 || e.button) return
  if (e.pointerType == 'mouse') return paintFrom(px, py)
  start = [px, py]
  hold = setTimeout(() => {
    start = 0
    paintFrom(px, py)
  }, HOLD)
}

c.onpointermove = e => {
  const p = pts.get(e.pointerId)
  if (!p) return
  const [px, py] = xy(e)
  const [ox, oy] = p
  const [mx, my, d0] = pts.size == 2 ? pinch() : []
  p[0] = px
  p[1] = py
  if (brush) return stroke(px, py)
  if (d0) {
    const [nx, ny, d1] = pinch()
    x += nx - mx
    y += ny - my
    return zoom(d1 / d0, nx, ny)
  }
  // One finger pans. Wandering past SLOP means it was neither a tap nor a hold.
  if (start && hypot(px - start[0], py - start[1]) > SLOP) {
    start = 0
    clearTimeout(hold)
  }
  x += px - ox
  y += py - oy
  zoom(1, 0, 0)
}

c.onpointerup = c.onpointercancel = e => {
  pts.delete(e.pointerId)
  clearTimeout(hold)
  // A finger that went up still and quick was a tap: it paints its cell.
  if (start) paintFrom(...start)
  brush = start = 0
}

c.onwheel = e => {
  e.preventDefault()
  if (!g) return
  if (e.ctrlKey) return zoom(exp(-e.deltaY / 100), e.clientX, e.clientY)
  x -= e.deltaX
  y -= e.deltaY
  zoom(1, 0, 0)
}
