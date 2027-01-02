import { random, round, colors, group, glow, min, max, sin } from './pixel.mjs'
import { rabbits } from './creatures.mjs'

const woods = [
  '402145 91314e d73b60 f66577 ffab92 ffe3aa',
  '102f4b 144653 127368 279d75 6bd67c b2ffad',
  '34265a 712661 af376a e45462 ff9060 ffe989',
  '252059 3e428d 407fc5 47caf4 87f2ff f3ffcd',
]
export function frontier(p, a, weather, tools) {
  const { island, fall, shrub, meadow, homes, bridge, stone } = tools
  const { rect: r, dot, oval: o, line: l, poly, layer } = p
  const q = random(1 + (a.gene % 2147483646))

  const ink = '251a3a'
  const palette = colors(woods[a.type])
  const glaze = colors('ffe395 a7fdd7 f9a0ff 8fceff')[a.gene % 4]
  const cx = a.type === 1 ? 259 + q(24) : a.type === 0 ? 197 + q(25) : 214 + q(45),
    y = 159 + q(20)
  const size = min(a.type === 1 ? 124 : 148, 87 + round(a.mass * 0.45))
  const alive = a.life > 7
  let out = '',
    spark = ''
  function rock(x, b, h, k) {
    const c = alive ? palette : stone
    const dx = q(24) - 12
    const tip = x + dx
    poly(c[0], x - k, b, x - k + dx, b - h + 17, tip, b - h, x + k + dx, b - h + 10, x + k, b)
    poly(
      c[1],
      x - k + 2,
      b - 1,
      x - k + dx + 1,
      b - h + 17,
      tip,
      b - h + 2,
      x + 1,
      b - h + 19,
      x + 2,
      b - 3,
    )
    poly(c[3], x, b - 3, tip, b - h + 21, x + k + dx - 1, b - h + 12, x + k - 2, b - 4)
    poly(c[4], tip, b - h + 2, tip + k - 1, b - h + 11, tip, b - h + 22, tip - k + 1, b - h + 17)
    l(tip, b - h + 2, tip + k - 1, b - h + 11, c[5])
    if (h > 52) {
      for (let i = 0; i < 5; i++) {
        const u = round(tip + ((x - tip) * (i + 1)) / 6),
          v = round(b - h + (h * (i + 1)) / 6)
        l(u, v, u + round(k * 0.66), v - 6, c[2])
        dot(u + 2, v + 4, c[5])
      }
      l(tip, b - h + 20, x, b - 1, c[4])
      for (const dir of [-1, 1]) rock(x + dir * k, b, round(h * 0.37), round(k * 0.48))
    }
    if (alive) spark += glow(tip, b - h + 12, 17, 'aqua', 0.64)
  }
  function pine(x, b, h) {
    r(x - 2, b - h, 5, h, ink)
    r(x + 1, b - h, 2, h, '994745')
    for (let j = 5; j >= 0; j--) {
      const w = round(h * (0.092 + j * 0.026)),
        v = b - h + round(h * j * 0.112)
      for (let k = 0; k < w * 1.5; k++) {
        const z = round((k / 1.5) ** 1.14 * 0.65) + q(3)
        r(x - z, v + k, z * 2 + 1, 1, palette[0])
        r(x - round(z / 2), v + k, z, 1, palette[1])
        r(x + 1, v + k, max(1, z - 1), 1, palette[k < w * 0.75 ? 3 : 2])
        if (k % 3 === 0) r(x + z - 1, v + k, q(4) + 1, 2, weather.frost ? 'faf4ff' : palette[4])
      }
      for (let i = 0; i < w; i++) {
        const dx = q(2 * w) - w,
          dy = round(Math.abs(dx) * 0.78 + q(w * 0.6))
        l(x + round(dx * 0.56), v + dy - 3, x + dx, v + dy, palette[dx < 0 ? 1 : 3])
        r(x + dx, v + dy, 2 + q(3), 2, weather.frost ? 'f2f7ff' : palette[3 + q(2)])
      }
      if (j < 5 && h > 50) {
        const u = x + q(w) - round(w / 2),
          z = v + round(w * 0.82)
        o(u, z, 1, 1, glaze)
        spark += glow(u, z, 6, 'fire', 0.53)
      }
    }
  }
  function cap(x, b, h) {
    const z = round(h * 0.34),
      v = b - h + z,
      t = q(15) - 7
    for (let j = 0; j < h - z; j++) {
      const u = x + round(t * sin(j * 0.05)),
        w = round(5 + j * 0.076)
      r(u - w, v + j, 2 * w + 1, 1, ink)
      r(u - w + 2, v + j, 2 * w - 4, 1, 'a95167')
      r(u, v + j, w - 1, 1, 'f9b277')
    }
    o(x, v, z, 9, ink)
    o(x, v, z - 2, 7, palette[5])
    for (let i = -z; i <= z; i += 5) l(x, v + 6, x + i, v - 2, stone[3])
    o(x, v - 5, z, z * 0.64, palette[0])
    o(x, v - 8, z - 1, z * 0.61, palette[2])
    o(x + 3, v - 12, z * 0.82, z * 0.47, palette[3])
    for (let i = 0; i < 12; i++) {
      const u = x + q(round(z * 1.5)) - round(0.75 * z)
      o(u, v - 7 - q(round(z * 0.47)), q(3) + 1, 2, palette[5])
    }
    r(x - z + 1, v - 3, 2 * z - 2, 3, palette[4])
    spark += glow(x, v + 6, z, 'fire', 0.54)
  }
  function orchard(x, b, h) {
    const w = round(h * 0.28)
    for (let i = 0; i < h; i++) {
      const u = x + round(sin(i * 0.056) * 9)
      r(u - 4, b - i, 10, 1, ink)
      r(u, b - i, 4, 1, 'a64d42')
    }
    for (let j = 0; j < 9; j++) {
      const u = x + q(w * 2) - w,
        v = b - h + q(w)
      l(x, b - h + 44, u, v, ink)
      o(u, v, w * 0.65, w * 0.5, palette[0])
      o(u, v - 4, w * 0.65, w * 0.48, palette[2])
      o(u + 2, v - 7, w * 0.57, w * 0.34, palette[3])
      for (let k = 0; k < w; k++) {
        const i = u + q(w) - round(w / 2),
          t = v + q(round(w * 0.5)) - round(w * 0.56)
        r(i, t, 3, 2, palette[4 + q(2)])
      }
      if (j % 2 === 0) {
        r(u, v + 8, 1, 18, ink)
        o(u, v + 25, 3, 4, 'ffbd54')
        spark += glow(u, v + 25, 12, 'fire', 0.7)
      }
    }
  }
  function plant(x, b, h) {
    if (!alive || a.type === 3) rock(x, b, h, round(h * 0.138))
    else [orchard, pine, cap][a.type](x, b, h)
  }
  function relic(x, b) {
    for (const i of [-1, 1]) {
      const u = x + i * 13
      for (let j = 0; j < 7; j++) {
        r(u - 5, b - j * 6 - 6, 11, 7, stone[0])
        r(u - 4, b - j * 6 - 6, 9, 5, stone[2])
        r(u + 1, b - j * 6 - 6, 4, 5, stone[4])
      }
    }
    r(x - 21, b - 47, 43, 7, ink)
    r(x - 20, b - 46, 40, 4, stone[4])
    shrub(x - 8, b - 46, 6)
    spark += group(
      x,
      b - 21,
      '<g class="hover">' +
        glow(0, 0, 23, 'aqua', 0.86) +
        '<path fill="#bdffff" d="M0 -11 5 0 0 11 -5 0Z"/></g>',
    )
  }
  const layout = random((a.gene % 99871) + 1)
  const backdrop = [
    [52, 310],
    [81, 411],
    [55, 139, 427],
    [53, 390],
  ][a.type]
  for (const anchor of backdrop) {
    const x = anchor + layout(41) - 20,
      b = 74 + layout(56)
    const k = 12 + q(16)
    island(x, b, k, 6, 18 + q(16))
    if (anchor < 60) plant(x, b - 3, 22 + q(22))
    else shrub(x, b - 4, 7, 1)
  }
  out += '<g opacity=".71">' + layer() + '</g>'
  const rim = [27, 34, 26, 31][a.type]
  if (a.type === 1) {
    bridge(82, y - 9, cx - size + 20, y + 5)
    island(62, y - 12, 34, 12, 38)
    if (a.house >= 12) homes.cottage(60, y - 13)
    else pine(62, y - 15, 46)
    meadow(66, y - 9, 28, 8, 33)
  } else if (a.type === 0) {
    bridge(cx + size - 20, y + 7, 404, y - 16)
    island(418, y - 18, 39, 13, 34)
    orchard(414, y - 22, 56)
    shrub(438, y - 20, 7)
  } else if (a.type === 3) {
    for (const dir of [-1, 1]) {
      const x = cx + dir * (size + 37)
      island(x, y + 17, 23, 8, 29)
      rock(x, y + 14, 44, 9)
      if (a.water > 25) fall(x - 3, y + 22, 5, 95, a.id + 1)
    }
  }
  island(cx, y, size, rim, [48, 88, 54, 76][a.type] + q(14))
  for (let u = cx - size + 12; u < cx + size - 6; u += 13) shrub(u, y - 14, 7 + q(5), q(2))
  const side = q(2) ? 1 : -1
  const middle = cx + side * (layout(18) + 4)
  const height = min(y - 46, 90 + q(25) + round(a.life * 0.14))
  for (const [offset, h] of [
    [-54, 0.51],
    [59, 0.57],
    [-29, 0.73],
    [31, 0.79],
    [0, 1],
  ]) {
    plant(middle + side * offset + layout(10) - 5, y - 13, round(height * h * (0.82 + layout(23) / 100)))
  }
  for (let u = cx - size + 10; u < cx + size - 8; u += 11) {
    shrub(u, y - 4, 4 + q(6), q(2))
    if (q(3) === 0) meadow(u, y, 11, 5, 14)
  }
  if (a.scar) relic(cx + side * (size - 30), y - 1)
  if (a.house >= 12 && a.type !== 1) homes.cottage(cx - side * (size - 35), y + 2, a.type % 2 === 0)
  else if (a.house > 0) shrub(cx - side * (size - 25), y, 12)
  const center = cx + [25, -31, 15, 0][a.type]
  if (a.water > 0) {
    const w = 5 + round(a.water * (a.type === 3 ? 0.31 : 0.17))
    o(center, y + 10, w + 14, 13, '216780')
    o(center, y + 9, w + 12, 11, '42dce1')
    for (let i = 0; i < 26; i++) r(center + q(2 * w) - w, y + q(15), q(8) + 2, 1, 'c4ffff')
    if (a.type !== 3) fall(center - round(w / 2), y + 16, w, 121, (a.gene % 5257) + 1)
    if (a.water > 44 && a.type !== 3) fall(center + side * (w + 6), y + 18, 5, 119, 197)
    for (const dir of [-1, 1]) {
      const edge = center + dir * (w + 10)
      for (let j = 0; j < 6; j++) {
        const u = edge + q(10) - 4,
          v = y + q(14) + 2
        o(u, v, 4, 2, stone[1])
        o(u, v - 1, 3, 1, stone[3])
      }
    }
  }
  for (const sign of [-1, 1]) {
    meadow(cx + sign * (size - 32), y + 9, 22, 8, 47)
    shrub(cx + sign * (size - 7), y - 1, 7, 1)
  }
  const n = min(size < 118 ? 4 : 7, a.herd)
  for (let i = 0; i < n; i++) {
    const dir = i % 2 ? 1 : -1
    const u =
      cx +
      dir * (a.type === 3 ? 55 : 43) +
      dir * 14 * Math.floor(i / 2) +
      (a.type === 3 ? 0 : center - cx) * 0.63
    const v = y + [9, 18, 15, 7, 3, 13, 10][i]
    spark += group(
      round(u) - 193,
      v - 179,
      rabbits({ rabbits: 1, awake: Number(a.life > 20), revivals: i % 2, events: {} }, false, 134),
    )
  }
  out += layer() + spark + homes.lights()
  return out
}
