// Entry point, last in ORDER (scripts/build.js): reads the drawing from the link and
// runs the bar. <div id=p> is the bar, reached by its id.
import { parse } from './link.js'
import { complete } from './rules.js'
import { show, fit, pick, ink, box } from './grid.js'

// The levels inside the game are links too (CONCEPTO.md): a short path, each one
// teaching a bit more. A visitor without a link starts at the first.
const LEVELS = [
  'DDH_8AAAEQAQERARAA', // a musical note, to learn painting: 4x4.fff000.0011.0010.1110.1100
  'DDH_82wAAQAQAQAQAA', // a rising line, to hear that shape is melody: 4x4.fff36c.0001.0010.0100.1000
  'DDT__DOnRTFKQBEAIgAjBERA', // a house, five colors: 4x4.fffc33a745314a4.0110.0220.0230.4444
  // The avatar, a provisional 8×8 heart until the author draws one with the editor (#10):
  // 8x8.fffe23a12fcc.01100110.13311111.13111112.11111112.01111120.00111200.00012000.00000000
  'HHP__iOhL8wBEAEQEzERERMRERIRERESARERIAAREgAAASAAAAAAAA',
]

// Opens a drawing by its link. It loads at once too: setting the hash it already has
// fires no hashchange.
const go = link => {
  location.hash = link
  load()
}

// The bar is the palette while painting and the menu once the drawing is done: hear
// the music box again, and the main button, wider and pulsing: the next level while
// there is one (a friend's link starts the path), or back to the start at the end.
// U+FE0E asks for the text glyph, not an emoji.
let menu = 0

// Finishing the last level, or any drawing from outside the path (a friend's link),
// unlocks the editor (#9), and the browser remembers it. Storage can throw (old Safari
// in private mode); then it is just not remembered.
const done = () => {
  const i = LEVELS.indexOf(location.hash.slice(1) || LEVELS[0])
  const next = LEVELS[i + 1]
  if (i < 0 || !next) try {
    localStorage.u = 1
  } catch (e) {}
  menu = [['♪', box], next ? ['▶', () => go(next)] : ['↺', () => go('')]]
  p.innerHTML = menu.map(m => `<a>${m[0]}︎</a>`).join('')
  p.lastChild.className = 'm'
}

// Picking a color only marks its swatch: its cells are never highlighted.
const select = i => {
  pick(i)
  ;[...p.children].map((b, k) => b.className = k == i ? 's' : '')
}

const load = () => {
  const g = parse(location.hash.slice(1) || LEVELS[0])
  if (g) g.painted = g.cells.map((want, i) => g.done[i] ? want : -1)
  menu = 0
  p.innerHTML = g ? g.pal.map((h, i) => `<b style=background:#${h};color:${ink(h)}>${i + 1}</b>`).join('') : ''
  select(0)
  show(g, done)
  if (g && complete(g)) done()
}

p.onpointerdown = e => {
  const i = [...p.children].indexOf(e.target)
  if (i >= 0) menu ? menu[i][1]() : select(i)
}
onhashchange = load
onresize = fit
load()
