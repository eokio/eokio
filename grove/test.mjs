import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { activity } from './activity.mjs'
import { dateOf, dayOf } from './calendar.mjs'
import { replay, resume, next, seed, rebuild } from './life.mjs'
import { pack, restore } from './snapshot.mjs'
import { constellation, comet } from './celestial.mjs'
import { canvas } from './pixel.mjs'
import { paint } from './paint.mjs'
import { statue } from './keeper.mjs'
import { describe, signature } from './signature.mjs'

const get = (name) => readFileSync(new URL(name, import.meta.url), 'utf8')
const saved = JSON.parse(get('world.json'))
const end = dayOf(saved.through)
const states = replay(saved.counts, 1243)

test('the picture and save replay from account creation', () => {
  assert.equal(dateOf(1), '2023-08-08')
  assert.equal(dateOf(dayOf('2024-02-29')), '2024-02-29')
  assert.deepEqual(rebuild(saved.counts, end), saved.state)
  assert.deepEqual(pack(saved), saved)
  assert.equal(paint(saved.state) + '\n', get('grove.svg'))
  assert.deepEqual(states[1243].years, [273, 59, 262])
  assert.equal(states[1243].commits, 697)
})

test('the Keeper ages on Home Island and the crystal only lights up on active days', () => {
  const s = states[1243]
  assert.match(paint(s, null), /id="keeper-stone"/)
  assert.doesNotMatch(paint(s, s.sea.islands[0]), /id="keeper-stone"/)
  const stone = (changes) => statue({ ...states[1], ...changes }, true)
  assert.doesNotMatch(stone({ today: 0 }), /class="keeper-light"/)
  assert.match(stone({ today: 1 }), /class="keeper-light"/)
  assert.notEqual(stone({ today: 1 }), stone({ today: 82 }))
  assert.notEqual(stone({ dry: 89 }), stone({ dry: 90 }))
  assert.notEqual(stone({ revivals: 1 }), stone({ revivals: 2 }))
  assert.notEqual(stone({ years: [] }), stone({ years: [273] }))
  const pedestal = (commits) => stone({ commits }).split('<g id="engraving"')[0]
  assert.equal(pedestal(0), pedestal(99))
  for (const n of [100, 1000, 10000]) {
    assert.notEqual(pedestal(n), pedestal(n - 1))
    assert.notEqual(pedestal(n), pedestal(0))
  }
})

test('the profile shows the total on every island and dates gains to the saved UTC day', () => {
  const quiet = paint(states[1243])
  assert.match(quiet, /697<\/tspan> commits/)
  assert.match(quiet, /id="engraving" aria-label="697 commits"/)
  assert.doesNotMatch(quiet, />\+0| · Jan 1/)
  const active = states[978]
  for (const view of [null, ...active.sea.islands]) {
    const art = paint(active, view)
    assert.match(art, /480<\/tspan> commits/)
    assert.match(art, /\+82 · Apr 11/)
    assert.equal(art.match(/Explore Grove/g).length, 1)
    assert.equal(art.includes('id="engraving"'), !view)
  }
  assert.match(signature({ ...active, commits: 1, today: 1 }, false), /1<\/tspan> commit</)
  assert.match(signature({ ...active, commits: 12345678 }, true), /12,345,678/)
})

test('the daily image description tracks the picture without rewriting other content', () => {
  const readme = get('../README.md')
  assert.equal(describe(readme, saved.state), readme)
  const extra = '<img src="another.svg" alt="Keep me">'
  const active = describe(extra + readme, states[978])
  assert.ok(active.startsWith(extra))
  assert.match(active, /480 public commits through 2026-04-11, including 82 that day/)
  assert.equal(describe(active, saved.state), extra + readme)
  assert.throws(() => describe(extra, saved.state), /Missing Grove/)
})

test('a missed year catches up once and cannot go backwards', () => {
  const d = end - 366
  const entries = Object.entries(saved.counts)
  const before = Object.fromEntries(entries.filter(([date]) => dayOf(date) <= d))
  const gap = Object.fromEntries(entries.filter(([date]) => dayOf(date) > d))
  const checkpoint = { version: 2, through: dateOf(d), counts: before, state: rebuild(before, d) }
  assert.deepEqual(pack(resume(JSON.parse(JSON.stringify(checkpoint)), gap, end)), saved)
  assert.deepEqual(pack(resume(saved, {}, end)), saved)
  assert.throws(() => resume(saved, {}, end - 1))
})

