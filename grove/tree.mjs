import { random, colors, max, min, floor, round, sin, cos, abs, glow } from './pixel.mjs'

export function tree(p, s, age, { night, dry, magic, whale, frost, cycle }) {
  const { rect: r, dot, oval: o, line: l } = p
  const wood = colors(
    night ? '211533 382451 573666 795083 b25f89 e4979f' : '311935 53213b 813046 a7443e dc6a3e ffaf52',
  )
  const bloom = colors(
    whale
      ? '531b57 832075 c82978 f74f78 ff8277 ffaf79 fff1a7'
      : frost
        ? '352c66 544993 807bcb b2b0e9 caf1ff edfdff ffffff'
        : !dry && !magic && cycle === 2
          ? '712240 a03c2a d55123 ed8422 f8ad29 ffd746 fff9b5'
          : !dry && !magic && cycle === 1
            ? '123453 14575d 167863 34a873 6ed465 b3e659 fffdbc'
            : night
              ? '2c1d4b 50256c 833481 b44892 e26ab1 ffadba fff9b7'
              : dry
                ? '612239 9e2933 ca3b24 f36821 ff9c25 ffd350 fff3a4'
                : magic
                  ? '2f245e 4744a4 247ec2 27b5db 60e7df a9ffe4 fffac4'
                  : '6f204b a51d50 d92a61 f5496d ff7986 ffafa0 ffe1b5',
  )
  const rand = random(9582 + (s.sea.ancestry % 91731))
  const X = 235,
    Y = 158
  const scale = 0.23 + age * 0.77
  const tx = (x) => round(X + (x - X) * scale * (1 - (s.sea.ancestry % 16) / 100))
  const ty = (y) => round(Y + (y - Y) * scale)
  let gems = ''
  if (age < 0.24) {
    const h = round(17 + age * 105)
    o(X, Y, 13, 3, wood[0])
    for (let i = 0; i < h; i++) {
      const x = X + round(2 * sin(i * 0.2))
      r(x - 1, Y - i, 4, 1, wood[1])
      dot(x + 1, Y - i, wood[4])
    }
    for (let i = 0; i < 2 + floor(age * 14); i++) {
      const a = X + (i % 2 ? 9 : -8),
        b = Y - h + i * 6
      o(a, b, 10, 5, '164857')
      o(a, b - 2, 9, 5, '54ae43')
      o(a + 1, b - 4, 7, 3, 'bddd40')
      l(a, b - 2, X, b + 4, '13444b')
      r(a - 2, b - 6, 6, 1, 'ffffa0')
    }
    o(X, Y - h - 7, 4, 6, bloom[2])
    o(X + 1, Y - h - 9, 3, 4, bloom[4])
    r(X + 1, Y - h - 11, 2, 2, bloom[6])
    return gems
  }
  function limb(nodes, tone = 0) {
    const path = nodes.map(([x, y, w]) => [tx(x), ty(y), max(0.65, w * scale)])
    for (let j = 1; j < path.length; j++) {
      const [a, b, h] = path[j - 1],
        [u, v, k] = path[j]
      const n = max(1, abs(a - u), abs(b - v))
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          x = a + (u - a) * t,
          y = b + (v - b) * t,
          w = h + (k - h) * t
        o(x, y, w, w, wood[tone])
        if (w > 1) o(x + w * 0.25, y - w * 0.2, w * 0.73, w * 0.72, wood[tone + 1])
        if (w > 2) o(x + w * 0.52, y - w * 0.46, w * 0.32, w * 0.36, wood[tone + 2])
      }
    }
  }
  const branches = [
    [
      [232, 148, 9],
      [204, 141, 5],
      [191, 121, 4],
      [160, 110, 2],
      [146, 96, 1],
    ],
    [
      [233, 132, 9],
      [261, 125, 8],
      [277, 108, 4],
      [298, 105, 3],
      [313, 84, 1],
    ],
    [
      [258, 125, 5],
      [272, 125, 4],
      [294, 116, 2],
      [312, 111, 1],
    ],
    [
      [261, 120, 5],
      [257, 107, 3],
      [270, 88, 1],
    ],
    [
      [228, 121, 10],
      [204, 116, 7],
      [185, 98, 4],
      [156, 94, 3],
      [140, 82, 1],
    ],
    [
      [192, 108, 4],
      [189, 87, 3],
      [179, 69, 1],
    ],
    [
      [200, 115, 5],
      [176, 117, 3],
      [153, 104, 2],
      [126, 105, 1],
    ],
    [
      [229, 123, 7],
      [216, 100, 5],
      [213, 80, 3],
      [194, 57, 1],
    ],
    [
      [242, 105, 7],
      [264, 93, 6],
      [270, 74, 4],
      [297, 61, 2],
      [311, 49, 1],
    ],
    [
      [234, 113, 10],
      [244, 94, 8],
      [238, 70, 4],
      [220, 50, 2],
      [241, 25, 1],
    ],
    [
      [227, 103, 7],
      [208, 86, 5],
      [207, 57, 2],
      [198, 41, 1],
    ],
    [
      [236, 83, 4],
      [258, 61, 4],
      [257, 34, 1],
    ],
  ]
  for (const branch of branches) {
    limb(branch)
    const [x, y] = branch.at(-2)
    for (let i = 1; i < branch.length; i++) {
      const [a, b, h] = branch[i - 1],
        [u, v, k] = branch[i]
      l(tx(a), ty(b - h * 0.52), tx(u), ty(v - k * 0.52), wood[2])
      l(tx(a), ty(b - h * 0.4), tx(u), ty(v - k * 0.4), wood[1])
    }
    for (let i = 0; i < (s.leaves > 55 ? 1 : 5); i++) {
      const u = x + rand(40) - 20,
        v = y - rand(22) - 4
      l(tx(x), ty(y), tx(u), ty(v), wood[0])
      l(tx(u), ty(v), tx(u + rand(12) - 6), ty(v - 10), wood[0])
    }
  }
  const roots = [
    [
      [234, 141, 11],
      [215, 149, 9],
      [194, 149, 5],
      [176, 159, 1],
    ],
    [
      [241, 143, 8],
      [254, 152, 6],
      [277, 155, 4],
      [287, 163, 1],
    ],
    [
      [228, 146, 10],
      [216, 157, 5],
      [196, 161, 2],
      [182, 161, 1],
    ],
    [
      [240, 144, 7],
      [233, 155, 6],
      [212, 164, 4],
      [209, 169, 1],
    ],
    [
      [243, 145, 7],
      [256, 149, 5],
      [266, 149, 3],
      [279, 144, 1],
    ],
  ]
  for (const root of roots) limb(root)
  for (let i = 0; i <= round(76 * scale); i++) {
    const f = i / (76 * scale),
      w = round(scale * (7 + 9 * f + max(0, f - 0.84) * 62))
    const a = tx(235 + 10 * sin(f * 6 + 1.7) + 4 * cos(f * 11)),
      b = ty(81) + i
    r(a - w, b, w * 2, 1, wood[0])
    for (let j = 0; j < 5; j++) {
      const z = a + round(w * (-0.84 + j * 0.35 + 0.1 * sin(f * 10 + j * 2)))
      const t = round(w * (0.18 + 0.1 * cos(j * 2 + f * 16)))
      r(z, b, t + 1, 1, wood[j < 2 ? 1 : 2])
      if (j > 1) r(z + t - 1, b, 2, 1, wood[j === 4 ? 4 : 3])
    }
  }
  for (const nodes of [
    [
      [197, 160, 1],
      [218, 152, 3],
      [237, 128, 2],
      [249, 113, 1],
    ],
    [
      [222, 161, 1],
      [230, 153, 4],
      [223, 136, 3],
      [239, 117, 1],
    ],
    [
      [259, 153, 1],
      [237, 143, 4],
      [228, 133, 1],
    ],
  ])
    limb(nodes, 1)
  for (const [a, b, c, d] of [
    [253, 126, 266, 123],
    [266, 123, 277, 119],
    [267, 116, 276, 108],
    [276, 108, 294, 105],
    [193, 111, 201, 117],
  ]) {
    l(tx(a), ty(b), tx(c), ty(d), wood[2])
    l(tx(a), ty(b + 1), tx(c), ty(d + 1), wood[1])
  }
  for (let i = 0; i < 36; i++) {
    const a = tx(186 + rand(96)),
      b = ty(148 + rand(13))
    r(a, b, rand(5) + 1, 1, i % 3 ? '5d9b37' : '9cbf36')
  }
  const crowns = [
    [148, 94, 21],
    [183, 92, 26],
    [230, 86, 30],
    [293, 92, 17],
    [278, 80, 24],
    [156, 76, 24],
    [203, 65, 30],
    [259, 55, 30],
    [116, 96, 11],
    [133, 85, 18],
    [177, 62, 25],
    [215, 43, 24],
    [261, 39, 19],
    [290, 61, 22],
    [313, 87, 16],
    [167, 99, 16],
    [209, 91, 18],
    [252, 88, 13],
    [236, 66, 21],
    [226, 30, 17],
    [200, 43, 14],
  ]
  for (const [x, y] of crowns) {
    const [u, v] = branches
      .flat()
      .reduce((a, b) => ((a[0] - x) ** 2 + (a[1] - y) ** 2 < (b[0] - x) ** 2 + (b[1] - y) ** 2 ? a : b))
    l(tx(u), ty(v), tx(x), ty(y), wood[0])
  }
  const fullness = 0.21 + (0.79 * s.leaves) / 100
  function tuft(a, b, w, d) {
    const h = max(1, round(w * 0.68))
    o(a, b, w, h, bloom[d])
    o(a + 1, b - 1, w - 1, h, bloom[d + 1])
    o(a + round(w * 0.28), b - round(h * 0.48), round(w * 0.68), round(h * 0.64), bloom[d + 2])
    for (let i = 0; i < w * 1.6; i++) {
      const dx = rand(w * 2) - w,
        dy = rand(h * 2) - h
      if ((dx * dx) / (w * w) + (dy * dy) / (h * h) > 1) continue
      const c = bloom[min(6, d + rand(3) + (dy < 1 ? 1 : 0))]
      r(a + dx, b + dy, rand(3) + 1, 1 + rand(2), c)
    }
  }
  for (const [x, y, k] of crowns) {
    const a = tx(x),
      b = ty(y),
      w = round(k * scale * fullness),
      h = round(w * 0.69)
    if (w < 2) continue
    o(a, b, w, h, bloom[0])
    for (let i = 0; i < 6; i++) {
      const u = a + rand(2 * w) - w,
        t = rand(h + 5)
      for (let j = 0; j < t; j += 2) {
        const v = b + h + j
        const shift = rand(4) - 2,
          c = bloom[2 + rand(3)]
        if (i < 2 && x % 5 !== 0 && w > 5) {
          r(u, v, 1, 2, bloom[1])
          r(u + shift, v, 3, 2, c)
        }
      }
    }
    for (let i = 0; i < 26; i++) {
      const dx = rand(2 * w) - w,
        dy = round((1 - i / 13) * h)
      if ((dx * dx) / (w * w) + (dy * dy) / (h * h) > 1.2) continue
      const size = round(w * (0.26 + rand(24) / 100)) + 1
      const light = 1.9 + (dx / w) * 0.75 - (dy / h) * 1.8 + (x > 240 ? 0.42 : 0)
      tuft(a + dx, b + dy, size, max(0, min(4, floor(light))))
    }
    for (let i = 0; i < w; i++) {
      const dx = rand(w * 2) - w,
        dy = rand(h * 2) - h
      if ((dx * dx) / (w * w) + (dy * dy) / (h * h) > 1.33) continue
      const color = bloom[dy > 0 ? 3 + rand(3) : 5 + rand(2)]
      dot(a + dx - 1, b + dy, color)
      r(a + dx, b + dy - 1, 2, 2, color)
    }
  }
  for (let i = 0; i < floor(s.fruit); i++) {
    const [x, y, k] = crowns[i % crowns.length],
      a = tx(x + rand(k) - k / 2),
      b = ty(y + k * 0.64 * fullness)
    l(a, b - 6, a, b, wood[1])
    o(a, b, 3, 3, 'ab3448')
    o(a, b, 2, 3, 'ff9224')
    o(a + 1, b - 1, 1, 1, 'fff59a')
    gems += glow(a, b, 8, 'fire', 0.44)
  }
  if (whale || frost) {
    const shine = random(s.day * 19)
    for (let i = 0; i < 24; i++) {
      const [x, y, k] = crowns[i % crowns.length]
      const u = tx(x) + round((shine(k * 2) - k) * scale * fullness),
        v = ty(y) + round((shine(k) - k / 2) * scale * fullness)
      gems += glow(u, v, 5 + shine(6), 'fire', 0.72)
      r(u, v - 1, 1, 3, 'fff6c7')
      r(u - 1, v, 3, 1, 'fff9df')
    }
  }
  return gems
}
