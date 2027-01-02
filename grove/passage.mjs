import { canvas, colors, random, glow, group, seq, round, cos, sin, PI } from './pixel.mjs'

function leviathan() {
  const p = canvas()
  const { poly, oval: o, rect: r, line: l, dot } = p
  const [ink, deep, blue, tide, sky, pearl, sun] = colors(
    '272453 343477 3260a3 35a1bd 68e0e4 d4fcf9 fff7ae',
  )
  poly(ink, 27, 16, 15, 16, 8, 11, 3, 1, 12, 3, 21, 10, 25, 3, 37, 1, 33, 10, 25, 15)
  poly(blue, 24, 15, 14, 14, 8, 9, 5, 3, 14, 6, 21, 12, 26, 4, 35, 2, 29, 11)
  l(7, 4, 17, 9, sky)
  l(24, 8, 34, 3, sky)
  const tail = p.layer()
  poly(
    ink,
    19,
    12,
    28,
    14,
    39,
    21,
    58,
    19,
    75,
    13,
    90,
    13,
    101,
    18,
    105,
    22,
    104,
    29,
    98,
    35,
    85,
    40,
    68,
    40,
    47,
    34,
    31,
    25,
  )
  poly(
    deep,
    22,
    14,
    29,
    16,
    39,
    22,
    55,
    20,
    76,
    14,
    90,
    14,
    101,
    19,
    103,
    23,
    99,
    32,
    76,
    38,
    53,
    33,
    33,
    25,
  )
  poly(blue, 25, 15, 38, 22, 55, 20, 78, 13, 96, 16, 102, 21, 102, 25, 90, 28, 77, 27, 61, 31, 43, 27)
  poly(tide, 34, 21, 47, 22, 75, 13, 89, 13, 100, 18, 91, 19, 76, 17, 63, 22, 45, 24)
  poly(blue, 43, 23, 39, 17, 34, 15, 45, 15, 55, 21)
  poly(pearl, 32, 24, 51, 31, 79, 34, 90, 32, 103, 26, 102, 30, 95, 35, 84, 39, 68, 39, 51, 34)
  for (let i = 0; i < 3; i++) l(79, 35 + i * 2, 96, 31 + i, tide)
  l(73, 14, 88, 13, pearl)
  l(88, 13, 100, 18, sky)
  const q = random(918)
  for (let i = 0; i < 46; i++) {
    const a = q(46) + 48,
      b = q(8) + 20
    dot(a, b, i % 3 ? sky : pearl)
  }
  for (const [x, y] of [
    [55, 24],
    [73, 21],
    [91, 19],
  ]) {
    r(x - 1, y, 3, 1, sun)
    r(x, y - 2, 1, 5, sun)
  }
  o(89, 27, 2, 2, ink)
  dot(90, 26, pearl)
  r(91, 30, 5, 1, 'fcb8aa')
  poly(ink, 70, 30, 69, 36, 57, 45, 45, 46, 54, 41, 60, 32)
  poly(tide, 68, 31, 66, 35, 57, 44, 48, 45, 56, 40, 61, 32)
  l(55, 43, 64, 35, pearl)
  return '<g class="fluke">' + tail + '</g>' + p.layer() + glow(73, 21, 10, 'aqua', 0.53)
}

export function migration() {
  const whale = leviathan()
  return (
    '<g class="pod">' +
    group(3, 7, '<g class="swim">' + whale + '</g>') +
    group(
      32,
      49,
      '<g transform="scale(.4)"><g class="swim" style="animation-delay:-3s">' + whale + '</g></g>',
    ) +
    '</g>'
  )
}

export function arc(p, phase, x = 375, y = 58) {
  const { rect: r } = p
  const angle = phase * PI * 2
  for (let v = -21; v <= 21; v++) {
    const w = round(Math.sqrt(451 - v * v))
    const inner = round(w * cos(angle))
    const amount = w - inner
    if (amount > 0) r(x + (phase < 0.5 ? inner : -w), y + v, amount, 1, 'fff7cd')
  }
}
export function lights() {
  const q = random(380)
  const rays = seq(137, (i) => {
    const x = i * 4 - 24,
      y = round(32 + 18 * sin(x / 45) + 9 * cos(x / 21))
    return (
      '<rect x="' +
      x +
      '" y="' +
      (y - 55) +
      '" width="4" height="77" fill="url(#ribbon)" opacity="' +
      (0.24 + q(8) * 0.01) +
      '"/>'
    )
  })
  return (
    '<defs><linearGradient id="ribbon" x2="0" y2="1"><stop stop-color="#25e8d6" stop-opacity="0"/><stop offset=".76" stop-color="#5bffe3"/><stop offset="1" stop-color="#7984ff" stop-opacity="0"/></linearGradient></defs><g class="veil" transform="skewX(-14)">' +
    rays +
    '</g>'
  )
}
