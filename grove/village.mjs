import { glow, group, seq, colors, random, round } from './pixel.mjs'

export function village(p, s, night, grass, shrub) {
  const { line: l, dot, oval: o, rect: r, poly } = p
  const ink = '301939',
    beam = '743442',
    brick = 'b35441',
    wall = night ? 'b18099' : 'ffca81'
  const pane = night ? 'ffbe53' : 'fff3a1'
  const red = colors(night ? '381e44 5e294c 94324e c44e55 ff9954' : '502038 922341 ca3631 f2612a ffa03d')
  const stones = colors(night ? '1d1d45 423662 716193 ac80ae dca3bf' : '2b253e 4e3d58 806278 c08877 f6ce99')
  let light = ''
  function window(x, y) {
    r(x - 3, y - 4, 7, 9, beam)
    r(x - 2, y - 3, 5, 7, pane)
    r(x, y - 3, 1, 7, beam)
    r(x - 2, y - 1, 5, 1, beam)
    r(x - 4, y + 4, 9, 1, ink)
    light += glow(x, y, night ? 16 : 9, 'fire', night ? 0.81 : 0.48)
  }
  function cottage(x, y, blue = false) {
    const roof = blue ? colors('182246 25325b 265380 438d9d 8fd9cd') : red
    o(x - 3, y, 23, 4, grass[1])
    r(x - 20, y - 19, 40, 19, ink)
    r(x - 19, y - 17, 37, 15, brick)
    r(x + 1, y - 17, 16, 15, wall)
    r(x - 4, y - 19, 3, 19, beam)
    r(x - 15, y - 36, 6, 15, ink)
    r(x - 13, y - 36, 4, 13, brick)
    r(x - 16, y - 37, 8, 3, beam)
    r(x - 16, y - 38, 8, 1, wall)
    light += group(
      x - 12,
      y - 39,
      seq(
        3,
        (i) => `<circle class="smoke" r="${1 + i}" fill="#ffe9cf" style="animation-delay:-${i * 2}s"/>`,
      ),
    )
    for (let j = 0; j < 14; j++) {
      const u = x - 9 - j,
        v = y - 30 + j
      r(u, v, 21 + j * 2, 1, roof[j === 0 ? 4 : j % 4 === 0 ? 1 : 2])
      if (j % 4 === 1) r(u + 1, v, 19, 1, roof[3])
      dot(u, v, roof[4])
      if (j % 4 === 3) for (let k = 0; k < 3; k++) r(u + 2 + k * 6, v, 3, 1, roof[3])
    }
    r(x - 24, y - 17, 49, 3, ink)
    poly(beam, x - 5, y - 15, x + 9, y - 31, x + 23, y - 15)
    poly(wall, x - 2, y - 14, x + 9, y - 27, x + 20, y - 14)
    l(x - 6, y - 16, x + 9, y - 32, ink)
    l(x + 9, y - 32, x + 24, y - 16, ink)
    l(x - 6, y - 15, x + 9, y - 31, roof[3])
    l(x + 9, y - 31, x + 24, y - 15, roof[4])
    o(x + 9, y - 19, 4, 4, beam)
    o(x + 9, y - 19, 2, 2, pane)
    r(x + 5, y - 12, 8, 12, beam)
    r(x + 6, y - 10, 6, 10, ink)
    r(x + 8, y - 9, 3, 4, pane)
    dot(x + 11, y - 4, wall)
    window(x - 12, y - 8)
    r(x + 3, y - 1, 12, 2, stones[2])
    r(x + 1, y + 1, 16, 1, stones[3])
    shrub(x - 21, y - 1, 5, 1)
    shrub(x + 20, y, 4)
  }
  function cypress(x, y, h) {
    const rand = random(x * h)
    r(x - 1, y - h, 3, h, ink)
    for (let i = 1; i < h - 3; i++) {
      const k = round(i * 0.23) + rand(3)
      r(x - k, y - h + i, k * 2 + 1, 1, grass[0])
      r(x + 1, y - h + i, k, 1, grass[1 + (i % 2)])
      if (rand(3)) r(x + k - 2, y - h + i, 2, 1, grass[3])
    }
  }
  function west() {
    cypress(28, 124, 31)
    cypress(71, 123, 21)
    if (!s.events.ruins) cottage(50, 124)
    else {
      const arch = s.events.arch
      for (const x of [36, 55]) {
        const count = arch ? 6 : x === 36 ? 4 : 2
        for (let i = 0; i < count; i++) {
          const y = 122 - i * 5
          r(x, y - 4, 11, 6, stones[0])
          r(x + 1, y - 4, 9, 5, stones[1])
          r(x + 4, y - 4, 6, 4, stones[2])
          r(x + 8, y - 4, 2, 4, stones[3])
          dot(x + 6, y - 2, stones[3])
        }
        for (const y of [122, 122 - count * 5]) {
          r(x - 2, y - 1, 15, 4, ink)
          r(x - 1, y - 1, 13, 3, stones[2])
          r(x, y - 1, 12, 1, stones[4])
        }
        if (!arch) shrub(x + 5, 121 - count * 5, 4)
      }
      if (arch) {
        poly(
          stones[1],
          34,
          93,
          36,
          86,
          42,
          79,
          50,
          76,
          59,
          78,
          67,
          86,
          68,
          93,
          56,
          93,
          54,
          88,
          48,
          88,
          45,
          93,
        )
        poly(stones[2], 36, 91, 39, 84, 45, 80, 56, 80, 63, 84, 66, 91, 58, 91, 55, 86, 47, 86, 43, 91)
        for (let i = 0; i < 3; i++) {
          l(38 + i, 84, 44 + i, 88, stones[i + 1])
          l(63 + i, 84, 57 + i, 88, stones[i + 1])
        }
        r(47, 78, 8, 10, stones[0])
        r(48, 79, 6, 8, stones[3])
        r(51, 79, 3, 7, stones[4])
        shrub(44, 80, 6, 1)
        shrub(57, 79, 3, 1)
        for (let i = 0; i < 3; i++) {
          const x = 34 + i * 3
          r(x, 87, 1, 18 - i * 5, grass[0])
          for (let j = 0; j < 6 - i * 2; j++) r(x - 1 + (j % 2), 87 + j * 3, 2, 2, grass[2])
        }
        o(51, 124, 7, 1, stones[1])
        light += group(
          51,
          105,
          '<g class="hover">' +
            glow(0, 0, 22, 'aqua', 0.94) +
            '<path d="M0 -10L5 0 0 10 -5 0Z" fill="#25e9f8" stroke="#2469a5"/><path d="M0 -10V6L-4 0Z" fill="#f4ffff"/><path d="M0 9L0 1 5 0Z" fill="#168cbb"/></g>',
        )
      }
      shrub(35, 124, 6)
      shrub(65, 123, 6, 1)
    }
  }
  function mill() {
    const roof = red
    cypress(447, 142, 34)
    cypress(398, 145, 20)
    const x = 422,
      y = 144
    o(x, y, 18, 3, grass[2])
    poly(ink, x - 16, y, x - 8, y - 45, x + 8, y - 45, x + 16, y)
    poly(brick, x - 14, y - 1, x - 8, y - 44, x + 8, y - 44, x + 14, y - 1)
    poly(wall, x - 4, y - 1, x - 4, y - 45, x + 7, y - 45, x + 13, y - 1)
    for (let i = 0; i < 4; i++) r(x + 5 + (i % 2), y - 9 - i * 6, 4, 2, 'd48b65')
    r(x - 17, y - 16, 35, 3, ink)
    r(x - 17, y - 17, 35, 1, wall)
    for (let i = 0; i < 9; i++) r(x - 16 + i * 4, y - 22, 1, 6, beam)
    r(x - 16, y - 22, 33, 1, ink)
    r(x - 4, y - 10, 8, 10, ink)
    o(x, y - 10, 4, 3, ink)
    r(x - 2, y - 10, 4, 5, pane)
    window(x + 3, y - 29)
    r(x, y - 66, 1, 19, beam)
    r(x - 1, y - 67, 3, 3, roof[4])
    poly(roof[3], x + 1, y - 65, x + 17, y - 61, x + 1, y - 59)
    poly(ink, x - 14, y - 42, x, y - 59, x + 14, y - 42)
    poly(roof[2], x - 12, y - 43, x, y - 57, x + 12, y - 43)
    poly(roof[3], x - 1, y - 43, x, y - 57, x + 12, y - 43)
    r(x - 14, y - 43, 29, 3, ink)
    shrub(407, 143, 6)
    shrub(437, 144, 6, 1)
    const blade =
      '<path d="M-1 0v-35H8v23H1V0" fill="#733542"/><path d="M1 -34H7v21H1Z" fill="#ffedb5"/><path stroke="#cc8266" d="M1 -29h6M1 -24h6M1 -19h6"/>'
    light += group(
      x,
      105,
      '<g class="mill" style="animation-duration:' +
        (s.water ? 16 : 50) +
        's">' +
        seq(4, (i) => '<g transform="rotate(' + i * 90 + ')">' + blade + '</g>') +
        '</g><circle r="4" fill="#4b2342"/><circle r="2" fill="#ffb645"/>',
    )
  }
  return { mill, west, cottage, cypress, lights: () => light }
}
