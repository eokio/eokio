import { comet, constellation } from './celestial.mjs'
import { migration, arc, lights } from './passage.mjs'
import { W, colors, random, seq, round, floor, sqrt, sin, max, abs, glow, gradient, group } from './pixel.mjs'

export function sky(p, { night, magic, dry, today, whale, phase, frost, terrain, stars }, bounds) {
  const { rect: r, dot, oval: o, layer } = p
  const rand = random(terrain === undefined ? 81 : 1 + (terrain % 2147483646))
  const air = colors(
    whale
      ? '131e52 4755a1 d578a3 ffb297 ffe6b3'
      : night
        ? '101238 403577 995799 f39198 f6a98d'
        : magic
          ? '45358b 9469dc fbadcd ffd8b1 fdf0de'
          : dry
            ? '91527c f58869 ffc372 ffe09b fff3cb'
            : today
              ? '365592 709cc8 bbd7df f0d8d3 ffe8b9'
              : '485fb8 7fc4e8 ffe8c3 ffb6a3 fff0cb',
  )
  const clouds = colors(
    whale
      ? '282961 444a91 755aa5 b8719e ffba96'
      : night
        ? '342c6a 574185 8b5999 c378a2 fba591'
        : magic
          ? '7757ab a472c6 f298c0 ffc2d7 ffe6ba'
          : dry
            ? '996085 d27275 f9a770 ffdb87 fff9d5'
            : today
              ? '52699c 7895bb a4c2d6 ccdde4 ffeada'
              : '859bd3 b9c5ea f7cfc6 fff1cc fffff0',
  )
  const ridges = colors(
    whale
      ? 'a5669b 764c87 443875 292250'
      : night
        ? '85518d 533e79 32295b 211f47'
        : magic
          ? 'c886b9 926db8 614b99 443871'
          : dry
            ? 'e49a70 b96a68 865171 483a63'
            : today
              ? '96afc8 6686ae 476891 314969'
              : 'b0c9db 7ca6bf 5282a5 364c7d',
  )
  const { top = 0, left = 0, width = 480, height = 270 } = bounds ?? {}
  const right = left + width
  const bottom = top + height
  const lift = max(0, round((-top - 48) * 0.82))
  const portrait = bounds && bounds.span < W
  const x = portrait ? 335 : 375
  const y = 58 - lift - (portrait && lift < 65 ? 42 : 0)
  const sheet = (base, opacity) =>
    `<rect x="${left}" y="${base}" width="${width}" height="${bottom - base}" fill="url(#mist)" opacity="${opacity}"/>`
  const backdrop = bounds
    ? `<rect x="${left}" y="${top}" width="${width}" height="${270 - top}" fill="url(#air)"/>`
    : '<rect width="480" height="270" fill="url(#air)"/>'
  const warm = night ? 'b7cbff' : today ? 'd9ecff' : 'ffba80'
  const defs =
    gradient('air', air) +
    gradient('light', [warm, warm + '.47', warm + '0'], true) +
    gradient('mist', [clouds[3] + '0', clouds[3] + '.88']) +
    gradient('fire', colors('fff999 ffa92a.45 ff7d260'), true) +
    gradient('aqua', colors('e3ffff 6cffff.52 4edfff0'), true)
  let out = '<defs>' + defs + '</defs>' + backdrop + glow(x, y, 159, 'light', night ? 0.29 : 0.93)
  if (whale || frost) {
    out += bounds
      ? `<g transform="translate(${left} ${top}) scale(${width / 480} ${1 - top / 100})">${lights()}</g>`
      : lights()
  }
  if (bounds && night) {
    const star = random(529)
    for (let i = 0; i < (width * (108 - top)) / 300; i++) {
      const u = left + star(width),
        v = top + star(108 - top)
      if (v >= 0 && u >= 0 && u < W) continue
      dot(u, v, i % 3 ? 'fff5d2' : '8abdef')
      if (i % 19 === 0) {
        r(u - 1, v, 3, 1, 'ffbbbf')
        r(u, v - 2, 1, 5, 'fff1b0')
      }
    }
  }
  if (night || magic) {
    for (let i = 0; i < 168; i++) {
      const u = rand(W),
        v = rand(108)
      dot(u, v, i % 3 ? 'fff8d8' : '819bff')
      if (i % 17 === 0) {
        r(u - 1, v, 3, 1, 'ffcfad')
        r(u, v - 2, 1, 5, 'fff7ab')
      }
    }
  }
  if (night) {
    o(x, y, 22, 22, '504b8e')
    arc(p, phase, x, y)
  } else {
    o(x, y, 22, 22, 'fff6c7')
    o(x, y, 21, 21, 'ffffed')
  }
  out += layer() + glow(x, y, 58, 'light', night ? 0.22 : 0.42)
  const skyY = round(lift * 0.84)
  out += group(portrait ? 201 : 118, 9 - skyY, constellation(stars, night))
  out += group(portrait ? 221 : 333, (portrait ? 84 : 30) - skyY, comet(today))
  function bank(cx, base, w, h, depth) {
    const lumps = []
    for (let i = 0; i < 30; i++) {
      const dx = rand(2 * w) - w
      const z = sqrt(1 - (dx / w) ** 2)
      const radius = max(2, round((0.14 + rand(22) / 100) * h * z))
      const top = round(z * h * (0.24 + rand(55) / 100) + h * 0.13 * sin(dx * 0.13))
      lumps.push([cx + dx, base - top, radius])
    }
    for (let j = 0; j < 3; j++) {
      for (const [u, v, k] of lumps) {
        const a = round(k * 1.33)
        const col = clouds[4 - j - depth]
        const dy = round((j === 0 ? 0 : j === 1 ? 0.26 : 0.65) * k)
        const xx = u + round((cx < 230 ? -1 : 1) * dy * 0.72)
        o(xx, v + dy, a, k, col)
        o(xx, round((base + v + dy) / 2), a, round((base - v - dy) / 2) + 3, col)
      }
    }
    for (let i = 0; i < 10; i++) {
      const u = cx + rand(2 * w) - w
      r(u - 14, base + rand(7) - 5, rand(36) + 4, 1, clouds[3 - depth])
    }
  }
  if (bounds) {
    for (let u = -125; u > left - 96; u -= 120) bank(u, 91, 82, 56, 0)
    for (let u = 605; u < right + 96; u += 120) bank(u, 91, 82, 56, 0)
    if (lift > 42) {
      bank(42, 52 - round(lift * 0.46), 111, 51, 0)
      bank(457, 60 - round(lift * 0.46), 104, 67, 0)
    }
  }
  bank(-5, 83, 88, 64, 0)
  bank(104, 94, 44, 25, 0)
  bank(485, 101, 76, 69, 0)
  bank(390, 110, 62, 30, 0)
  for (let i = 0; i < 38; i++) {
    const u = rand(510) - 30,
      v = rand(91) + 5
    const size = rand(29) + 4
    if ((abs(u - x) < 46 && v < 80) || i % 2 === 1 || v < 24) continue
    r(u, v, size, 1, clouds[2])
    r(u + 4, v - 1, floor(size * 0.7), 1, clouds[3])
    if (i % 3 === 0) r(u + 6, v - 1, round(size * 0.5), 1, clouds[4])
  }
  out += layer()
  function peak(cx, y, w, k, tall) {
    const color = ridges[k]
    for (let u = -w; u <= w; u++) {
      const top = y + round((abs(u) / w) ** 1.42 * tall + 3 * sin(u * 0.31) + rand(3))
      r(cx + u, top, 1, 230 - top, color)
      if (u > 1 && u < w * 0.72 && k > 0) r(cx + u, top, 1, rand(8) + 5, ridges[k - 1])
      if (k > 0 && rand(4) === 0) {
        const z = rand(k * 4) + 3
        for (let i = 0; i < z; i++)
          r(cx + u - floor(i / 5), top - z + i, 1 + floor(i / 5) * 2, 1, color)
      }
    }
  }
  for (let x = -88; x >= left - 44; x -= 44) peak(x, 88 + rand(47), 42, 0, 74)
  for (let x = 528; x <= right + 44; x += 44) peak(x, 88 + rand(47), 42, 0, 74)
  for (let i = -1; i <= 11; i++) peak(44 * i, 88 + rand(47), 42, 0, 74)
  for (const [u, v, w] of [
    [11, 99, 40],
    [93, 79, 30],
    [113, 98, 28],
    [149, 131, 34],
    [270, 106, 45],
    [345, 121, 62],
    [461, 93, 29],
  ])
    peak(u, v, w, 1, 94)
  out +=
    layer() +
    (bounds
      ? sheet(78, '.63')
      : '<rect y="78" width="480" height="192" fill="url(#mist)" opacity=".63"/>')
  for (let x = -69; x >= left - 50; x -= 62) peak(x, 110 + rand(55), 49, 2, 80)
  for (let x = 542; x <= right + 50; x += 62) peak(x, 110 + rand(55), 49, 2, 80)
  for (const [u, v, w] of [
    [-7, 111, 52],
    [44, 161, 48],
    [116, 154, 45],
    [193, 153, 40],
    [356, 157, 48],
    [405, 181, 67],
    [480, 110, 42],
  ])
    peak(u, v, w, 2, 94)
  out +=
    layer() +
    (bounds
      ? sheet(123, '.72')
      : '<rect y="123" width="480" height="147" fill="url(#mist)" opacity=".72"/>')
  if (bounds) {
    r(left, 220, width, bottom - 220, clouds[1])
    for (let x = -180; x >= left - 80; x -= 90) bank(x, 236, 92, 38 + rand(20), 1)
    for (let x = 630; x <= right + 80; x += 90) bank(x, 236, 92, 38 + rand(20), 1)
    for (let x = -100; x >= left - 80; x -= 100) bank(x, 288, 96, 43 + rand(24), 0)
    for (let x = 600; x <= right + 80; x += 100) bank(x, 288, 96, 43 + rand(24), 0)
  }
  for (let i = -1; i < 7; i++) bank(i * 90, 236, 92, 38 + rand(20), 1)
  for (let i = 0; i < 6; i++) bank(i * 100, 288, 96, 43 + rand(24), 0)
  for (let i = 0; i < 12; i++) {
    const u = rand(470),
      v = rand(75) + 127
    r(u, v, 9 + rand(25), 1, clouds[3])
  }
  out += layer()
  if (bottom > 285) {
    for (let base = 327; base <= bottom + 55; base += 48) {
      const depth = base > 380 ? 1 : 0
      r(left, base - 22, width, 50, clouds[2 - depth])
      for (let x = left; x <= right + 72; x += 84) bank(x, base, 94, 53 + rand(28), depth)
    }
    out += layer()
  }
  const birds = seq(6, (i) => {
    const u = [87, 100, 111, 122, 324, 312][i],
      v = [53, 43, 48, 38, 29, 25][i]
    return `<path transform="translate(${u} ${v})" d="M-5 -2l3 0 2 2 2 -3h3l-3 1 -2 4 -2 -2z" fill="#${night ? 'ffdaae' : '414470'}"/>`
  })
  const visitors = whale ? migration() : '<g class="birds">' + birds + '</g>'
  const dx = whale && portrait ? 101 : 0
  const dy = -round(lift * 0.78) - (portrait && lift < 65 ? 14 : 0)
  return out + (dx || dy ? `<g transform="translate(${dx} ${dy})">${visitors}</g>` : visitors)
}