test('only public owned contributions feed the island, excluding the profile', () => {
  const calls = []
  const record = (nameWithOwner, isPrivate = false) => ({
    repository: { nameWithOwner, isPrivate },
    contributions: {
      pageInfo: { hasNextPage: false },
      nodes: [{ occurredAt: dateOf(89) + 'T00:00:00Z', commitCount: 3 }],
    },
  })
  const rows = [
    record('eokio/a'),
    record('eokio/b'),
    record('eokio/eokio'),
    record('eokio/c', true),
    record('other/d'),
  ]
  function read(start, finish) {
    calls.push([start, finish])
    return { createdAt: dateOf(1), contributionsCollection: { commitContributionsByRepository: rows } }
  }
  assert.deepEqual(activity(1, 91, read), { [dateOf(89)]: 6 })
  assert.deepEqual(calls, [
    [dateOf(1), dateOf(89)],
    [dateOf(90), dateOf(91)],
  ])
  rows[0].contributions.pageInfo.hasNextPage = true
  assert.throws(() => activity(1, 91, read))
  assert.throws(() =>
    activity(1, 91, () => {
      throw Error('offline')
    }),
  )
})

test('ruins, annual totals and returning rabbits survive dormancy', () => {
  const arch = states[states[1243].events.arch]
  assert.equal(arch.dry, 180)
  assert.equal(arch.awake, 0)
  assert.equal(arch.water, 0)
  let s = arch
  for (let i = 0; i < 3650; i++) s = next(s, i < 3600 ? 0 : 10)
  assert.ok(s.awake > 0)
  assert.equal(s.events.arch, arch.day)
  assert.equal(s.years.length, arch.years.length + 10)
  assert.equal(s.commits, s.annual + s.years.reduce((a, b) => a + b, 0))
  assert.doesNotMatch(paint(s), /NaN|undefined|Infinity|<script/)
})

test('the same volume on different dates grows different islands', () => {
  let early = seed(),
    late = seed()
  for (let i = 0; i < 500; i++) {
    early = next(early, i < 50 ? 8 : 0)
    late = next(late, i >= 450 ? 8 : 0)
  }
  assert.equal(early.commits, late.commits)
  assert.ok(late.awake > early.awake)
  assert.ok(early.events.arch)
  assert.notEqual(paint(early), paint(late))
})

test('the artwork follows the saved milestones and weather without changing history', () => {
  const latest = states[1243]
  const arch = states[latest.events.arch]
  const original = structuredClone(latest)
  const seedling = paint(states[1])
  const wet = paint(latest)
  const night = paint(arch)
  assert.doesNotMatch(seedling, /class="mill"|class="hop"/)
  assert.match(wet, /class="mill"/)
  assert.match(wet, /class="flow"/)
  assert.equal(wet.match(/class="hop"/g).length, latest.awake)
  assert.equal(wet.match(/class="pulse"/g).length, latest.years.length)
  assert.doesNotMatch(night, /class="flow"|class="hop"/)
  assert.match(night, /class="hover"/)
  assert.match(paint(states[latest.events.rain]), /class="rain"/)
  for (const svg of [wet, night, seedling, paint(next(latest, 0, 1000000))]) {
    assert.doesNotMatch(svg, /NaN|undefined|Infinity|<script|<image|<foreignObject|href=/)
    assert.match(svg, /prefers-reduced-motion/)
  }
  assert.deepEqual(latest, original)
})

