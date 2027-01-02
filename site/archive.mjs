import { dateOf, dayOf } from '../grove/calendar.mjs'
import { focus } from '../grove/sea.mjs'

const names = [
  'Home Island',
  'Firwatch',
  'Hushwood',
  'Northwind',
  'Evermist',
  'Lamplight',
  'Rosefall',
  'Nightglass',
]
export function name(id) {
  return names[id] ?? `Isle ${id}`
}

export function frame(book, day) {
  const [today, water, wood, leaves, fruit, rabbits, awake, dry, revivals, year, whale, commits] =
    book.days[day]
  const [ancestry, islands, lost, joined] = book.weeks[Math.floor(day / 7)]
  const events = Object.fromEntries(Object.entries(book.events).filter(([, d]) => d <= day))
  const years = book.years.slice(Math.max(0, year - 10), year)
  return {
    day,
    today,
    commits,
    water,
    wood,
    leaves,
    fruit,
    rabbits,
    awake,
    dry,
    revivals,
    events,
    years,
    aurora: 0,
    sea: { ancestry, islands, whale, lost, joined },
  }
}

export function locate(book, search) {
  const params = new URLSearchParams(search)
  const stamp = params.get('date')
  const n = dayOf(stamp)
  const day = n >= 1 && n < book.days.length && dateOf(n) === stamp ? n : book.days.length - 1
  const place = params.get('island')
  if (!place) return { day, id: focus(frame(book, day))?.id ?? 0 }
  const id = Number(place)
  const isle = book.isles[id]
  if (!Number.isSafeInteger(id) || !isle || day < isle.born) return { day, id: 0 }
  return { day: Math.min(day, isle.until ?? day), id }
}

export function link(day, id) {
  return `?date=${dateOf(day)}&island=${id || 'home'}`
}
