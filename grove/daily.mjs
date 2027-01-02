import { readFileSync, writeFileSync, renameSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { activity } from './activity.mjs'
import { lastDay, dateOf, dayOf } from './calendar.mjs'
import { replay, resume } from './life.mjs'
import { paint } from './paint.mjs'

const file = (name) => new URL(name, import.meta.url)
const save = JSON.parse(readFileSync(file('world.json'), 'utf8'))
const from = dayOf(save.through)
if (from < 1 || from > lastDay() || dateOf(from) !== save.through) throw Error('Invalid save date')
for (const [date, commits] of Object.entries(save.counts)) {
  if (!(
    dateOf(dayOf(date)) === date &&
    dayOf(date) >= 1 &&
    dayOf(date) <= from &&
    Number.isSafeInteger(commits) &&
    commits > 0
  ))
    throw Error('Invalid history')
}
if (!isDeepStrictEqual(replay(save.counts, from).at(-1), save.state))
  throw Error('Save does not match recorded history')
const end = lastDay()
const updated = resume(save, activity(from + 1, end), end)
const svg = paint(updated.state)
if (/NaN|undefined|Infinity/.test(svg)) throw Error('Invalid SVG')
const output = { 'world.json': JSON.stringify(updated, null, 2) + '\n', 'grove.svg': svg + '\n' }
for (const [name, content] of Object.entries(output)) writeFileSync(file(name + '.tmp'), content)
for (const name of Object.keys(output)) renameSync(file(name + '.tmp'), file(name))
console.log('Grove saved through ' + updated.through)
