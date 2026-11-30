// Entry point, last in ORDER (scripts/build.js): reads the drawing from the link and
// runs the bar and the editor. <div id=p> is the bar and <textarea id=t> the editor's
// text box, both reached by their ids.
import { parse, compile, decompile } from './link.js'
import { complete } from './rules.js'
import { key, progress, resume } from './save.js'
import { blank, nextSize, resize, long, short } from './edit.js'
import { show, fit, pick, ink, box, redraw } from './grid.js'

// The levels inside the game are links too (CONCEPTO.md): a short path, each one
// teaching a bit more. A visitor without a link starts at the first.
const LEVELS = [
  'DDH_8AAAEQAQERARAA', // a musical note, to learn painting: 4x4.fff000.0011.0010.1110.1100
  'DDH_82wAAQAQAQAQAA', // a rising line, to hear that shape is melody: 4x4.fff36c.0001.0010.0100.1000
  'DDT__DOnRTFKQBEAIgAjBERA', // a house, five colors: 4x4.fffc33a745314a4.0110.0220.0230.4444
  // A heart, the first bigger drawing:
  // 8x8.fffe23a12fcc.01100110.13311111.13111112.11111112.01111120.00111200.00012000.00000000
  'HHP__iOhL8wBEAEQEzERERMRERIRERESARERIAAREgAAASAAAAAAAA',
  // The author's avatar, 16×16 and 16 colors, made in the editor: the end of the path.
  'PP8BIDVjONRrMXtXMkA1J0QEdIK-YADu95wAAAAABmAAAAAOAABmAA8ADAAAAGYAAAAMwAAAZgAMwwA0AAZoADwwERNBFmETQxEREUEWYTSxERERNIiDSxERERE0iDSxERGqqjSINKqqqlVVNIg0VVVVWZVbiEtZmVmSKZuEu5IikiIid3t3dyIiIid8PDM3ciIiJzPTPTNyIg',
]

// Browser storage: ls(k) reads, ls(k, v) keeps. It can throw (old Safari in private
// mode): then nothing is kept.
const ls = (k, v) => {
  try {
    return v == null ? localStorage[k] : localStorage[k] = v
  } catch (e) {}
}

let drawing // the drawing being played or edited
let editing // the editor is open: its link is #~ plus the drawing
let sel = 0 // the selected color
let menu = 0 // the menu's buttons once the drawing is done, or 0
let extra = [] // the buttons after the colors

// Opens a link. It loads at once too: setting the hash it already has fires no hashchange.
const go = link => {
  location.hash = link
  load()
}

// The editor buttons, shown once the editor is unlocked. While playing, ✎ opens the
// drawing being played, to change it; in the menu of a finished drawing, it opens a
// blank one, to start your own.
const pen = ['✎', () => go('~' + key(drawing))]
const fresh = ['✎', () => go('~new')]

// The menu once the drawing is done: hear the music box again, and the main button,
// wider and pulsing: the next level while there is one (a friend's link starts the
// path), or the editor at the end. U+FE0E asks for the text glyph, not an emoji.
// Finishing the last level, or any drawing from outside the path, unlocks the editor,
// and the browser remembers it. The level is found by its drawing, not by the link,
// which changes once it carries progress.
const done = () => {
  const i = LEVELS.indexOf(key(drawing))
  const next = LEVELS[i + 1]
  if (i < 0 || !next) ls('u', 1)
  menu = next
    ? [['♪', box]].concat(ls('u') ? [fresh] : [], [['▶', () => go(next)]])
    : [['♪', box], ['↺', () => go('')], fresh]
  p.innerHTML = buttons(menu)
  p.lastChild.className = 'm'
}

const buttons = list => list.map(m => `<a>${m[0]}︎</a>`).join('')

// After each right cell: keep the progress in the browser, keyed by the drawing.
const right = () => {
  ls(key(drawing), progress(drawing))
  if (complete(drawing)) done()
}

// After each change in the editor: the link keeps the drawing, so nothing is lost.
const edited = () => history.replaceState(0, '', '#~' + key(drawing))

// The save link goes to the address bar without a reload, then to the share sheet on a
// phone, or to the clipboard elsewhere; ✓ says so. While playing it carries the
// progress; from the editor it is the drawing alone, ready for someone to play.
const share = b => {
  const link = location.href.split('#')[0] + '#' + key(drawing) + (editing ? '' : progress(drawing))
  if (!editing) history.replaceState(0, '', link)
  if (navigator.share) navigator.share({ url: link }).catch(() => {})
  else if (navigator.clipboard) navigator.clipboard.writeText(link)
  b.textContent = '✓'
  setTimeout(() => b.textContent = '⇩', 1500)
}

