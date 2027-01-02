import { energy } from './celestial.mjs'
import { frontier } from './frontier.mjs'
import { season, focus } from './sea.mjs'
import { lanterns, rabbits, particles, animation } from './creatures.mjs'
import { village } from './village.mjs'
import { tree } from './tree.mjs'
import { canvas, seq, colors, random, glow, group, round, max, min, abs, sin, sqrt, PI } from './pixel.mjs'
import { perch, statue } from './keeper.mjs'
import { signature } from './signature.mjs'
import { sky } from './sky.mjs'
export function weatherFor(s, view) {
  const cycle = season(s.day)
  const whale = s.sea.whale > 0 && !view
  const frost = cycle === 3 && !s.aurora
  const phase = (s.day % 29.53) / 29.53
  const night =
    (view ? view.water === 0 || view.type === 2 || view.type === 3 : s.dry >= 90) || whale || frost
  const dry = (view?.water ?? s.water) < 12
  const magic = s.aurora > 0
  const stars = s.sea.lost + s.sea.joined
  return { night, dry, magic, today: s.today, whale, phase, frost, cycle, terrain: view?.gene, stars }
}
export function paint(s, view = focus(s), bounds) {
  const p = canvas(bounds)
  const { line: l, dot, oval: o, rect: r, poly, layer } = p
  const e = s.events
  const weather = weatherFor(s, view)
  const { night, dry, magic, whale, frost } = weather
  const age = min(1, s.wood * 0.0043 + sqrt(s.day) * 0.0076)
  const main = 62 + round(72 * age)
  const x = 235,
    y = 168
  let out = sky(p, weather, bounds)
  let detail = ''
  const grass = colors(
    whale
      ? '121c47 153761 175a74 287f7e 50ae89 a3d973 fde173'
      : frost
        ? '202753 323a6b 476399 7093c6 a8cfee d7f3ff fefdfa'
        : night
          ? '162344 233661 334785 4d62a1 827cc0 baa8ff ffd6aa'
          : dry
            ? '452c4a 752f43 ad4931 e57229 f9af34 ffce5c fff39f'
            : magic
              ? '14204e 133969 135d83 218e97 2dc0ae 82e6ba fffbbb'
              : '152b47 145054 1c7560 479348 86bf42 cdda4a fff68b',
  )
  const stone = colors(
    night ? '16162f 202045 302954 4c3970 6c5397 b887b4' : '211d3e 30284a 493553 70465b aa6261 e49b76',
  )
  const bark = '372038'
  function shrub(a, b, size, shade = 0) {
    const q = random(7184 + a * 47 + b)
    const h = round(size * 0.7)
    o(a, b, size, h, grass[0])
    for (let k = 0; k < 13; k++) {
      const dx = q(size * 2) - size,
        dy = q(h + 1)
      if (dx * dx + dy * dy > size * size) continue
      const w = 2 + q(round(size * 0.5))
      o(a + dx, b - dy, w, round(w * 0.8), grass[1])
      o(a + dx + 1, b - dy - 2, w - 1, round(w * 0.6), grass[2 + shade])
      r(a + dx + 1, b - dy - w + 1, 3, 1, grass[4 + shade])
    }
  }
  function island(cx, cy, w, h, depth) {
    const q = random(32776 + cx)
    const edge = (t) => round(cy + h * sqrt(max(0, 1 - (t / w) ** 2)))
    for (let t = -w; t < w;) {
      const a = cx + t,
        top = edge(t) - 3
      const k = min(6 + q(12), w - t)
      const height = round((1 - abs(t / w) ** 1.6) * depth * (0.56 + q(43) / 100) + 6)
      const f = 1 + q(2)
      poly(
        stone[0],
        a,
        cy,
        a + k,
        cy,
        a + k,
        top + height * 0.68,
        a + round(k * 0.35),
        top + height,
        a,
        top + height - 2,
      )
      poly(
        stone[f],
        a,
        cy,
        a + k,
        cy,
        a + k,
        top + height * 0.43,
        a + k - 4,
        top + height * 0.7,
        a + 1,
        top + height * 0.89,
      )
      poly(stone[f + 1], a + 2, cy, a + k, cy, a + k, top + 8, a + round(k * 0.62), top + height * 0.47)
      for (let i = 0; i < 4; i++) {
        const v = q(k),
          u = a + v
        r(u, cy, 1, top - cy + q(12) + 4, stone[f + 1 + q(2)])
        r(u, top + q(round(height * 0.5)), q(4) + 1, 1, stone[1])
      }
      t += k
    }
    o(cx, cy, w + 1, h + 4, grass[0])
    for (let t = -w + 4; t < w - 5; t += 4 + q(6)) {
      const a = cx + t,
        b = edge(t)
      o(a, b, 5, 4 + q(5), grass[1])
      o(a, b - 3, 6, 4 + q(4), grass[2])
      if (q(3)) {
        const drop = q(depth * 0.68) + 7
        for (let i = 0; i < drop; i++) {
          const u = a + round(1.4 * sin(i * 0.26))
          dot(u, b + i, grass[0])
          if (q(3) === 1) {
            r(u - 1, b + i, 3, 2, grass[2])
            dot(u + 1, b + i, grass[4])
          }
        }
      }
    }
    o(cx, cy - 2, w, h, grass[3])
    o(cx, cy - 4, w - 1, h - 1, grass[4])
    for (let i = 0; i < w * 4; i++) {
      const t = q(2 * w) - w,
        u = q(2 * h) - h
      if ((t / w) ** 2 + (u / h) ** 2 < 0.93) r(cx + t, cy + u - 4, q(8) + 1, 1, grass[3 + q(3)])
    }
    for (let t = -w + 2; t < w - 3; t += 2 + q(4)) {
      const a = cx + t,
        b = edge(t) - 3
      o(a, b, 3, q(4) + 1, grass[3])
      r(a - 2, b - 2, 5, 2, grass[4])
      r(a + 1, b - 3, 2, 1, grass[5])
    }
  }
  function bridge(a, b, u, v) {
    const rope = (i) => round(b + ((v - b) * (i - a)) / (u - a) + 12 * sin((PI * (i - a)) / (u - a)))
    for (let i = a; i <= u; i++) {
      const j = rope(i)
      l(i - 1, rope(i - 1), i, j, bark)
      l(i - 1, rope(i - 1) - 9, i, j - 9, '69343c')
      if (i % 4 !== 0) r(i, j - 1, 1, 3, i % 3 ? 'b97042' : 'ffe196')
      if (i % 10 === 0) r(i, j - 10, 1, 13, bark)
    }
  }
  function fall(a, b, w, height, seed) {
    const q = random(seed)
    const water = colors(
      whale
        ? '2046ac 157dcd 28cddd 95fcff'
        : night
          ? '4b509c 568ad0 72c2ec c0e9ff'
          : '2985ab 3ebdda 80eee7 f2fff4',
    )
    for (let k = 0; k < w; k++) {
      const idx = k === 0 || k === w - 1 ? 1 : q(3) + 1
      const h = height - q(round(height * 0.3))
      r(a + k, b, 1, h, water[idx])
      r(a + k, b, 1, q(6) + 2, water[3])
      if (k % 3 === 0) r(a + k, b + 5 + q(6), 1, q(22) + 4, water[1])
    }
    for (let i = 0; i < w; i++) o(a + q(w + 3) - 1, b + q(5) - 2, q(3) + 1, q(2) + 1, water[3])
    if (s.today) {
      const power = energy(s.today)
      const shine = seq(round(1 + w * power * 0.4), (i) => {
        const u = a + round((i * 13 + 1) % w)
        return 'M' + u + ' ' + b + 'v' + round(height * (0.35 + (i % 5) * 0.08))
      })
      detail += group(a + w / 2, b, glow(0, 0, w * (0.7 + power), 'aqua', 0.22 + power / 2))
      detail += '<path stroke="#deffff" opacity="' + power + '" d="' + shine + '"/>'
    }
    detail += seq(
      round(w * 0.75),
      (i) =>
        `<rect class="flow" x="${a + q(w)}" y="${b + q(height * 0.55)}" width="1" height="${q(6) + 2}" fill="#fff" style="animation-delay:-${i * 0.41}s"/>`,
    )
  }
  function meadow(cx, cy, w, h, n) {
    const q = random(1702 + cx)
    const flowers = colors(
      night ? 'edd4ff b995ff fde18c' : dry ? 'ffbd46 ffe84d fdf3be' : 'ff3951 fff5de fff15d',
    )
    for (let i = 0; i < n; i++) {
      const u = q(w * 2) - w,
        v = q(h * 2) - h
      if ((u * u) / (w * w) + (v * v) / (h * h) > 1) continue
      const a = cx + u,
        b = cy + v,
        height = q(5) + 1
      r(a, b - height, 1, height, grass[2])
      dot(a + 1, b - 2, grass[1])
      if (i % 3 === 0) {
        r(a - 1, b - height - 1, 3, 2, flowers[q(3)])
        dot(a, b - height - 2, flowers[1])
      } else dot(a, b - height, grass[6])
    }
  }
  const homes = village(p, s, night, grass, shrub)
  if (view) {
    const scenery = frontier(p, view, weather, { island, fall, shrub, meadow, homes, bridge, stone })
    return frame(out + scenery + detail + particles(s, night, magic, age), bounds, s, night)
  }
  if (e.spring) {
    island(352, 104, 16, 5, 16)
    shrub(347, 99, 5)
    shrub(355, 99, 4)
    if (s.water) fall(354, 106, 3, 46, 812)
  }
  if (e.west) {
    bridge(69, 132, x - main + 20, 163)
    island(51, 126, 38, 11, 42)
    homes.west()
    meadow(51, 127, 32, 6, 47)
  }
  if (e.mill) {
    bridge(x + main - 18, 172, 402, 149)
    island(424, 146, 40, 13, 48)
    homes.mill()
    meadow(423, 148, 35, 7, 48)
  }
  if (e.observatory) {
    island(81, 204, 24, 7, 26)
    o(81, 197, 13, 13, stone[1])
    o(83, 195, 11, 10, stone[4])
    l(83, 194, 96, 177, stone[0])
    l(84, 195, 97, 178, stone[0])
    l(85, 196, 98, 179, stone[2])
    l(94, 176, 99, 180, stone[0])
    r(67, 196, 29, 7, bark)
    r(68, 196, 27, 2, 'e38239')
    for (let i = 0; i < 4; i++) r(71 + i * 6, 199, 3, 3, 'ffed83')
  }
  out += layer()
  island(x, y, main, 32, 68)
  const q = random(65)
  for (let a = x - main + 16; a < x + main - 10; a += 15) shrub(a, 151 + q(10), 8 + q(7), q(2))
  o(x - 7, 162, main * 0.58, 14, grass[3])
  for (let i = 0; i < 33; i++) {
    const a = x + 12 + round(sin(i * 0.18 - 1) * 12)
    const w = round(12 + i * 0.24)
    const b = 163 + i
    r(a - w - 2, b, 2 * w + 5, 1, grass[1])
    r(a - w, b, 2 * w + 1, 1, s.water ? '2d93a4' : stone[1])
    r(a - w + 3, b, 2 * w - 5, 1, s.water ? '3fd4cb' : stone[3])
    r(a - w + q(10), b, 4 + q(12), 1, s.water ? 'a2fff1' : stone[4])
    if (!s.water) {
      const u = a + round(5 * sin(i * 0.75))
      r(u, b, 3, 1, stone[1])
      if (i % 3 === 0) {
        const v = a + q(w * 2 - 5) - w + 2
        o(v, b, 2, 1, stone[1])
        r(v, b - 1, 2, 1, stone[4])
      }
    }
  }
  if (s.water && s.today) {
    const power = energy(s.today)
    detail += '<g class="keeper-light"><path d="M219 169Q281 174 234 194" fill="none" stroke="#d4ffff" stroke-width="' +
      (1 + 3 * power) + '" opacity=".88"/>' + glow(243, 179, 22, 'aqua', power) + '</g>'
  }
  if (s.water) {
    const w = round(4 + sqrt(s.water) * 2.8)
    fall(232 - round(w / 2), 194, w, 107, 847)
    if (s.water > 24) fall(232 + round(w / 2) + 4, 196, round(w * 0.32), 94, 293)
  }
  out += layer()
  detail += tree(p, s, age, weather)
  if (e.cottage) homes.cottage(min(179, x - main + 37), 170)
  if (e.mill) homes.cottage(x + main - 40, 166, true)
  for (const side of [-1, 1]) {
    const center = x + side * (main - 14)
    shrub(center, 170, 8, 1)
    meadow(center - side * 13, 178, 22, 9, 77)
    if (age > 0.34) {
      shrub(center - side * 25, 186, 5, 1)
      meadow(x + side * ((main * 0.42) | 0), 188, 27, 7, 53)
      meadow(x + side * 45, 165, 18, 5, 34)
    }
  }
  if (s.water) {
    for (let j = 0; j < 22; j++) {
      const a = 230 + q(34) - 6,
        b = 166 + q(22)
      if (abs(a - 247 - round(sin((b - 163) * 0.18 - 1) * 12)) < 12) r(a, b, 1 + q(4), 1, 'eaffff')
    }
  }
  detail +=
    homes.lights() +
    lanterns(s, x - main, night) +
    rabbits(s, magic, main) +
    particles(s, night, magic, age)
  out += layer()
  out += detail + group(perch.x, perch.y, statue(s, night))
  if (s.water) {
    for (const [u, v, k] of [
      [192, 270, 18],
      [210, 266, 12],
      [226, 271, 10],
      [238, 272, 10],
      [252, 266, 10],
      [272, 271, 17],
    ]) {
      const c = night ? 'aa83bf' : s.today ? 'd9ebef' : 'fff3da'
      o(u, v, k, round(k * 0.7), c)
      o(u + 5, v - 5, k * 0.55, round(k * 0.45), c)
    }
    out += layer()
  }
  if (bounds) {
    out += `<rect x="${bounds.left}" y="233" width="${bounds.width}" height="${bounds.top + bounds.height - 233}" fill="url(#mist)" opacity=".48"/>`
  } else out += '<rect y="233" width="480" height="38" fill="url(#mist)" opacity=".65"/>'
  if (!night && !s.today) {
    out +=
      '<path d="M347 61L231 170 296 163 387 57Z M376 71L314 167 334 166 390 60Z" fill="#fff1ab" opacity=".072"/>'
    out += glow(376, 58, 100, 'light', 0.28)
  }
  return frame(out, bounds, s, night)
}
function frame(out, bounds, s, night) {
  if (!bounds) out += signature(s, night)
  const box = bounds
    ? [bounds.left, bounds.top, bounds.width, bounds.height].join(' ')
    : '0 0 480 270'
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + box + '">' + out + animation + '</svg>'
  )
}
