// The painting rules. A game is a drawing (link.js) plus painted: the color shown
// in each cell, or -1 while it is still blank.

// Returns 1 when right (the cell locks), 0 when wrong (the color stays, the number
// stays, and the error sounds every time), -1 when the cell was already locked.
export const paint = (g, i, color) => {
  if (g.done[i]) return -1
  g.painted[i] = color
  return g.done[i] = +(color == g.cells[i])
}

export const complete = g => g.done.every(d => d)
