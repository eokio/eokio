import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { activity } from './activity.mjs'
import { dateOf, dayOf } from './calendar.mjs'
import { replay, resume, next, seed } from './life.mjs'
import { paint } from './paint.mjs'

const get = (name) => readFileSync(new URL(name, import.meta.url), 'utf8')
const saved = JSON.parse(get('world.json'))
const end = dayOf(saved.through)
const states = replay(saved.counts, end)

test('the picture and save replay from account creation', () => {
  assert.equal(dateOf(1), '2023-08-08')
  assert.equal(dateOf(dayOf('2024-02-29')), '2024-02-29')
  assert.deepEqual(states.at(-1), saved.state)
  assert.equal(paint(saved.state) + '\n', get('grove.svg'))
  assert.deepEqual(states[1243].years, [273, 59, 262])
  assert.equal(states[1243].commits, 697)
})

test('a missed year catches up once and cannot go backwards', () => {
  const d = end - 366
  const entries = Object.entries(saved.counts)
  const before = Object.fromEntries(entries.filter(([date]) => dayOf(date) <= d))
  const gap = Object.fromEntries(entries.filter(([date]) => dayOf(date) > d))
  const checkpoint = { version: 1, through: dateOf(d), counts: before, state: states[d] }
  assert.deepEqual(resume(JSON.parse(JSON.stringify(checkpoint)), gap, end), saved)
  assert.deepEqual(resume(saved, {}, end), saved)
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
