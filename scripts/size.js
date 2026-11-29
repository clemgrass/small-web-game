// Measures the two figures: raw dist/index.html and its zip. Fails over 13,312 bytes.
import { statSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const LIMIT = 13312
const FILE = 'dist/index.html'
const ZIP = 'game.zip'

rmSync(ZIP, { force: true })
execFileSync('zip', ['-9', '-X', '-j', '-q', ZIP, FILE])
const raw = statSync(FILE).size
const zip = statSync(ZIP).size
console.log(`raw ${raw} B | zip ${zip} / ${LIMIT} B (${(zip / LIMIT * 100).toFixed(1)}%) | free ${LIMIT - zip} B`)
if (zip > LIMIT) {
  console.error(`zip is ${zip - LIMIT} B over the limit`)
  process.exit(1)
}
