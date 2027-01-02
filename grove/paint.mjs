const tag = (w, h, body, attrs) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ${attrs}>${body}</svg>`
const box = (x, y, w, h, c, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${extra}/>`
const g = (transform, inside) => `<g transform="${transform}">${inside}</g>`
const motion = (rules) =>
  '<style>' + rules + '@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>'
const list = (length, fn) => Array.from({ length }, (_, i) => fn(i)).join('')
function rng(seed) {
  let x = seed
  return (n) => {
    x = (x * 16807) % 2147483647
    return Math.floor((n * x) / 2147483647)
  }
}
function pixels(w, h) {
  const rows = Array.from({ length: h }, () => new Array(w))
  function rect(x, y, b, a, c) {
    const l = Math.max(0, Math.round(x)),
      r = Math.min(w, Math.round(x + b))
    if (r <= l) return
    for (let j = Math.max(0, Math.round(y)); j < Math.min(h, Math.round(y + a)); j++) rows[j].fill(c, l, r)
  }
  function dot(x, y, c) {
    rect(x, y, 1, 1, c)
  }
  function oval(x, y, a, b, c) {
    for (let i = -b; i <= b; i++) {
      const t = Math.round(a * Math.sqrt(1 - (i * i) / (b + 0.25) ** 2))
      rect(x - t, y + i, t * 2 + 1, 1, c)
    }
  }
  function line(x, y, u, v, c) {
    let k = Math.max(1, Math.abs(u - x), Math.abs(v - y))
    for (let i = 0; i <= k; i++) dot(x + ((u - x) * i) / k, y + ((v - y) * i) / k, c)
  }
  function poly(coords, c) {
    const ys = coords.map((a) => a[1])
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      let xs = []
      coords.forEach(([x0, y0], i) => {
        const [x1, y1] = coords[(i + 1) % coords.length]
        if ((y0 <= y && y1 > y) || (y0 > y && y1 <= y))
          xs.push(Math.round(x0 + ((x1 - x0) * (y - y0)) / (y1 - y0)))
      })
      xs.sort((a, b) => a - b)
      for (let i = 0; i < xs.length; i += 2) rect(xs[i], y, xs[i + 1] - xs[i] + 1, 1, c)
    }
  }
  function render(bg = '', extras = '') {
    const by = {}
    rows.forEach((row, y) => {
      for (let x = 0; x < w;) {
        const c = row[x],
          a = x++
        while (x < w && row[x] === c) x++
        if (c) by[c] = (by[c] || '') + 'M' + a + ' ' + y + 'h' + (x - a) + 'v1H' + a + 'Z'
      }
    })
    return tag(
      w,
      h,
      bg +
        Object.keys(by)
          .map((c) => '<path fill="#' + c + '" d="' + by[c] + '"/>')
          .join('') +
        extras,
      'shape-rendering="crispEdges"',
    )
  }
  return { rect, dot, oval, line, poly, render }
}
const gradient = (a, b, c) =>
  `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#${a}"/><stop offset=".61" stop-color="#${b}"/><stop offset="1" stop-color="#${c}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#sky)"/>`
