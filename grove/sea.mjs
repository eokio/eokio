export const habitats = ['Orchard', 'Pines', 'Lantern caps', 'Quartz']
export const seasons = ['Bloom', 'Sun', 'Harvest', 'Frost']

export function ocean() {
  return {
    ancestry: 0,
    wind: 1861,
    silt: 0,
    born: 0,
    lost: 0,
    joined: 0,
    migrants: 0,
    ruins: 0,
    islands: [],
    whale: 0,
  }
}

function spawn(sea, day) {
  const parent = sea.islands.filter((a) => a.life >= 30).at(-1)
  const gene = (sea.wind ^ sea.ancestry) >>> 0
  const type = parent && gene % 3 === 0 ? parent.type : (gene >>> 7) % 4
  sea.islands.push({
    id: ++sea.born,
    parent: parent?.id ?? 0,
    born: day,
    gene,
    type,
    speed: 4 + (gene % 8),
    x: 0,
    mass: 27 + ((gene >>> 9) % 20),
    water: parent ? Math.floor(parent.water / 2) : 18,
    life: parent ? Math.floor(parent.life / 3) : 5,
    herd: 0,
    house: 0,
    scar: 0,
    wear: 0,
  })
}

function weather(a, s, wind) {
  const age = s.day - a.born
  const mist = (wind + a.gene) % 13
  const rain = Math.min(30, Math.ceil(s.water / 8) + Math.min(s.today * 3, 16))
  a.x += a.speed
  a.water = Math.max(
    0,
    Math.min(100, a.water + rain + mist - 11 + Number(season(s.day) === 0 && s.dry >= 365) * 6),
  )
  const humid = a.water > 12 + a.type * 3
  const change = humid ? 3 : mist > 9 ? 1 : -2
  a.life = Math.max(0, Math.min(100, a.life + change - Math.floor(a.herd / 6)))
  if (a.life >= 40 && a.herd * 9 < a.life && mist < 5) a.herd++
  if (a.life < 20 && a.herd) a.herd--
  if (a.herd >= 3) a.house = Math.min(60, a.house + 3)
  else if (a.house) a.house = Math.max(0, a.house - 3)
  if (a.house) {
    a.wear += 1 + Number(rain >= 19) * 3
    if (a.wear > 110 + (a.gene % 29)) {
      a.wear = 0
      a.house = 0
    }
  }
  if (age < 364) a.mass = Math.min(180, a.mass + (humid ? 2 : 1))
  else if (age > 735 || a.life < 8) a.mass -= 1 + Number(a.life === 0)
}

export function tide(previous, s, onDeparture) {
  const wind = (Math.imul(previous.wind, 1664525) + 1013904223 + s.today) >>> 0
  const sea = { ...previous, wind, whale: Math.max(0, previous.whale - 1) }
  sea.silt += 1 + Math.min(12, s.today) + Number(s.fruit > 8) + Number(s.water > 75)
  if (s.day % 7 !== 0) return sea
  const active = []
  for (const a of previous.islands) {
    const b = { ...a }
    weather(b, s, wind)
    if (a.house > 0 && !b.house) {
      b.scar++
      sea.ruins++
    }
    if (b.mass <= 0) {
      sea.lost++
      onDeparture?.(a.id, null)
      sea.ancestry = (Math.imul(sea.ancestry, 31) + b.gene + b.scar + b.born) >>> 0
      sea.silt += 17
      continue
    }
    const ahead = active.at(-1)
    if (ahead && ahead.x - b.x < 9) {
      ahead.mass = Math.min(155, ahead.mass + Math.ceil(b.mass / 3))
      ahead.herd += b.herd
      ahead.water = Math.max(ahead.water, b.water)
      if (b.life > ahead.life) ahead.type = b.type
      ahead.life = Math.max(ahead.life, b.life)
      ahead.scar += b.scar
      ahead.gene = (Math.imul(ahead.gene, 31) + b.gene) >>> 0
      if (b.house) {
        ahead.scar++
        sea.ruins++
      }
      sea.joined++
      onDeparture?.(a.id, ahead.id)
    } else active.push(b)
  }
  sea.islands = active
  if (sea.silt >= 285) {
    sea.silt -= 285
    spawn(sea, s.day)
  }
  if (active.length && s.awake > 4 && s.fruit >= 6 && sea.silt >= 10) {
    const landing = active.find((a) => a.life >= 15 && a.herd === 0)
    if (landing) {
      landing.herd = 2
      sea.migrants += 2
      sea.silt -= 10
    }
  }
  if (active.length >= 2 && (wind % 37 === 0 || (s.day + 27) % 364 === 174)) sea.whale = 7
  return sea
}

export function season(day) {
  return Math.floor(((day + 27) % 364) / 91)
}
export function focus(s) {
  const islands = s.sea.islands
  const visits = Math.floor(s.day / 6)
  if (islands.length < 2 || visits % 4 !== 2 || Object.values(s.events).includes(s.day) || s.sea.whale)
    return null
  return islands[Math.floor(visits / 4) % islands.length]
}
