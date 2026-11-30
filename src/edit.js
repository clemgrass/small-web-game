// The editor's pure parts: a new drawing, sizes, and colors for the color picker.
// In the editor every cell is done, so the drawing shows as finished pixel art.

const SIZES = [4, 8, 16, 32, 64]

const make = (w, h, pal, cells) => ({ w, h, pal, cells, done: cells.map(() => 1) })

// A new drawing: 8×8, white, with black ready as the second color.
export const blank = () => make(8, 8, ['fff', '000'], Array(64).fill(0))

// The size button walks the square sizes; a size typed by hand joins the walk at 8.
export const nextSize = w => {
  const k = SIZES.indexOf(w)
  return k < 0 ? 8 : SIZES[(k + 1) % 5]
}

// An n×n copy: the top left stays, what does not fit is cut, new cells get color 1.
export const resize = (g, n) => make(n, n, g.pal, Array.from({ length: n * n }, (_, i) =>
  i % n < g.w && (i / n | 0) < g.h ? g.cells[(i / n | 0) * g.w + i % n] : 0))

// The link's 3-digit colors and the color picker's 6 digits.
export const long = h => '#' + h.replace(/./g, '$&$&')
export const short = v => v.slice(1).match(/../g).map(x => Math.round(parseInt(x, 16) / 17).toString(16)).join('')
