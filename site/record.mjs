import assert from 'node:assert/strict'
import { dateOf, lastDay } from '../grove/calendar.mjs'
import { seed, next } from '../grove/life.mjs'
import { restore } from '../grove/snapshot.mjs'
import { name } from './archive.mjs'

const milestones = {
  rain: 'The first commit brought rain',
  cottage: 'A cottage appeared beneath the tree',
  burrow: 'The first rabbit made a burrow',
  west: 'The settlement spread west',
  ruins: 'Ninety dry days left ruins behind',
  return: 'Water returned to the grove',
  mill: 'The windmill rose on the eastern isle',
  arch: 'Half a year of drought left a stone arch',
  spring: 'A new spring opened',
  observatory: 'The observatory opened its doors',
}

export function record(save) {
  const { counts, state } = restore(save, lastDay())
  const days = [null]
  const weeks = [[0, []]]
  const isles = [{ born: 1 }]
  const stories = []
  let s = seed()
  for (let day = 1; day <= state.day; day++) {
    const prev = s
    const note = (title, id = 0, visit = day) => stories.push({ day, title, id, visit })
    s = next(s, counts[dateOf(day)] ?? 0, 0, (id, into) => {
      Object.assign(isles[id], { until: day - 1, into })
      note(
        into ? `${name(id)} joined ${name(into)}` : `${name(id)} slipped below the clouds`,
        id,
        day - 1,
      )
    })
    if (day === 1) note('The first day of the grove')
    for (const [key, date] of Object.entries(s.events)) if (date === day) note(milestones[key])
    if (s.years.length > prev.years.length)
      note(`Year ${s.years.length} ended with ${s.years.at(-1)} commits`)
    if (s.sea.whale > prev.sea.whale) note('A sky whale crossed the grove')
    if (day % 7 === 0) {
      weeks.push([s.sea.ancestry, s.sea.islands])
      for (const a of s.sea.islands) {
        if (day !== a.born) continue
        isles[a.id] = { born: day }
        note(`${name(a.id)} rose above the clouds`, a.id)
      }
    }
    days.push([
      s.today,
      s.water,
      s.wood,
      s.leaves,
      s.fruit,
      s.rabbits,
      s.awake,
      s.dry,
      s.revivals,
      s.years.length,
      s.sea.whale,
    ])
  }
  assert.deepEqual(s, state)
  return { days, weeks, isles, stories: stories.reverse(), events: s.events, years: s.years }
}
