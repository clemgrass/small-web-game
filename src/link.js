// The link: two forms of the same drawing. Spec: docs/link.md.
// A drawing is { w, h, pal, cells, done }: pal holds 3-digit hex colors, cells hold
// palette indexes, done holds 1 for each cell painted right.

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'

// v as n binary digits (padStart is ES2017).
const bits = (v, n) => (v | 1 << n).toString(2).slice(1)

// Bits to base64url, padding the last character with zeros.
const pack = b => b.replace(/.{1,6}/g, c => B64[parseInt((c + '00000').slice(0, 6), 2)])

export const compile = (d, save) =>
  pack(bits(d.w - 1, 6) + bits(d.h - 1, 6) + bits(d.pal.length - 1, 4)
    + d.pal.map(c => bits(parseInt(c, 16), 12)).join('')
    + d.cells.map(c => bits(c, 4)).join(''))
  + (save ? pack(d.done.join('')) : '')

// One dot-separated group per row.
export const decompile = d => d.w + 'x' + d.h + '.' + d.pal.join('')
  + d.cells.map((c, i) => (i % d.w ? '' : '.') + c.toString(16)).join('')

// Returns the drawing, or null when the link is broken or cut.
export const parse = s => {
  let w, h, pal, cells, done
  const m = /^(\d+)x(\d+)\.([\da-f]+)\.([\da-f.]+)$/i.exec(s)
  if (m) {
    w = +m[1]
    h = +m[2]
    pal = m[3].length % 3 ? [] : m[3].toLowerCase().match(/.../g)
    cells = [...m[4].replace(/\./g, '')].map(c => parseInt(c, 16))
    done = cells.map(() => 0)
  } else {
    if (/[^\w-]/.test(s)) return null
    const b = s.replace(/./g, c => bits(B64.indexOf(c), 6))
    let p = 0
    const read = k => parseInt(b.slice(p, p += k), 2)
    w = read(6) + 1
    h = read(6) + 1
    const n = read(4) + 1
    const size = Math.ceil((16 + 12 * n + 4 * w * h) / 6)
    // Only two lengths are valid: the drawing alone, or the drawing plus progress.
    if (s.length != size && s.length != size + Math.ceil(w * h / 6)) return null
    pal = Array.from({ length: n }, () => (read(12) | 4096).toString(16).slice(1))
    cells = Array.from({ length: w * h }, () => read(4))
    p = size * 6
    done = cells.map(() => s.length > size ? read(1) : 0)
  }
  return w > 0 && w < 65 && h > 0 && h < 65 && pal.length && pal.length < 17
    && cells.length == w * h && cells.every(c => c < pal.length)
    ? { w, h, pal, cells, done } : null
}
