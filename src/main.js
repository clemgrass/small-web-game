// Entry point, last in ORDER (scripts/build.js): reads the drawing from the link and
// runs the bar. <div id=p> is the bar, reached by its id.
import { parse } from './link.js'
import { complete } from './rules.js'
import { show, fit, pick, ink, box } from './grid.js'

// The two levels inside the game are links too (CONCEPTO.md).
// Tutorial, a musical note, the first thing a visitor without a link plays:
// 4x4.fff000.0011.0010.1110.1100
const TUTORIAL = 'DDH_8AAAEQAQERARAA'
// Avatar, a provisional 8×8 heart until the author draws one with the editor (#10):
// 8x8.fffe23a12fcc.01100110.13311111.13111112.11111112.01111120.00111200.00012000.00000000
const AVATAR = 'HHP__iOhL8wBEAEQEzERERMRERIRERESARERIAAREgAAASAAAAAAAA'

// Opens a drawing by its link. It loads at once too: setting the hash it already has
// fires no hashchange.
const go = link => {
  location.hash = link
  load()
}

// The bar is the palette while painting and the menu once the drawing is done:
// back to the tutorial, play the avatar, hear the music box again. U+FE0E asks for
// the text glyph, not an emoji.
const MENU = [['↺', () => go('')], ['▶', () => go(AVATAR)], ['♪', () => box()]]
let menu = 0

// Finishing any drawing unlocks the editor (#9), and the browser remembers it.
// Storage can throw (old Safari in private mode); then it is just not remembered.
const done = () => {
  try {
    localStorage.u = 1
  } catch (e) {}
  menu = 1
  p.innerHTML = MENU.map(m => `<b>${m[0]}︎</b>`).join('')
}

// Picking a color only marks its swatch: its cells are never highlighted.
const select = i => {
  pick(i)
  ;[...p.children].map((b, k) => b.className = k == i ? 's' : '')
}

const load = () => {
  const g = parse(location.hash.slice(1) || TUTORIAL)
  if (g) g.painted = g.cells.map((want, i) => g.done[i] ? want : -1)
  menu = 0
  p.innerHTML = g ? g.pal.map((h, i) => `<b style=background:#${h};color:${ink(h)}>${i + 1}</b>`).join('') : ''
  select(0)
  show(g, done)
  if (g && complete(g)) done()
}

p.onpointerdown = e => {
  const i = [...p.children].indexOf(e.target)
  if (i >= 0) menu ? MENU[i][1]() : select(i)
}
onhashchange = load
onresize = fit
load()
