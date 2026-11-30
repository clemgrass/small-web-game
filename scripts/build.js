// Builds dist/index.html: joins the src modules in ORDER, strips import/export,
// minifies with terser and inlines the result into src/index.html.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { Script } from 'node:vm'
import { minify } from 'terser'

// A file must come after every file it uses while loading.
const ORDER = ['link', 'rules', 'save', 'edit', 'note', 'sound', 'grid', 'main']

const js = ORDER.map(name => readFileSync(`src/${name}.js`, 'utf8')
  .replace(/^import\b[\s\S]*?from\s*['"][^'"]+['"];?/gm, '')
  .replace(/^export /gm, '')).join('\n')

// Compiling the joined files catches a top-level name declared in two of them,
// which the tests cannot see: they load each module on its own.
new Script(js)

// `let` is two bytes shorter than `const`, 45 times over, and terser cannot make the
// swap. It changes nothing while no code reassigns a const, which would already throw.
// The swap must not touch a string or a regex: the build stops if one says "const".
if (/(['"`/])[^'"`/\n]*\bconst\b[^'"`/\n]*\1/.test(js.replace(/\/\/.*$/gm, ''))) {
  throw new Error('a string or regex contains "const": the const → let swap would change it')
}
const code0 = js.replace(/\bconst\b/g, 'let')

const { code } = await minify(code0, {
  module: true,
  ecma: 2015,
  compress: { passes: 3 },
  // ASCII only: the page declares no charset, so a non-ASCII byte could be misread.
  format: { comments: false, ascii_only: true },
})
if (code.includes('</script')) throw new Error('minified code contains </script')

const page = readFileSync('src/index.html', 'utf8').trim()
if (!page.includes('<script></script>')) throw new Error('src/index.html needs <script></script>')

mkdirSync('dist', { recursive: true })
// A function, not a string: a string replacement would expand `$&` and friends inside the code.
writeFileSync('dist/index.html', page.replace('<script></script>', () => `<script>${code}</script>`))
