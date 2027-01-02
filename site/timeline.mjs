export function windowAt(day, end, span) {
  const first = Math.max(1, Math.min(end - span + 1, day - Math.floor(span / 2)))
  return { first, last: Math.min(end, first + span - 1) }
}

export function density(book, { first, last }, width) {
  const days = last - first + 1
  const columns = Math.max(1, Math.min(days, Math.floor(width / 3)))
  const total = (d) => (d ? book.days[d].at(-1) : 0)
  let previous = total(first - 1)
  const values = []
  for (let i = 1; i <= columns; i++) {
    const current = total(first - 1 + Math.floor((i * days) / columns))
    values.push(current - previous)
    previous = current
  }
  return values
}

export function timeline(book, stamp, pause) {
  const day = document.getElementById('day')
  const track = document.getElementById('track')
  const tip = document.getElementById('tip')
  const zoom = document.getElementById('zoom')
  const bars = document.getElementById('density')
  const extent = document.getElementById('extent')
  const end = book.days.length - 1
  let span = end
  let range = windowAt(end, end, span)
  const fraction = (d) => (d - range.first) / Math.max(1, range.last - range.first)
  const detail = () => Math.max(2, Math.floor(bars.clientWidth / 5))
  function chart() {
    const width = bars.clientWidth
    const counts = density(book, range, width)
    const peak = Math.log1p(Math.max(1, ...counts))
    const step = width / Math.max(1, counts.length - 1)
    let path = ''
    counts.forEach((n, i) => {
      if (n) path += 'M' + Math.round(i * step) + ' 14v-' + Math.round(2 + 11 * Math.log1p(n) / peak)
    })
    bars.firstElementChild.setAttribute('d', path)
    const full = span === end
    zoom.disabled = full && end <= detail()
    const reset = !full && span <= detail()
    zoom.dataset.reset = reset
    zoom.title = reset ? 'Show full timeline' : 'Zoom in around this day'
    zoom.setAttribute('aria-label', zoom.title)
    track.classList.toggle('zoomed', !full)
    if (!full) {
      extent.firstElementChild.textContent = stamp(range.first)
      extent.lastElementChild.textContent = stamp(range.last)
      day.setAttribute('aria-description', stamp(range.first) + ' to ' + stamp(range.last))
    } else day.removeAttribute('aria-description')
  }
  function move(d) {
    if (d < range.first || d > range.last) {
      range = windowAt(d, end, span)
      chart()
    }
    if (day.min !== String(range.first)) day.min = range.first
    if (day.max !== String(range.last)) day.max = range.last
    if (day.valueAsNumber !== d) day.value = d
    day.setAttribute('aria-valuetext', stamp(d))
    track.style.setProperty('--pos', fraction(d) * 100 + '%')
  }
  function resize(size) {
    pause()
    const d = day.valueAsNumber
    span = size
    range = windowAt(d, end, span)
    chart()
    move(d)
  }
  zoom.onclick = () => {
    resize(span <= detail() ? end : Math.max(detail(), Math.ceil(span / 16)))
  }
  new ResizeObserver(chart).observe(bars)
  function hint(d, width) {
    const n = book.days[d][0]
    tip.textContent = stamp(d) + ' · ' + n + (n === 1 ? ' commit' : ' commits')
    tip.hidden = false
    tip.style.left = 'clamp(98px, ' + (8 + width * fraction(d)) + 'px, 100% - 98px)'
  }
  day.onpointermove = (e) => {
    if (e.pointerType === 'touch' || (!e.buttons && span !== end)) return
    const { left, width } = bars.getBoundingClientRect()
    const p = Math.max(0, Math.min(1, (e.clientX - left) / width))
    const d = e.buttons ? day.valueAsNumber : Math.round(p * (range.last - range.first)) + range.first
    hint(d, width)
  }
  day.addEventListener('input', () => {
    if (!tip.hidden) hint(day.valueAsNumber, bars.clientWidth)
  })
  day.onpointerleave = day.onpointerup = () => {
    tip.hidden = true
  }
  return move
}
