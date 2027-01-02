import { build } from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { paint } from '../grove/paint.mjs'
import { frame } from './archive.mjs'
import { record } from './record.mjs'

const file = (path) => new URL(path, import.meta.url)
const read = (path) => readFile(file(path), 'utf8')
const book = record(JSON.parse(await read('../grove/world.json')))
assert.equal(paint(frame(book, book.days.length - 1)), (await read('../grove/grove.svg')).trim())
async function bundle(entry, globalName) {
  const result = await build({
    entryPoints: [file(entry).pathname],
    globalName,
    bundle: true,
    minify: true,
    write: false,
    legalComments: 'none',
    format: 'iife',
  })
  return result.outputFiles[0].text.replaceAll('</script', '<\\/script')
}
const inline = {
  style: await read('style.css'),
  book: JSON.stringify(book).replaceAll('<', '\\u003c'),
  painter: await bundle('render.mjs', 'grovePainter'),
  script: await bundle('app.mjs'),
}
const html = (await read('index.html')).replace(/@@(\w+)@@/g, (_, key) => inline[key])
await mkdir(file('dist'), { recursive: true })
await writeFile(file('dist/index.html'), html)
console.log(
  `Built ${book.days.length - 1} days, ${book.stories.length} entries, ${Buffer.byteLength(html)} bytes`,
)
