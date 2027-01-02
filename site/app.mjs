import { dateOf, dayOf } from '../grove/calendar.mjs'
import { loadScene, present } from './scenes.mjs'
import { habitats, seasons, season, focus } from '../grove/sea.mjs'
import { frame, locate, name, link } from './archive.mjs'
import { viewport } from './viewport.mjs'
import { panel, position } from './keeper.mjs'
import { sprite } from './sprite.mjs'

const $ = (id) => document.getElementById(id)
const book = JSON.parse($('archive').textContent)
const end = book.days.length - 1
const dialog = document.querySelector('dialog')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const fmt = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })
const stamp = (d) => fmt.format(new Date(dateOf(d)))
const pct = (d) => ((d - 1) / Math.max(1, end - 1)) * 100 + '%'
const initial = locate(book, location.search)
let current,
  pending,
  playing = false,
  timer

$('logo').innerHTML = sprite(0)
$('date').min = dateOf(1)
$('date').max = dateOf(end)
$('day').max = end
const marks = []
let lastMark = 0
for (const day of Object.values(book.events)) {
  if (day - lastMark < end / 16) continue
  const title = book.stories.find((a) => a.day === day && a.id === 0).title
  marks.push({ day, title })
  const mark = document.createElement('i')
  mark.style.left = pct(day)
  $('marks').append(mark)
  lastMark = day
}

function transport(active) {
  playing = active
  clearTimeout(timer)
  const label = playing ? 'Pause history' : 'Play history'
  $('play').title = label
  $('play').ariaLabel = label
  $('play')
    .querySelector('path')
    .setAttribute('d', playing ? 'M7 5h3v14H7Zm7 0h3v14h-3Z' : 'M7 4v16l13-8Z')
}

const art = $('art')
let lastWidth, lastHeight
let addressTimer
function updateAddress(day, id) {
  if (location.protocol === 'file:') return
  clearTimeout(addressTimer)
  addressTimer = setTimeout(() => history.replaceState(null, '', link(day, id)), 150)
}

let rendering = false
let dragging = false
let previewAt = 0
let previewTimer
let settle

function show(day, id, { update = true, scrub = false, instant = false } = {}) {
  clearTimeout(timer)
  if (update) clearTimeout(addressTimer)
  clearTimeout(settle)
  day = Math.max(1, Math.min(end, day))
  if (!playing) moveThumb(day)
  const state = frame(book, day)
  if (!state.sea.islands.some((a) => a.id === id)) id = 0
  pending = {
    day,
    id,
    state,
    update,
    scrub,
    instant,
    still: reduced.matches || scrub || (playing && day !== end),
  }
  if (scrub && !dragging) settle = setTimeout(() => show(day, id), 125)
  scheduleRender()
}

function scheduleRender() {
  if (rendering) return
  clearTimeout(previewTimer)
  const delay = previewAt - performance.now()
  if (pending.scrub && delay > 0) previewTimer = setTimeout(renderLatest, delay)
  else renderLatest()
}

async function renderLatest() {
  rendering = true
  const view = pending
  const width = art.clientWidth
  const height = art.clientHeight
  const started = performance.now()
  if (view.scrub) previewAt = started + 1000 / 12
  try {
    const scene = await loadScene({ ...view, bounds: viewport(width, height) })
    if (width !== art.clientWidth || height !== art.clientHeight) {
      if (pending === view) pending = { ...view }
    } else if (view === pending || (view.scrub && pending.scrub)) {
      display(view, scene, width, height)
    }
  } catch (error) {
    if (view === pending) {
      transport(false)
      $('toast').textContent = 'Could not load this day.'
      console.error(error)
    }
  } finally {
    rendering = false
  }
  if (pending !== view) scheduleRender()
  else if (playing) timer = setTimeout(advance, Math.max(0, 125 - (performance.now() - started)))
}

function display(view, { img, night }, width, height) {
  const { day, id, state, update, scrub } = view
  const resized = width !== lastWidth || height !== lastHeight
  const travel = id !== current?.id
  const center = resized || travel || day === 1 || day === end
  let duration = travel ? 250 : 160
  if (playing || scrub) duration = playing ? 100 : 75
  if (view.instant || resized || reduced.matches || (current?.day === day && !travel)) duration = 0
  img.alt = `${name(id)} on ${stamp(day)}, ${seasons[season(day)]}${state.sea.whale && !id ? ', with a sky whale' : ''}`
  present(art, img, duration, center)
  current = view
  lastWidth = width
  lastHeight = height
  document.body.classList.toggle('daylight', !night)
  $('landscape').setAttribute('aria-label', img.alt + '. Toggle controls')
  $('keeper').hidden = id !== 0
  if (!id && (resized || travel)) {
    const spot = position(width, height, viewport(width, height))
    Object.assign($('keeper').style, {
      left: spot.x - spot.width / 2 + 'px',
      top: spot.y - spot.height / 2 + 'px',
      width: spot.width + 'px',
      height: spot.height + 'px',
    })
  }
  $('name').textContent = name(id)
  $('season').textContent = seasons[season(day)] + ' season'
  $('rain').textContent = `${state.today} commit${state.today === 1 ? '' : 's'}`
  $('rain').setAttribute('aria-label', $('rain').textContent + '. Meet the Keeper')
  $('age').textContent = 'Day ' + day.toLocaleString('en-US')
  $('date').value = dateOf(day)
  $('stamp').textContent = stamp(day)
  if (pending !== view) return
  if (playing) moveThumb(day)
  $('prev').disabled = day === 1
  $('start').disabled = day === 1 && !id
  $('next').disabled = day === end
  $('end').disabled = day === end && id === (focus(state)?.id ?? 0)
  if (day === end && playing) transport(false)
  if (update && !playing && !scrub) updateAddress(day, id)
}

