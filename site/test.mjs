import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dateOf } from '../grove/calendar.mjs'
import { replay, next, seed } from '../grove/life.mjs'
import { focus } from '../grove/sea.mjs'
import { paint } from '../grove/paint.mjs'
import { record } from './record.mjs'
import { position, totals } from './keeper.mjs'
import { frame, locate, link } from './archive.mjs'
import { render } from './render.mjs'
import { density, windowAt } from './timeline.mjs'
import { viewport } from './viewport.mjs'

const save = JSON.parse(readFileSync(new URL('../grove/world.json', import.meta.url)))
const book = record(save)
const end = save.state.day
const states = replay(save.counts, end)

test('each day and island matches the simulation and survives a link round trip', () => {
  assert.equal(book.days.length, end + 1)
  for (let d = 1; d <= end; d++) {
    const s = frame(book, d)
    const original = states[d]
    for (const field of Object.keys(s)) {
      if (field !== 'sea' && field !== 'years') assert.deepEqual(s[field], original[field])
    }
    assert.deepEqual(s.sea.islands, original.sea.islands)
    assert.equal(s.sea.whale, original.sea.whale)
    assert.equal(s.sea.ancestry, original.sea.ancestry)
    assert.equal(s.sea.lost, original.sea.lost)
    assert.equal(s.sea.joined, original.sea.joined)
    assert.deepEqual(s.years, original.years.slice(-10))
    assert.deepEqual(focus(s), focus(original))
    for (const id of [0, ...s.sea.islands.map((a) => a.id)]) {
      assert.deepEqual(locate(book, link(d, id)), { day: d, id })
    }
  }
})

test('Keeper totals follow the selected UTC day and reset only the calendar year', () => {
  let commits = 0
  let active = 0
  let annual = 0
  for (let day = 1; day <= end; day++) {
    const stamp = dateOf(day)
    const today = save.counts[stamp] ?? 0
    if (stamp.endsWith('-01-01')) annual = 0
    annual += today
    commits += today
    if (today) active++
    assert.deepEqual(totals(book, day), { today, year: stamp.slice(0, 4), annual, commits, active })
  }
})

test('Keeper memories combine records and carvings on the same day', () => {
  const days = book.memories.map((m) => m.day)
  assert.equal(days.at(-1), 1)
  assert.ok(days.every((d, i) => !i || d < days[i - 1]))
  const moments = (day) => book.memories.find((m) => m.day === day).moments
  assert.match(moments(254)[0], /cracked/)
  assert.match(moments(264)[0], /flower/)
  assert.deepEqual(moments(978), ['New daily record · 82 commits', 'A new carving · 400 commits'])
})

test('each island enters the sky on the day after its final visit', () => {
  const stars = book.memories.flatMap(({ day, moments }) =>
    moments.filter((m) => m.startsWith('A star rose')).map(() => day),
  )
  const departures = book.isles.filter((a) => a.until).map((a) => a.until + 1)
  assert.deepEqual(stars, departures.sort((a, b) => b - a))
  assert.doesNotMatch(paint(frame(book, stars.at(-1) - 1), null), /id="constellation"/)
  assert.match(paint(frame(book, stars.at(-1)), null), /id="constellation"/)
})

test('the landing artwork matches the profile and malformed dates stay in the archive', () => {
  assert.deepEqual(locate(book, ''), { day: end, id: focus(save.state)?.id ?? 0 })
  assert.equal(
    paint(frame(book, end)),
    readFileSync(new URL('../grove/grove.svg', import.meta.url), 'utf8').trim(),
  )
  for (const date of ['bad', '2024-02-31', '2018-02-01', dateOf(end + 1)]) {
    assert.deepEqual(locate(book, '?date=' + date + '&island=bad'), { day: end, id: 0 })
  }
  assert.deepEqual(locate(book, link(1, 1)), { day: 1, id: 0 })
  assert.throws(() => record({ ...save, checksum: 'wrong' }), /Damaged/)
})

