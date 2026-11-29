// Entry point, last in ORDER (scripts/build.js): reads the drawing from the link and
// builds the palette. <div id=p> is the palette bar, reached by its id.
import { parse } from './link.js'
import { show, fit, pick, ink } from './grid.js'

// Provisional drawing until the tutorial (#7), an 8×8 heart:
// 8x8.fffe23a12fcc.01100110.13311111.13111112.11111112.01111120.00111200.00012000.00000000
const HEART = 'HHP__iOhL8wBEAEQEzERERMRERIRERESARERIAAREgAAASAAAAAAAA'

// Picking a color only marks its swatch: its cells are never highlighted.
const select = i => {
  pick(i)
  ;[...p.children].map((b, k) => b.className = k == i ? 's' : '')
}

const load = () => {
  const g = parse(location.hash.slice(1) || HEART)
  if (g) g.painted = g.cells.map((want, i) => g.done[i] ? want : -1)
  p.innerHTML = g ? g.pal.map((h, i) => `<b style=background:#${h};color:${ink(h)}>${i + 1}</b>`).join('') : ''
  select(0)
  show(g)
}

p.onpointerdown = e => {
  const i = [...p.children].indexOf(e.target)
  if (i >= 0) select(i)
}
onhashchange = load
onresize = fit
load()
