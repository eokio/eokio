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
  const rows = Array.from({ length: height }, () => new Array(width))
  function rect(x, y, w, h, c) {
    x = round(x) - left
    y = round(y) - top
    const l = max(x, 0),
      r = min(width, x + round(w))
    if (l >= r) return
    for (let k = max(0, y); k < min(height, y + round(h)); k++) rows[k].fill(c, l, r)
  }
  function dot(x, y, c) {
    x = round(x) - left
    y = round(y) - top
    if (x >= 0 && x < width && y >= 0 && y < height) rows[y][x] = c
  }
  function oval(x, y, w, h, c) {
    h = round(h)
    x = round(x)
    y = round(y)
    for (let i = -h; i <= h; i++) {
      const t = round(w * sqrt(1 - (i * i) / (h + 0.35) ** 2))
      rect(x - t, y + i, t * 2 + 1, 1, c)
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
    const paths = new Map()
    for (let y = 0; y < height; y++) {
      const row = rows[y]
      for (let x = 0; x < width;) {
        const c = row[x],
          a = x++
        while (x < width && row[x] === c) x++
        if (c)
          paths.set(
            c,
            (paths.get(c) || '') +
              'M' +
              (a + left) +
              ' ' +
              (y + top) +
              'h' +
              (x - a) +
              'v1H' +
              (a + left) +
              'Z',
          )
      }
      row.fill(null)
    }
    return (
      '<g shape-rendering="crispEdges">' +
      [...paths].map(([c, d]) => '<path fill="#' + c + '" d="' + d + '"/>').join('') +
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