test('chronicles and the last known positions of vanished islands are visitable', () => {
  for (const a of book.stories) {
    assert.ok(a.title)
    assert.ok(a.visit <= a.day && a.day <= end)
    assert.deepEqual(locate(book, link(a.visit, a.id)), { day: a.visit, id: a.id })
  }
  const gone = book.isles.filter((a) => a.until)
  assert.equal(gone.length, save.state.sea.joined + save.state.sea.lost)
  for (const a of gone) {
    const id = book.isles.indexOf(a)
    const after = states[a.until + 1].sea.islands
    assert.ok(states[a.until].sea.islands.some((i) => i.id === id))
    assert.ok(!after.some((i) => i.id === id))
    if (a.into) assert.ok(after.some((i) => i.id === a.into))
    assert.deepEqual(locate(book, link(end, id)), { day: a.until, id })
  }
})

test('island records include both erosion and collisions without changing the physics', () => {
  const events = []
  let s = seed()
  for (let i = 0; i < 36525; i++) {
    s = next(s, 0, 0, (id, target) => events.push({ id, target }))
  }
  assert.ok(s.sea.lost && s.sea.joined)
  assert.equal(events.filter((e) => e.target === null).length, s.sea.lost)
  assert.equal(events.filter((e) => e.target).length, s.sea.joined)
})

test('the full-screen scene expands beyond the profile without cropping the central island', () => {
  for (const [w, h] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [768, 1024],
    [1440, 900],
    [1920, 800],
  ]) {
    const bounds = viewport(w, h)
    const { left, top, width, height } = bounds
    assert.ok(width * h >= w * height)
    assert.ok((w * height) / h >= 300)
    assert.equal(left + width / 2, 240)
    assert.ok(top < 0 && top + height >= 270)
    const spot = position(w, h, bounds)
    assert.ok(spot.width >= 48 && spot.height >= 48)
    const offset = ((width * h) / height - w) / 2
    assert.ok(spot.x - spot.width / 2 > offset && spot.x + spot.width / 2 < offset + w)
    assert.ok(spot.y > spot.height / 2 && spot.y + spot.height / 2 < h)
    const state = frame(book, end)
    for (const view of [null, state.sea.islands[0]]) {
      const svg = paint(state, view, bounds)
      assert.ok(svg.includes(`viewBox="${left} ${top} ${width} ${height}"`))
      assert.doesNotMatch(svg, /NaN|undefined|Infinity|id="signature"|Explore Grove/)
      assert.equal(svg.includes('id="engraving"'), !view)
    }
  }
})

test('scrubbing pauses motion without changing the selected island or the final artwork', async () => {
  const state = frame(book, end)
  const bounds = viewport(390, 844)
  const island = state.sea.islands.at(-1)
  for (const view of [null, island]) {
    const job = { state, id: view?.id ?? 0, bounds }
    const preview = render({ ...job, still: true })
    const settled = render({ ...job, still: false })
    const artwork = await settled.blob.text()
    assert.equal(preview.night, settled.night)
    assert.equal(artwork, paint(state, view, bounds))
    assert.equal(
      await preview.blob.text(),
      artwork.replace('</style>', '*{animation:none!important}</style>'),
    )
  }
})

test('timeline bins preserve all commits at every zoom and include both endpoints', () => {
  for (const [first, last] of [[1, 1], [1, end], [900, 978], [978, 979], [979, end]]) {
    const counts = book.days.slice(first, last + 1).map(([today]) => today)
    const sum = (a, b) => a + b
    for (const width of [1, 288, 706, 2048]) {
      const bins = density(book, { first, last }, width)
      assert.equal(bins.reduce(sum, 0), counts.reduce(sum, 0))
      if (width >= counts.length * 3) assert.deepEqual(bins, counts)
    }
  }
})

test('zoom stays anchored to the selected day even across centuries', () => {
  for (const length of [1, 1243, 365243]) {
    for (const day of [1, Math.ceil(length / 2), length]) {
      for (const size of [1, 31, 365, 36524]) {
        const { first, last } = windowAt(day, length, size)
        assert.ok(first >= 1 && first <= day && last >= day && last <= length)
        assert.equal(last - first + 1, Math.min(size, length))
      }
    }
  }
})
