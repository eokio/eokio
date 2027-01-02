import { readFileSync, writeFileSync, renameSync } from 'node:fs'
import { pack, restore } from './snapshot.mjs'
import { activity } from './activity.mjs'
import { lastDay } from './calendar.mjs'
import { resume } from './life.mjs'
import { paint } from './paint.mjs'
import { describe } from './signature.mjs'

const file = (name) => new URL(name, import.meta.url)
const end = lastDay()
const save = restore(JSON.parse(readFileSync(file('world.json'), 'utf8')), end)
const updated = pack(resume(save, activity(save.state.day + 1, end), end))
const svg = paint(updated.state)
if (/NaN|undefined|Infinity/.test(svg)) throw Error('Invalid SVG')
const output = {
  'world.json': JSON.stringify(updated, null, 2) + '\n',
  'grove.svg': svg + '\n',
  '../README.md': describe(readFileSync(file('../README.md'), 'utf8'), updated.state),
}
for (const [name, content] of Object.entries(output)) writeFileSync(file(name + '.tmp'), content)
for (const name of Object.keys(output)) renameSync(file(name + '.tmp'), file(name))
console.log('Grove saved through ' + updated.through)