export function paint(s) {
  const { rect: r, oval: o, poly, line: l, dot: p, render } = pixels(320, 180)
  let rand = rng(1429)
  const jitter = rng(892 + s.day),
    dry = s.water < 12,
    magic = s.aurora > 0,
    night = s.dry >= 90
  const e = s.events,
    age = Math.min(100, s.wood * 0.43 + Math.sqrt(s.day) * 0.76)
  const main = 38 + Math.round(0.51 * age)
  const sky = s.today
    ? ['5684ab', '72c5d1', 'ffe8bb']
    : night
      ? ['18224c', '735091', 'fb9784']
      : dry
        ? ['e4896a', 'ffd194', 'ffc999']
        : magic
          ? ['592795', 'e89eee', 'ffe3cb']
          : ['479fee', 'a6e9f6', 'fffdda']
  const light = s.today ? 'dfecfb' : night ? 'ac87b6' : dry ? 'ffe8ac' : magic ? 'e6d6ff' : 'fffbd9'
  const shade = night ? '644f8b' : dry ? 'db9363' : magic ? 'a589f4' : 'a1dae8'
  const grass = night
    ? ['36334f', '665380', '907099', 'ffa578']
    : dry
      ? ['bf7440', 'e3a64e', 'f6cf66', 'ffe9a4']
      : ['358564', '6fb23d', 'aeda43', 'eafa7a']
  const cliff = ['29394b', '42505e', '626577', 'a68072', 'd59a6a'],
    bark = '542f37'
  const pink = night
    ? ['382654', '61406f', 'a75d96', 'e58381', 'ffbb7a']
    : magic
      ? ['402a68', '6059d9', '69aceb', '72eacf', 'fdffae']
      : dry
        ? ['733039', 'b74230', 'e67526', 'ffa331', 'ffdf60']
        : ['992955', 'dc3467', 'f55b7e', 'ff91a4', 'ffd5bf']
  function cloud(x, y, w) {
    o(x, y, w, 5, shade)
    for (let i = 0; i < 18; i++) {
      const u = rand(w * 2) - w,
        k = Math.floor((1 - Math.abs(u) / w) * 14) + rand(6) + 1
      o(x + u, y - k, rand(10) + 5, k + 1, light)
      if (k > 7) o(x + u - 3, y - k + 7, rand(8) + 2, Math.floor(k * 0.55), shade)
    }
    r(x - w - 8, y, w * 2 + 20, 4, light)
  }
  o(234, 34, 20, 20, 'ffedbb')
  o(234, 34, 18, 18, 'ffffe4')
  if (night) {
    o(228, 29, 17, 17, '40356f')
    for (let j = 0; j < 98; j++) r(rand(320), rand(96), 1, 1, 'fffdd5')
  }
  for (const a of [
    [-2, 61, 52],
    [310, 45, 43],
    [224, 87, 40],
    [113, 81, 47],
    [67, 124, 68],
  ])
    cloud(...a)
  for (let i = 0; i < (night ? 17 : 73); i++) r(rand(320), rand(118), rand(17), 1, i % 2 ? shade : light)
  for (let i = 0; i < 2; i++) {
    for (let x = 0; x < 320; x++) {
      const h = Math.round(
        95 + i * 23 + 11 * Math.cos(x * 0.093 + i) + 9 * Math.cos(x * 0.16 + i) + rand(4),
      )
      r(x, h, 1, 92, (night ? ['604879', '41365e'] : dry ? ['cf8e79', '9f7164'] : ['74bdda', '559cbe'])[i])
    }
  }
  cloud(31, 152, 70)
  cloud(302, 151, 73)
  cloud(157, 181, 125)
  function rock(cx, cy, w, h, depth) {
    rand = rng(cx * 3781)
    for (let x = cx - w; x <= cx + w; x += 2) {
      const t = (x - cx) / w,
        edge = Math.sqrt(1 - t * t),
        top = cy + Math.round(h * edge) - 3
      const height =
        Math.floor(depth * (1 - Math.abs(t) ** 1.8) * (0.65 + 0.12 * Math.cos(x * 0.36) + rand(26) / 100)) +
        3
      const color = rand(3)
      r(x, cy, 2, top + height - cy, cliff[color])
      r(x, cy, 2, top + Math.floor(height * 0.54) - cy, cliff[color + 1])
      r(x, cy - 1, 2, top + Math.floor(height * 0.18) + 2 - cy, cliff[color + 2])
      if (rand(4) === 0) {
        let drop = rand(19) + 3
        r(x, top, 1, drop, '22604c')
        for (let j = 0; j < drop; j += 3) r(x + rand(3) - 1, top + j, 2, 2, grass[1])
      }
    }
    o(cx, cy, w, h, grass[0])
    o(cx, cy - 2, w, h, grass[1])
    o(cx, cy - 3, w - 2, h - 1, grass[2])
    for (let i = 0; i < w * 3; i++) {
      const x = rand(w * 2) - w,
        y = rand(h * 2) - h
      if ((x / w) ** 2 + (y / h) ** 2 < 1) r(cx + x, cy + y - 3, rand(4) + 1, 1, grass[1 + rand(3)])
    }
  }
  function shrub(x, y, k) {
    o(x, y, k, k, '184f4c')
    o(x + 1, y - 2, k, k, '297959')
    o(x + 2, y - 4, k - 1, k - 1, grass[1])
    for (let i = 0; i < k; i++) r(x + rand(2 * k) - k, y - 3 - rand(k), 2, 1, grass[3])
  }
  function hut(x, y, w) {
    const h = Math.floor(w * 0.62)
    r(x - w, y - h, 2 * w, h, bark)
    r(x, y - h, w - 1, h - 1, 'ffdb98')
    r(x - w + 2, y - h + 2, w - 4, h - 2, 'ab5739')
    for (let i = -w + 3; i < w - 1; i += 5) r(x + i, y - h + 3, 3, h - 5, 'ffc74d')
    r(x + 3, y - h + 2, 4, h - 2, bark)
    r(x - w, y - 2, 2 * w, 2, '70343a')
    r(x - 6, y - h - 10, 3, 9, bark)
    poly(
      [
        [x - w - 4, y - h + 1],
        [x - w + 2, y - h - 7],
        [x + w - 4, y - h - 7],
        [x + w + 4, y - h + 1],
      ],
      'a33135',
    )
    for (let i = 0; i < 7; i++)
      r(x - w + 2 - i, y - h - 7 + i, w * 2 - 5 + i * 2, 1, i % 2 ? 'dc4430' : 'ff8845')
    r(x - w - 4, y - h, 2 * w + 8, 2, '673239')
    r(x - w + 1, y - h - 8, w * 2 - 4, 2, '78343a')
  }
  function bridge(x, y, u, v) {
    let k = y
    for (let i = x; i <= u; i++) {
      const t = (i - x) / (u - x),
        j = Math.round(y + (v - y) * t + 9 * Math.sin(t * Math.PI))
      l(i - 1, k - 6, i, j - 6, '513a43')
      l(i - 1, k, i, j, '5b3542')
      if (i % 3) r(i, j, 1, 2, 'c77c45')
      if (i % 9 === 0) r(i, j - 8, 1, 10, bark)
      k = j
    }
  }
  let detail = ''
  function tower() {
    poly(
      [
        [272, 99],
        [277, 73],
        [287, 73],
        [292, 99],
      ],
      bark,
    )
    poly(
      [
        [274, 98],
        [278, 74],
        [286, 74],
        [290, 98],
      ],
      'ffeeae',
    )
    poly(
      [
        [274, 98],
        [278, 75],
        [282, 75],
        [280, 98],
      ],
      'cc855a',
    )
    poly(
      [
        [271, 76],
        [282, 64],
        [293, 76],
      ],
      '913442',
    )
    poly(
      [
        [276, 74],
        [282, 65],
        [291, 74],
      ],
      'ff6635',
    )
    r(271, 75, 22, 2, bark)
    r(280, 91, 5, 8, bark)
    r(277, 85, 3, 4, bark)
    r(278, 86, 1, 2, 'fff998')
    detail += g(
      'translate(282 78)',
      '<g class="mill" style="animation-duration:' +
        (s.water ? 9 : 44) +
        's">' +
        list(4, (i) =>
          g(
            'rotate(' + i * 90 + ')',
            '<path fill="#6d3f47" d="M-1 1v-22h7v14H1v8z"/><path fill="#fff1c0" d="M1 -20h4v12H1z"/><path fill="#d89965" d="M1 -18h4v1H1zM1 -14h4v1H1zM1 -10h4v1H1z"/>',
          ),
        ) +
        '</g><circle r="3" fill="#622b37"/><circle r="1.5" fill="#ffcb55"/>',
    )
  }
  if (e.west) {
    rock(38, 75, 24, 7, 22)
    if (e.ruins) {
      for (const x of [27, 43]) {
        const n = e.arch ? 5 : x === 27 ? 3 : 2
        for (let i = 0; i < n; i++) {
          r(x, 69 - i * 4, 7, 5, '433959')
          r(x + 1, 69 - i * 4, 5, 4, 'a68885')
          r(x + 4, 69 - i * 4, 2, 3, 'efd098')
        }
        r(x - 1, 72 - n * 4, 9, 2, grass[1])
      }
      if (e.arch) {
        poly(
          [
            [25, 54],
            [31, 45],
            [45, 45],
            [52, 54],
            [44, 54],
            [42, 50],
            [35, 50],
            [33, 54],
          ],
          '554462',
        )
        poly(
          [
            [27, 52],
            [32, 45],
            [45, 45],
            [50, 52],
            [45, 52],
            [42, 48],
            [34, 48],
            [32, 52],
          ],
          'd6ab84',
        )
        r(31, 44, 14, 2, grass[2])
        r(36, 44, 5, 6, 'f9dc93')
        if (!night) {
          r(31, 46, 2, 13, grass[0])
          r(33, 45, 1, 10, grass[1])
        }
        detail += g(
          'translate(38 59)',
          '<path class="gem" fill="#fff697" stroke="#ed804d" d="M0 -5l3 5 -3 5 -3 -5z"/>',
        )
      }
      shrub(23, 72, 4)
    } else hut(39, 73, 8)
    shrub(51, 72, 4)
    bridge(56, 76, 159 - main + 13, 100)
  }
  if (e.mill) {
    rock(282, 103, 25, 9, 20)
    tower()
    shrub(295, 98, 6)
    shrub(270, 101, 4)
    bridge(159 + main - 12, 110, 265, 102)
  }
  if (e.spring) {
    rock(269, 36, 12, 4, 9)
    shrub(266, 33, 3)
    if (!dry)
      for (let i = 0; i < 19; i++)
        r(272 + Math.round(Math.sin(i / 6)), 36 + i, 2, 1, i % 4 ? '7de9f5' : 'eafffd')
  }
  if (e.observatory) {
    rock(64, 125, 16, 5, 12)
    o(64, 119, 9, 10, '572e49')
    o(66, 117, 6, 8, 'ffe0a0')
    l(61, 118, 72, 105, bark)
    l(62, 119, 73, 106, bark)
    r(54, 119, 21, 4, 'c95039')
  }
  rock(159, 112, main, 21, 42)
  for (let x = 172 - main; x < 150 + main; x += 10)
    if (age > 24 || Math.abs(159 - x) > 17) shrub(x, 101 + rand(7), 4 + rand(7))
  for (let i = 0; i < 24; i++) {
    const x = 149 + Math.round(14 * Math.sin(i * 0.27))
    r(x, 109 + i, dry ? 6 : 20, 1, dry ? 'c78242' : '30afbb')
    r(x + 1, 109 + i, dry ? 3 : 17, 1, dry ? 'fac767' : '56ebd9')
    if (!dry) r(x + rand(11), 109 + i, 6, 1, 'bdffff')
  }
  const width = Math.ceil(Math.sqrt(s.water) * 1.85)
  if (width > 0) {
    for (let y = 130; y < 180; y++) {
      const x = 156 - Math.round(width / 2) + Math.round(Math.sin(y * 0.21))
      r(x, y, width, 1, '6adbeb')
      r(x + 2, y, width / 2, 1, 'e0fff7')
      if (width > 6) r(x + width - 3, y, 2, 1, 'b4fff7')
    }
  }
  if (e.cottage) hut(174 - main, 111, Math.min(13, Math.round(main * 0.16)))
  if (e.mill) hut(142 + main, 110, 11)
  rand = rng(1337)
  if (age < 24) {
    const h = Math.floor(19 + age * 0.8)
    o(159, 108, 8, 2, '744934')
    r(158, 108 - h, 3, h, bark)
    for (let i = 0; i < 2 + Math.floor(age / 7); i++) {
      const x = 159 + (i % 2 ? 6 : -6),
        y = 108 - h + i * 5
      o(x, y, 7, 5, '235c43')
      o(x, y - 2, 6, 4, i < 2 ? 'b9ea38' : grass[1])
      r(x - 3, y - 5, 6, 2, 'fff599')
      l(x, y, 159, y + 4, grass[0])
    }
  } else {
    const peak = 84 - Math.floor(age * 0.43)
    poly(
      [
        [135, 112],
        [149, 100],
        [151, peak],
        [169, peak],
        [163, 83],
        [166, 98],
        [183, 109],
        [157, 106],
      ],
      bark,
    )
    poly(
      [
        [144, 108],
        [155, 92],
        [155, peak],
        [165, peak],
        [158, 90],
        [160, 103],
      ],
      'a35035',
    )
    l(162, Math.max(65, peak), 158, 99, 'e3924d')
    l(159, 99, 170, 104, 'e3924d')
    for (let i = 0; i < 5; i++) l(154 + i, 91, 128, 108 + i, bark)
    const crowns = [
      [125, peak + 25, 20],
      [177, peak + 21, 21],
      [144, peak + 17, 25],
      [194, peak + 7, 16],
      [117, peak + 8, 16],
      [161, peak, 27],
      [139, peak - 5, 16],
      [179, peak - 8, 15],
      [157, peak - 15, 13],
    ]
    const scale = 0.35 + 0.0065 * age
    for (const c of crowns) {
      c[0] = Math.round(159 + (c[0] - 159) * scale)
      c[1] = Math.round(peak + (c[1] - peak) * scale)
    }
    for (const [x, y] of crowns) {
      for (let i = -2; i <= 2; i++) {
        l(157, Math.min(102, peak + 35) + i, x, Math.min(100, peak + 31) + i, bark)
        l(x + i, Math.min(100, peak + 31), x, y, bark)
      }
      l(156, Math.min(102, peak + 33), x, Math.min(100, peak + 29), 'ae5635')
      l(x + 1, Math.min(100, peak + 29), x + 2, y, 'ae5635')
      for (let i = 0; i < 4; i++) l(x, y + 13, x + rand(31) - 15, y - rand(9), bark)
    }
    for (const [x, y, k] of crowns) {
      const w = Math.floor(k * scale * (0.08 + 0.003 * age + 0.007 * s.leaves))
      rand = rng(x * 1987 + y)
      if (w < 3) continue
      for (let i = 0; i < 32; i++) {
        const dx = rand(2 * w) - w,
          dy = rand(w) - w / 2
        if (dx * dx + dy * dy * 2 > w * w) continue
        const m = 2 + rand(Math.ceil(w * 0.42))
        o(x + dx, y + dy, m, Math.ceil(m * 0.78), pink[0])
        o(x + dx, y + dy - 2, m, Math.ceil(m * 0.7), pink[1])
        o(x + dx + 1, y + dy - 4, m - 1, Math.ceil(m * 0.67), pink[dy < 1 ? 3 : 2])
        for (let j = 0; j < m; j++)
          r(x + dx + rand(2 * m) - m, y + dy - rand(m) - 2, rand(3) + 1, 1, pink[2 + rand(3)])
      }
    }
    for (let i = 0; i < Math.floor(s.fruit); i++) {
      const [x, y, k] = crowns[i % 9],
        a = x + rand(k) - k / 2
      o(a, y + 6, 3, 3, 'a82c47')
      o(a, y + 5, 3, 3, 'ff762e')
      r(a - 2, y + 3, 3, 2, 'fff47b')
      r(a, y + 1, 3, 1, '6cc44c')
    }
  }
  rand = rng(791)
  for (let i = 0; i < 92; i++) {
    const x = rand(150) + 82,
      y = rand(17) + 111
    if (Math.abs(x - 159) < 20 || Math.abs(x - 159) + Math.abs(y - 111) * 1.8 > main - 5) continue
    r(x, y, 2, 1, ['fffce2', 'fe8b38', 'f25261', 'ffde28'][rand(4)])
  }
  for (const x of age < 24 ? [167 - main, 151 + main] : [168 - main, 188 - main, 130 + main, 150 + main])
    shrub(x, 118 - rand(6), 3 + rand(4))
  if (width > 0)
    for (let i = 0; i < 14; i++)
      o(156 + rand(width + 9) - (width / 2 + 4), 130 + rand(5), 1 + rand(3), 1, 'ebfff9')
  if (s.years.length) {
    const years = s.years.slice(-10)
    const start = 159 - main + 17
    const end = start + Math.min(72, 14 + years.length * 11)
    for (let x = start; x <= end; x++)
      p(x, 128 + Math.round(Math.sin(((x - start) / (end - start)) * Math.PI) * 10), bark)
    years.forEach((total, i) => {
      const t = (i + 1) / (years.length + 1)
      const x = Math.round(start + (end - start) * t),
        y = Math.round(128 + 10 * Math.sin(t * Math.PI))
      const c = total >= 200 ? '#ff703d' : total >= 50 ? '#ffd049' : '#72dfff'
      detail += g(
        'translate(' + x + ' ' + y + ')',
        '<path fill="#542f37" d="M0 0h1v3h3v2h1v7H4v2H2v2h-3v-2h-2v-2h-1V5h1V3h3z"/>' +
          box(-3, 5, 7, 7, c) +
          box(-1, 5, 3, 7, '#fff8b7'),
      )
    })
  }
  if (s.today)
    detail += list(58 + Math.min(s.today, 90), (i) =>
      box(
        jitter(320),
        jitter(145) - 25,
        1,
        5,
        '#def8fa',
        `opacity=".55" class="rain" style="animation-delay:-${i * 0.19}s"`,
      ),
    )
  const extras =
    detail +
    list(s.rabbits, (i) => {
      const asleep = i >= s.awake
      const x = (
        asleep
          ? [135, 180, 122, 195, 146, 191, 210, 170, 106, 137]
          : [139, 179, 125, 196, 146, 189, 208, 169, 114, 133]
      )[i]
      const y = (
        asleep
          ? [114, 115, 121, 125, 110, 113, 119, 125, 119, 125]
          : [117, 116, 120, 124, 111, 114, 119, 125, 120, 125]
      )[i]
      const fur = magic ? '#97fff6' : i < s.revivals ? '#ffc965' : '#fffdf0'
      const bunny = asleep
        ? `<path fill="#432945" d="M-6 -1v-4h2v-2h3v-2h-3v-2h5v2h2v-1h3v3H4v2h2v4H4v1h-8v-1z"/><path fill="${fur}" d="M-5 -2v-2h2v-2h3v-2h-2v-2h2v1h1v2h2v-1h2v1H3v3h2v2H3v1h-6v-1z"/><path d="M0 -4h3v1H0z" fill="#523448"/>`
        : `<g class="hop" style="animation-delay:-${i * 0.84}s"><path fill="#35333f" d="M-4 0v-6h2v-4h2v3h2v-3h2v5h1v5z"/><path fill="${fur}" d="M-3 -1v-5h2v-3h1v3h2v-3h1v4h1v4z"/><path d="M-2 -5h1v2h-1zM1 -5h1v2H1z" fill="#35333f"/></g>`
      return g('translate(' + x + ' ' + y + ')', bunny)
    }) +
    list(night ? 56 : Math.floor(s.leaves / 3), (i) =>
      box(
        jitter(280) + 20,
        jitter(95) + 35,
        2,
        1,
        night ? '#ffed89' : magic ? '#a8ffff' : '#ffbfd0',
        `class="petal" style="animation-delay:-${i * 0.63}s"`,
      ),
    ) +
    list(width, (i) =>
      box(
        157 - width / 2 + jitter(width),
        132 + jitter(32),
        1,
        6,
        '#fff',
        `class="fall" style="animation-delay:-${i * 0.27}s"`,
      ),
    )
  return render(
    gradient(...sky),
    motion(
      '.rain{animation:rain 1s linear infinite}@keyframes rain{from{opacity:0}40%{opacity:.64}to{opacity:0;transform:translate(-8px,46px)}}.mill{animation:turn 10s linear infinite;transform:rotate(28deg)}@keyframes turn{to{transform:rotate(388deg)}}.gem{animation:glow 3s ease-in-out infinite}@keyframes glow{50%{transform:translateY(4px)}}.hop{animation:hop 6s steps(10) infinite}.petal{animation:petal 8s linear infinite}.fall{animation:fall 1.4s linear infinite}@keyframes hop{0%,68%,78%,100%{transform:translateY(0)}73%{transform:translateY(-4px)}}@keyframes petal{0%{opacity:0}20%,70%{opacity:1}100%{opacity:0;transform:translate(-20px,30px)}}@keyframes fall{from{opacity:0}50%{opacity:1}to{transform:translateY(16px);opacity:0}}',
    ) + extras,
  )
}