test('original saves upgrade without losing history and damaged saves stop', () => {
  const { sea, ...legacy } = states[1243]
  const counts = Object.fromEntries(Object.entries(saved.counts).filter(([d]) => dayOf(d) <= 1243))
  const original = { version: 1, through: dateOf(1243), counts, state: legacy }
  const migrated = restore(original, 1243)
  assert.equal(migrated.version, 2)
  assert.deepEqual(migrated.state.sea, sea)
  assert.deepEqual(migrated.state, states[1243])
  assert.deepEqual(restore(JSON.parse(JSON.stringify(migrated)), 1243), migrated)
  assert.throws(() => restore({ ...original, state: { ...legacy, commits: 0 } }, 1243))
  assert.throws(() => restore({ ...migrated, counts: {} }, 1243))
  assert.throws(() => restore({ ...migrated, state: { ...migrated.state, water: 0 } }, 1243))
  assert.throws(() => restore({ ...migrated, version: 3 }, 1243))
  assert.throws(() => resume(migrated, { [dateOf(1243)]: 1 }, 1244))
})

test('all islands are accounted for after a millennium, including a long absence', () => {
  const start = states[1243]
  for (const quiet of [false, true]) {
    let s = start
    let century
    for (let i = 1; i <= 365242; i++) {
      s = next(s, !quiet && i % 365 < 174 && i % 5 === 0 ? 5 : 0)
      if (i === 36524) century = s
      if (i % 365 === 0) {
        const { born, lost, joined, islands } = s.sea
        assert.equal(born, lost + joined + islands.length)
        assert.equal(new Set(islands.map((a) => a.id)).size, islands.length)
        assert.ok(
          islands.every(
            (a) => a.mass > 0 && a.herd >= 0 && a.water >= 0 && a.water <= 100 && a.parent < a.id,
          ),
        )
      }
    }
    assert.equal(s.years.length, start.years.length + 1000)
    assert.equal(s.sea.islands.length, s.sea.born - s.sea.lost - s.sea.joined)
    assert.ok(s.sea.born > century.sea.born && s.sea.lost > century.sea.lost)
    assert.notEqual(s.sea.ancestry, century.sea.ancestry)
    if (quiet) assert.equal(s.commits, start.commits)
    else assert.ok(s.sea.ruins > century.sea.ruins && s.sea.migrants > century.sea.migrants)
    const reread = JSON.parse(JSON.stringify(s))
    assert.deepEqual(next(s, 3), next(reread, 3))
    assert.notEqual(paint(s), paint(century))
  }
})

test('different habitats render from the same snapshot without modifying it', () => {
  const s = states[1243]
  const before = structuredClone(s)
  const pictures = s.sea.islands.map((a) => paint(s, a))
  assert.ok(pictures.length > 1)
  assert.equal(new Set(pictures).size, pictures.length)
  assert.match(paint(s), /class="pod"/)
  for (const svg of pictures) {
    assert.match(svg, /prefers-reduced-motion/)
    assert.doesNotMatch(svg, /undefined|NaN|Infinity|<script|<image|<foreignObject|href=/)
  }
  assert.deepEqual(s, before)
})

test('pixel runs join only across identical spans and layers clear their own ink', () => {
  const p = canvas({ left: -3, top: -2, width: 6, height: 6 })
  p.rect(-4, -3, 7, 7, 'ffcc00')
  p.rect(-2, 0, 3, 2, '225577')
  const svg = p.layer()
  assert.match(svg, /M-3 -2h6v2H-3ZM-3 0h1v2H-3ZM1 0h2v2H1ZM-3 2h6v2H-3Z/)
  assert.match(svg, /M-2 0h3v2H-2Z/)
  p.oval(-4, -2, 1, 0, 'ffffff')
  assert.match(p.layer(), /M-3 -2h1v1H-3Z/)
  assert.doesNotMatch(p.layer(), /<path/)
})

test('comets track activity on every island and old stars gather in groups of seven', () => {
  const s = states[978]
  for (const isle of [null, ...s.sea.islands]) {
    assert.match(paint(s, isle), /id="comet"/)
    assert.doesNotMatch(paint({ ...s, today: 0 }, isle), /id="comet"/)
  }
  assert.notEqual(comet(1), comet(82))
  const stars = (n) => (constellation(n, true).match(/<circle/g) ?? []).length
  assert.equal(stars(0), 0)
  assert.equal(stars(6), 6)
  assert.equal(stars(7), 1)
  assert.equal(stars(7 ** 5 + 2), 3)
  assert.notEqual(constellation(7, true), constellation(49, true))
})
