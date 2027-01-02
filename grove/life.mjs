import { ocean, tide } from './sea.mjs'
import { dateOf, dayOf } from './calendar.mjs'

const cap = (n, max = 100) => Math.min(max, Math.max(0, Math.round(n * 100) / 100))
export function seed() {
  return {
    day: 0,
    sea: ocean(),
    commits: 0,
    today: 0,
    years: [],
    annual: 0,
    water: 40,
    wood: 0,
    leaves: 10,
    fruit: 0,
    rabbits: 0,
    awake: 0,
    dry: 0,
    droughts: 0,
    longest: 0,
    revivals: 0,
    aurora: 0,
    events: {},
  }
}
const leapDays = (year) => Math.floor(year / 4) - Math.floor(year / 100) + Math.floor(year / 400)
const anniversary = (years) => 1 + years * 365 + leapDays(2023 + years) - leapDays(2023)
export function next(prev, commits, tokens = 0, onDeparture) {
  const s = { ...prev, day: prev.day + 1, events: { ...prev.events } }
  const mark = (key) => (s.events[key] ??= s.day)
  if (s.day === anniversary(s.years.length + 1)) {
    s.years = [...s.years, s.annual]
    s.annual = 0
  }
  s.today = commits
  s.annual += commits
  s.commits += commits
  const rain = (commits ? 7 + 6 * Math.sqrt(commits) : 0) + 62 * Math.sqrt(tokens / 1000000)
  s.aurora = tokens ? 60 : Math.max(0, s.aurora - 1)
  s.water = cap(s.water + rain - 0.53 - 0.012 * s.leaves - 0.05 * s.awake)
  s.dry = s.water ? 0 : s.dry + 1
  s.longest = Math.max(s.longest, s.dry)
  if (s.dry === 90) {
    s.droughts++
    if (s.events.west) mark('ruins')
  }
  if (s.events.ruins && s.dry >= 180) mark('arch')
  if (prev.dry >= 90 && s.water) {
    s.revivals++
    mark('return')
  }
  if (commits) mark('rain')
  s.leaves = cap(s.leaves + (s.water > 18 ? 2.6 : s.water ? 0.1 : -1.5) - s.awake * 0.055)
  s.wood = cap(s.wood + Math.min(1, s.water / 12) * (0.17 + 0.002 * s.leaves) + rain * 0.095, 240)
  s.fruit = cap(s.fruit + s.leaves * s.water * Math.min(1, s.wood / 28) * 0.00019 - 0.13 * s.awake, 34)
  if (s.fruit > 8 && s.awake < s.rabbits) s.awake++
  if (!s.fruit && s.awake) s.awake--
  if (s.fruit > 19 && s.rabbits < 10) {
    s.fruit -= 12
    s.rabbits++
    s.awake++
    mark('burrow')
  }
  if (s.wood >= 16) mark('cottage')
  if (s.wood >= 40 && s.commits >= 85) mark('west')
  if (s.events.west && s.commits >= 240 && s.day >= 300) mark('mill')
  if (s.events.mill && s.commits >= 500 && s.day >= 730) mark('spring')
  if (s.events.spring && s.commits >= 1000 && s.day >= 1460) mark('observatory')
  s.sea = tide(prev.sea, s, onDeparture)
  return s
}

export function replay(counts, end) {
  const states = [seed()]
  for (let i = 1; i <= end; i++) states.push(next(states.at(-1), counts[dateOf(i)] ?? 0))
  return states
}

export function rebuild(counts, end) {
  let state = seed()
  for (let d = 1; d <= end; d++) state = next(state, counts[dateOf(d)] ?? 0)
  return state
}

export function resume(save, counts, end) {
  const from = dayOf(save.through)
  if (save.version !== 2 || !Number.isInteger(from) || from < 1 || from !== save.state.day || end < from)
    throw Error('Invalid date or save version')
  for (const [date, value] of Object.entries(counts)) {
    const day = dayOf(date)
    if (!(day > from && day <= end && dateOf(day) === date && Number.isSafeInteger(value) && value > 0))
      throw Error('Invalid update range or count')
  }
  let state = save.state
  for (let d = from + 1; d <= end; d++) state = next(state, counts[dateOf(d)] ?? 0)
  return { version: 2, through: dateOf(end), counts: { ...save.counts, ...counts }, state }
}