// The system color picker opens only from a real tap on it: phones ignore a click()
// from code on a hidden one. So an invisible <input type=color> lies on the selected
// color, and a second tap there opens it. While picking, only the swatch and the grid
// change: rebuilding the bar would close the picker. Each move in the picker changes
// that one color (iPhone reports every move as a finished change).
const well = h => `<input type=color value=${long(h)}>`
p.oninput = e => {
  const b = e.target.parentNode
  const h = drawing.pal[[...p.children].indexOf(b)] = short(e.target.value)
  b.style.background = '#' + h
  b.style.color = ink(h)
  edited()
  redraw()
}
// The editor's buttons: add a color, next size, the text box, hear it, play it, share it.
// + adds a gray at once, selects it, and opens its color picker where the browser
// allows it from code (desktop); elsewhere a tap on the new gray opens it.
const EDIT = [
  ['+', () => {
    if (drawing.pal.length < 16) {
      sel = drawing.pal.push('888') - 1
      edited()
      colors()
      p.children[sel].lastChild.click()
    }
  }],
  ['▦', () => {
    drawing = resize(drawing, nextSize(drawing.w))
    edited()
    load()
  }],
  ['⇄', () => {
    t.hidden = !t.hidden
    t.value = lines(drawing)
    fit()
  }],
  ['♪', box],
  ['▶', () => go(key(drawing))],
  ['⇩', share],
]

// The text box shows the readable link, one row of the drawing per line, so the text
// looks like the grid; spaces and line breaks are ignored. Typing a valid one redraws
// the drawing; a pasted compiled link, or a whole address, turns readable. Pink means
// not valid yet.
const lines = g => decompile(g).replace(/\./g, '.\n')
t.oninput = () => {
  const s = t.value.replace(/\s/g, '').split('#').pop().replace('~', '')
  const g = parse(s)
  t.style.background = g ? '' : '#fcc'
  if (g) {
    if (s.indexOf('.') < 0) t.value = lines(g)
    drawing = g
    edited()
    load()
  }
}

// Picking a color only marks its swatch: its cells are never highlighted.
const select = i => {
  pick(sel = i)
  ;[...p.children].map((b, k) => b.className = k == i ? 's' : '')
}

// The bar while painting: the colors, then the save button, and the editor once
// unlocked. In the editor the colors stand alone, and its tools get a bar of their
// own above them (<div id=q>).
const colors = () => {
  const g = drawing
  extra = !g || editing ? [] : [['⇩', share]].concat(ls('u') ? [pen] : [])
  p.innerHTML = g ? g.pal.map((h, i) => `<b style=background:#${h};color:${ink(h)}>${i + 1}${editing ? well(h) : ''}</b>`).join('') + buttons(extra) : ''
  select(sel)
}
const bar = () => {
  q.innerHTML = editing ? buttons(EDIT) : ''
  colors()
}

// A link with progress opens as saved; one without picks up what the browser kept. In
// the editor every cell is done, so the drawing shows as finished pixel art.
const load = () => {
  const h = location.hash.slice(1)
  editing = h[0] == '~'
  t.hidden = t.hidden || !editing
  const g = drawing = editing ? parse(h.slice(1)) || blank() : parse(h || LEVELS[0])
  if (g) {
    if (editing) g.done = g.cells.map(() => 1)
    else resume(g, ls(key(g)))
    g.painted = g.cells.map((want, i) => g.done[i] ? want : -1)
    sel = editing ? Math.min(sel, g.pal.length - 1) : 0
  }
  menu = 0
  bar()
  show(g, editing ? edited : right, editing)
  if (g && !editing && complete(g)) done()
}

// The bar: a menu button, a color, or a button after the colors. In the editor a tap on
// the selected color lands on its color picker instead. A click, not a pointerdown:
// the share sheet only opens from a full click on a phone.
p.onclick = e => {
  const i = [...p.children].indexOf(e.target)
  const n = drawing ? drawing.pal.length : 0
  // The color picker opened: its input goes back onto its swatch (see onpointerdown).
  if (e.target.type) setTimeout(() => e.target.style.cssText = '')
  if (i < 0) return
  if (menu) menu[i][1]()
  else if (i >= n) extra[i - n][1](e.target)
  else select(i)
}
// The browser opens the color picker beside the input that opens it, so on a swatch at
// the right edge it would spill off the screen. While the finger is down, the input
// spans the whole bar: the tap still lands on it, and the picker opens from the left.
p.onpointerdown = e => {
  if (e.target.type) e.target.style.cssText = 'position:fixed;left:0;top:auto;bottom:0;width:100%;height:44px'
}
q.onclick = e => {
  const i = [...q.children].indexOf(e.target)
  if (i >= 0) EDIT[i][1](e.target)
}
onhashchange = load
onresize = fit
load()