function moveThumb(day) {
  if ($('day').valueAsNumber !== day) $('day').value = day
  $('day').setAttribute('aria-valuetext', stamp(day))
  $('track').style.setProperty('--pos', pct(day))
}

function pause() {
  if (!playing) return
  transport(false)
  show(current.day, current.id)
}
function go(day, id = pending.id, instant = false) {
  if (playing) transport(false)
  show(day, id, { instant })
}
function advance() {
  const day = current.day === end ? 1 : Math.min(end, current.day + Number($('speed').value))
  show(day, focus(frame(book, day))?.id ?? 0)
}
$('play').onclick = () => {
  if (!current) return
  if (playing) return pause()
  transport(true)
  advance()
}
$('start').onclick = () => go(1, 0)
$('end').onclick = () => go(end, focus(frame(book, end))?.id ?? 0)
$('prev').onclick = () => go(pending.day - 1)
$('next').onclick = () => go(pending.day + 1)
$('date').oninput = (e) => {
  const d = dayOf(e.target.value)
  if (d >= 1 && d <= end) go(d)
}
$('date').onblur = () => {
  $('date').value = dateOf(pending.day)
}
function nearest(day) {
  const margin = Math.min(0.028, 10 / $('day').clientWidth)
  return marks.find((mark) => Math.abs(day - mark.day) / end < margin)
}
$('day').onpointerdown = () => {
  dragging = true
  pause()
}
$('day').oninput = (e) => {
  const day = Number(e.target.value)
  if (playing) transport(false)
  show(day, pending.id, { scrub: true })
}
window.addEventListener('pointerup', () => {
  if (dragging && pending.scrub) {
    const mark = nearest(pending.day)
    if (mark) go(mark.day, 0)
    else go(pending.day)
  }
  dragging = false
})
window.addEventListener('pointercancel', () => {
  if (dragging && pending.scrub) go(pending.day)
  dragging = false
  $('tip').hidden = true
})
$('day').onpointermove = (e) => {
  const { left, width } = $('day').getBoundingClientRect()
  const p = Math.max(0, Math.min(1, (e.clientX - left - 7) / (width - 14)))
  const day = Math.round(p * (end - 1)) + 1
  const near = nearest(day)
  $('tip').textContent = near ? near.title + ' · ' + stamp(near.day) : stamp(day)
  $('tip').hidden = false
  const edge = $('tip').offsetWidth / 2
  $('tip').style.left = Math.max(edge, Math.min(width - edge, p * width)) + 'px'
}
$('day').onpointerleave = $('day').onpointerup = () => {
  $('tip').hidden = true
}
reduced.onchange = () => show(pending.day, pending.id, { update: false })
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
function expand() {
  const open = $('scene').classList.toggle('expanded')
  if (open) $('landscape').focus({ preventScroll: true })
  const label = open ? 'Show controls' : 'Hide controls'
  $('expand').ariaLabel = label
  $('expand').title = label
  $('expand')
    .querySelector('path')
    .setAttribute(
      'd',
      open ? 'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5' : 'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5',
    )
  for (const el of document.querySelectorAll('header,.controls')) el.inert = open
}
$('expand').onclick = expand
$('landscape').onclick = expand
$('landscape').onkeydown = (e) => {
  if (e.key === 'Enter' || e.code === 'Space') {
    e.preventDefault()
    expand()
  }
}
let resizing
new ResizeObserver(() => {
  clearTimeout(resizing)
  if (lastWidth && (art.clientWidth !== lastWidth || art.clientHeight !== lastHeight)) {
    resizing = setTimeout(() => show(pending.day, pending.id, { update: false }), 90)
  }
}).observe(art)
for (const surface of document.querySelectorAll('.glass')) {
  surface.onpointermove = (e) => {
    if (reduced.matches || e.pointerType !== 'mouse') return
    const b = surface.getBoundingClientRect()
    surface.style.setProperty('--shine', ((e.clientX - b.left) / b.width) * 100 + '%')
  }
}
document.addEventListener('keydown', (e) => {
  if (dialog.open || e.altKey || e.metaKey || e.ctrlKey) return
  if (e.key === 'Escape' && $('scene').classList.contains('expanded')) expand()
  if (e.target.matches('input,select') || e.defaultPrevented) return
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') e.preventDefault()
  if (e.key === 'ArrowLeft') go(pending.day - 1, pending.id, true)
  if (e.key === 'ArrowRight') go(pending.day + 1, pending.id, true)
  if (e.code === 'Space' && e.target === document.body) {
    e.preventDefault()
    $('play').click()
  }
})

