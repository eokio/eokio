export const W = 480,
  H = 270
export const { round, sin, cos, sqrt, abs, min, max, floor, PI } = Math
export const colors = (s) => s.split(' ')
export const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
export function random(seed) {
  let x = seed
  return (n) => {
    x = (x * 16807) % 2147483647
    return floor((n * x) / 2147483647)
  }
}
export function canvas({ left = 0, top = 0, width = W, height = H } = {}) {
  const pixels = new Uint16Array(width * height)
  const ids = new Map()
  const palette = [null]
  let start = height
  let end = 0
  function ink(c) {
    let i = ids.get(c)
    if (i === undefined) {
      i = palette.length
      palette.push(c)
      ids.set(c, i)
    }
    return i
  }
  function rect(x, y, w, h, c) {
    x = round(x) - left
    y = round(y) - top
    const l = max(x, 0),
      r = min(width, x + round(w))
    const first = max(y, 0),
      last = min(height, y + round(h))
    if (l >= r || first >= last) return
    start = min(start, first)
    end = max(end, last)
    const color = ink(c)
    for (let k = first * width; k < last * width; k += width) {
      for (let i = k + l; i < k + r; i++) pixels[i] = color
    }
  }
  function dot(x, y, c) {
    x = round(x) - left
    y = round(y) - top
    if (x < 0 || x >= width || y < 0 || y >= height) return
    start = min(start, y)
    end = max(end, y + 1)
    pixels[y * width + x] = ink(c)
  }
  function oval(x, y, w, h, c) {
    h = round(h)
    x = round(x) - left
    y = round(y) - top
    if (x + round(w) < 0 || x - round(w) >= width || y + h < 0 || y - h >= height || h < 0) return
    const color = ink(c)
    start = min(start, max(0, y - h))
    end = max(end, min(height, y + h + 1))
    const radius = (h + 0.35) ** 2
    for (let i = 0; i <= h; i++) {
      const t = round(w * sqrt(1 - (i * i) / radius))
      const l = max(0, x - t)
      const r = min(width, x + t + 1)
      if (y - i >= 0 && y - i < height) {
        const row = (y - i) * width
        for (let j = row + l; j < row + r; j++) pixels[j] = color
      }
      if (i && y + i >= 0 && y + i < height) {
        const row = (y + i) * width
        for (let j = row + l; j < row + r; j++) pixels[j] = color
      }
    }
  }
  function line(a, b, x, y, c) {
    const n = max(1, abs(x - a), abs(y - b))
    for (let i = 0; i <= n; i++) dot(a + ((x - a) * i) / n, b + ((y - b) * i) / n, c)
  }
  function poly(c, ...pts) {
    const ys = pts.filter((_, i) => i % 2)
    for (let y = round(min(...ys)); y <= max(...ys); y++) {
      const xs = []
      for (let i = 0; i < pts.length; i += 2) {
        const j = (i + 2) % pts.length,
          x0 = pts[i],
          x1 = pts[j],
          y0 = pts[i + 1],
          y1 = pts[j + 1]
        if ((y0 <= y && y1 > y) || (y0 > y && y1 <= y))
          xs.push(round(x0 + ((x1 - x0) * (y - y0)) / (y1 - y0)))
      }
      xs.sort((a, b) => a - b)
      for (let i = 0; i < xs.length; i += 2) rect(xs[i], y, xs[i + 1] - xs[i] + 1, 1, c)
    }
  }
  function layer() {
    const paths = []
    const order = []
    const spans = new Uint32Array(width)
    for (let y = start; y < end; y++) {
      const base = y * width
      const next = base + width
      for (let x = 0; x < width;) {
        const color = pixels[base + x]
        const a = x++
        while (x < width && pixels[base + x] === color) x++
        if (!color) continue
        if (paths[color] === undefined) {
          order.push(color)
          paths[color] = ''
        }
        if (!spans[a]) spans[a] = y + 1
        if (
          y + 1 < end &&
          pixels[next + a] === color &&
          (!a || pixels[next + a - 1] !== color) &&
          (x === width || pixels[next + x] !== color)
        ) {
          let i = a + 1
          while (i < x && pixels[next + i] === color) i++
          if (i === x) continue
        }
        const pos = a + left
        const from = spans[a] - 1
        paths[color] += 'M' + pos + ' ' + (from + top) + 'h' + (x - a) + 'v' + (y + 1 - from) + 'H' + pos + 'Z'
        spans[a] = 0
      }
    }
    pixels.fill(0, start * width, end * width)
    start = height
    end = 0
    return (
      '<g shape-rendering="crispEdges">' +
      order.map((i) => '<path fill="#' + palette[i] + '" d="' + paths[i] + '"/>').join('') +
      '</g>'
    )
  }
  return { rect, dot, oval, line, poly, layer }
}
export const group = (x, y, body) => `<g transform="translate(${x} ${y})">${body}</g>`
export const glow = (x, y, r, c, opacity = 1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" opacity="${opacity}" fill="url(#${c})"/>`
export function gradient(id, palette, radial = false) {
  const tag = radial ? 'radialGradient' : 'linearGradient'
  return (
    '<' +
    tag +
    ' id="' +
    id +
    '"' +
    (radial ? '' : ' x2="0" y2="1"') +
    '>' +
    palette
      .map(
        (c, i) =>
          '<stop offset="' +
          i / (palette.length - 1) +
          '" stop-color="#' +
          c.slice(0, 6) +
          '" stop-opacity="' +
          (c.slice(6) || 1) +
          '"/>',
      )
      .join('') +
    '</' +
    tag +
    '>'
  )
}
