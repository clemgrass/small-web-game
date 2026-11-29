// Progress: kept in the browser as the player paints, and carried by the save link.
// Only the right cells are kept; a wrong paint has to be fixed anyway (CONCEPTO.md).
import { parse, compile } from './link.js'

// The drawing alone, compiled: the same for its readable link, its compiled link and
// its save link. It keys the progress kept in the browser, and tells the levels apart.
export const key = g => compile(g)

// The part of the save link after the key: one bit per cell.
export const progress = g => compile(g, true).slice(key(g).length)

// Brings back the progress kept in the browser, unless the link carried some: the link
// wins. Saved progress that does not fit the drawing is ignored.
export const resume = (g, saved) => {
  const s = saved && !g.done.some(d => d) && parse(key(g) + saved)
  if (s) g.done = s.done
  return g
}