function openPanel(title, mode = '') {
  pause()
  dialog.dataset.mode = mode
  $('heading').textContent = title
  $('content').replaceChildren()
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}
$('close').onclick = () => dialog.close()
dialog.onclick = (e) => {
  if (e.target !== dialog) return
  const r = dialog.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    dialog.close()
}
function heading(title) {
  const h = document.createElement('h3')
  h.textContent = title
  $('content').append(h)
}
function entry(parent, html, day, id) {
  const row = document.createElement('button')
  row.className = parent === $('content') ? 'entry' : ''
  row.innerHTML = html
  row.onclick = () => {
    dialog.close()
    go(day, id)
  }
  parent.append(row)
  return row
}

function meetKeeper(day) {
  openPanel('The Keeper', 'keeper')
  $('content').innerHTML = panel(book, day, stamp)
  $('memories').onclick = () => {
    openPanel('Memories', 'memories')
    const back = document.createElement('button')
    back.id = 'back'
    back.textContent = '‹ The Keeper'
    back.onclick = () => {
      meetKeeper(day)
      $('memories').focus()
    }
    $('content').append(back)
    back.focus()
    let year
    for (const memory of book.memories) {
      if (memory.day > day) continue
      const y = dateOf(memory.day).slice(0, 4)
      if (year !== y) {
        heading(y)
        year = y
      }
      entry(
        $('content'),
        `<time>${stamp(memory.day).split(',')[0]}</time><span>${memory.moments.join('<br>')}</span>`,
        memory.day,
        0,
      )
    }
  }
}
$('keeper').onclick = $('rain').onclick = () => meetKeeper((playing ? current : pending).day)

$('place').onclick = $('atlas').onclick = () => {
  const { day, id } = playing ? current : pending
  openPanel('World map')
  heading(stamp(day))
  const grid = document.createElement('div')
  grid.className = 'grid'
  $('content').append(grid)
  for (const a of [{ id: 0, type: 0 }, ...frame(book, day).sea.islands.slice().reverse()]) {
    const row = entry(
      grid,
      `${sprite(a.type, a.id)}${name(a.id)}<small>${a.id ? habitats[a.type] : 'Great tree'}<br>Since ${stamp(a.born ?? 1)}</small>`,
      day,
      a.id,
    )
    row.setAttribute('aria-current', String(id === a.id))
  }
  const gone = book.isles
    .map((a, id) => ({ ...a, id }))
    .filter((a) => a.until < day)
    .sort((a, b) => b.until - a.until)
  if (gone.length) heading('Vanished islands')
  for (const a of gone) {
    const why = a.into ? `Joined ${name(a.into)}` : 'Eroded away'
    entry(
      $('content'),
      `<span>${name(a.id)}<small>${why} · Last seen ${stamp(a.until)}</small></span>`,
      a.until,
      a.id,
    )
  }
}
$('chronicles').onclick = () => {
  openPanel('Chronicles')
  let year
  const years = new Map()
  for (const a of book.stories) {
    const y = dateOf(a.day).slice(0, 4)
    if (year !== y) {
      year = y
      heading(year)
      years.set(year, $('content').lastChild)
    }
    const detail = a.day === a.visit ? '' : `<small>Visit its last day · ${stamp(a.visit)}</small>`
    entry(
      $('content'),
      `<time>${stamp(a.day).split(',')[0]}</time><span>${a.title}${detail}</span>`,
      a.visit,
      a.id,
    )
  }
  if (years.size > 1) {
    const picker = document.createElement('select')
    picker.ariaLabel = 'Jump to year'
    picker.append(new Option('Jump to year', ''))
    for (const y of years.keys()) picker.append(new Option(y, y))
    picker.onchange = () => {
      const target = years.get(picker.value)
      if (target)
        dialog.scrollTop = target.offsetTop - document.querySelector('.bar').offsetHeight - 12
      picker.value = ''
    }
    $('close').before(picker)
    dialog.addEventListener('close', () => picker.remove(), { once: true })
  }
}
let hideToast
$('share').onclick = async () => {
  pause()
  const { day, id } = pending
  const url = 'https://eokio.github.io/eokio/' + link(day, id)
  try {
    await navigator.clipboard.writeText(url)
    $('toast').textContent = 'Link copied'
    clearTimeout(hideToast)
    hideToast = setTimeout(() => {
      $('toast').textContent = ''
    }, 1800)
  } catch {
    openPanel('Copy link')
    const input = document.createElement('input')
    input.readOnly = true
    input.ariaLabel = 'Link to this view'
    input.value = url
    $('content').append(input)
    input.select()
  }
}
show(initial.day, initial.id, { update: location.search !== '' })
