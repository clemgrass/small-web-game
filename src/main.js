// Entry point, last in ORDER (scripts/build.js): reads the drawing from the link and
// runs the bar. <div id=p> is the bar, reached by its id.
import { parse } from './link.js'
import { complete } from './rules.js'
import { key, progress, resume } from './save.js'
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

// Browser storage can throw (old Safari in private mode): then nothing is kept.
const store = (k, v) => {
  try {
    localStorage[k] = v
  } catch (e) {}
}
const stored = k => {
  try {
    return localStorage[k]
  } catch (e) {}
}

let drawing // the drawing being played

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
// unlocks the editor (#9), and the browser remembers it. The level is found by its
// drawing, not by the link, which changes once it carries progress.
const done = () => {
  const i = LEVELS.indexOf(key(drawing))
  const next = LEVELS[i + 1]
  if (i < 0 || !next) store('u', 1)
  menu = [['♪', box], next ? ['▶', () => go(next)] : ['↺', () => go('')]]
  p.innerHTML = menu.map(m => `<a>${m[0]}︎</a>`).join('')
  p.lastChild.className = 'm'
}

// After each right cell: keep the progress in the browser, keyed by the drawing.
const right = () => {
  store(key(drawing), progress(drawing))
  if (complete(drawing)) done()
}

// The save link: the drawing plus its progress. It goes to the address bar without a
// reload, then to the share sheet on a phone, or to the clipboard elsewhere; ✓ says so.
const share = b => {
  const link = location.href.split('#')[0] + '#' + key(drawing) + progress(drawing)
  history.replaceState(0, '', link)
  if (navigator.share) navigator.share({ url: link }).catch(() => {})
  else if (navigator.clipboard) navigator.clipboard.writeText(link)
  b.textContent = '✓'
  setTimeout(() => b.textContent = '⇩', 1500)
}

// Picking a color only marks its swatch: its cells are never highlighted.
const select = i => {
  pick(i)
  ;[...p.children].map((b, k) => b.className = k == i ? 's' : '')
}

// A link with progress opens as saved; one without picks up what the browser kept.
const load = () => {
  const g = drawing = parse(location.hash.slice(1) || LEVELS[0])
  if (g) g.painted = resume(g, stored(key(g))).cells.map((want, i) => g.done[i] ? want : -1)
  menu = 0
  p.innerHTML = g ? g.pal.map((h, i) => `<b style=background:#${h};color:${ink(h)}>${i + 1}</b>`).join('') + '<a>⇩</a>' : ''
  select(0)
  show(g, right)
  if (g && complete(g)) done()
}

// The bar: a color, the save button after the colors, or a menu button.
p.onpointerdown = e => {
  const i = [...p.children].indexOf(e.target)
  if (i >= 0) menu ? menu[i][1]() : i < drawing.pal.length ? select(i) : share(e.target)
}
onhashchange = load
onresize = fit
load()
