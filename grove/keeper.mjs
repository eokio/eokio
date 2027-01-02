import { energy } from './celestial.mjs'
import { canvas, glow, group, gradient, round, seq } from './pixel.mjs'

export const perch = { x: 211, y: 181, height: 40 }

const carving = [
  '    ###           ###',
  '   #655#         #654#',
  '   #6554#       #6543#',
  '   #65444#     #65443#',
  '   #652344#   #652343#',
  '   #652234#   #652243#',
  '   #652234#   #652243#',
  '   #552234#   #652243#',
  '   #452234#   #552243#',
  '    #54234#####54233#',
  '    #545666666555433#',
  '    #566555555555443#',
  '   #65555555555554443#',
  '  #6555555555555544433#',
  '  #6555555555555544433#',
  ' #655555555555555444332#',
  ' #655555555555555444332#',
  ' #5555#55555555555#4332#',
  ' #55555###55555###44332#',
  ' #4555555566#6655444332#',
  '  #4555555666665544332#',
  '   #34555555555544322#',
  '    ##3444444444332##',
  '   #54##222222222##43#',
  '   #5544aaaaaaaaa4433#',
  '  #6554322444442234432#',
  '  #5543323444444324332#',
  '  #6544323444444324432#',
  '  #5655432444444245432#',
  '  #3455542444444244332#',
  '   #23443234444432322#',
  '  #6543223344444332222#',
  ' #655543223333333225432#',
  ' #554443322222222244332#',
  '  #####################',
]

function shrine(s) {
  const power = energy(s.today)
  const ring = s.today ? '#9bfffb' : '#ffce78'
  const arch = 'M-17-4V-23a17 17 0 0 1 34 0V-4'
  return `<g fill="none">
    <path fill="#181c43" opacity=".78" d="${arch}Z"/>
    <path stroke="#32213d" stroke-width="4" d="${arch}"/>
    <path stroke="${ring}" stroke-width="1.5" d="${arch}"/>
    <path stroke="#fffad3" stroke-width="3" stroke-dasharray="1 6" d="${arch}"/>
    <path fill="#4c4876" stroke="#28203e" d="M-20-2v-5h6v5zM14-2v-5h6v5z"/>
    <path fill="${ring}" d="M-20-7h6v1h-6zM14-7h6v1h-6z"/>
    ${glow(0, -25, 23, s.today ? 'prism' : 'fire', 0.25 + power / 2)}
    <g class="hover"><path fill="${ring}" stroke="#3c2c54" d="M0-47 4-41 0-35-4-41Z"/>
    <path fill="#fffde6" d="M0-45 2-41 0-38-2-41Z"/></g>
  </g>`
}

const numerals = [
  'M0 0h3v5H0ZM1 1v3h1V1Z',
  'M1 0h1v4h1v1H0V4h1V2H0V1h1Z',
  'M0 0h3v3H1v1h2v1H0V2h2V1H0Z',
  'M0 0h3v5H0V4h2V3H1V2h1V1H0Z',
  'M0 0h1v2h1V0h1v5H2V3H0Z',
  'M0 0h3v1H1v1h2v3H0V4h2V3H0Z',
  'M0 0h3v1H1v1h2v3H0ZM1 3v1h1V3Z',
  'M0 0h3v2H2v3H1V2h1V1H0Z',
  'M0 0h3v5H0ZM1 1v1h1V1ZM1 3v1h1V3Z',
  'M0 0h3v5H0V4h2V3H0ZM1 1v1h1V1Z',
]

function engraving(commits, lit) {
  const digits = String(commits)
  const width = digits.length * 4 - 1
  const scale = Math.min(1.4, 24 / width)
  const marks = seq(
    digits.length,
    (i) => `<path transform="translate(${i * 4})" d="${numerals[digits[i]]}"/>`,
  )
  return `<g id="engraving" aria-label="${digits} ${commits === 1 ? 'commit' : 'commits'}" fill-rule="evenodd" fill="${lit ? '#b5fffb' : '#ffe3a1'}" transform="translate(0.5 -3) scale(${scale} 1.3) translate(${-width / 2} 0)">${marks}</g>`
}

export function statue(s, night) {
  const p = canvas({ left: -18, top: -43, width: 36, height: 51 })
  const { rect, dot, line, oval, poly, layer } = p
  const stone = night
    ? '202044 35305b 4b5082 717da2 a2b1ca d4dfdf fff0cc eaa750'
    : '312744 493d5e 605670 807a91 a49faf d4cebe fff4ce e4983f'
  const tones = stone.split(' ')
  const palette = Object.fromEntries([...'#123456a'].map((k, i) => [k, tones[i]]))
  for (const [y, row] of carving.entries()) {
    for (const [x, c] of [...row].entries()) if (palette[c]) dot(x - 12, y - 40, palette[c])
  }
  rect(-15, -5, 31, 11, palette['#'])
  rect(-16, -5, 33, 2, palette['#'])
  rect(-15, -5, 31, 1, palette[5])
  rect(-14, -4, 29, 9, palette[2])
  rect(-13, -3, 27, 7, palette[1])
  rect(-16, 5, 33, 2, palette['#'])
  rect(-15, 5, 31, 1, palette[3])
  const marks = Math.floor(s.commits / 100) % 10
  const gilding = ['79e5ff', 'fcb1de', 'ffe490', '89e8aa']
  if (s.commits >= 1000) {
    const color = gilding[(Math.floor(s.commits / 1000) - 1) % gilding.length]
    rect(-14, -4, 29, 1, color)
    for (const x of [-14, 14]) rect(x, -4, 1, 9, color)
  }
  for (let i = 0; i < 9; i++) rect(i * 2 - 8, 4, 1, 1, i < marks ? 'ffd47b' : palette[1])
  const cracks = [
    [
      [-10, -20],
      [-7, -19],
      [-8, -17],
      [-5, -16],
    ],
    [
      [7, -38],
      [5, -35],
      [8, -34],
      [7, -32],
    ],
    [
      [8, -26],
      [6, -25],
      [7, -23],
      [5, -22],
    ],
  ]
  const scars = s.revivals + Number(s.dry >= 90)
  for (const points of cracks.slice(0, scars)) {
    for (let i = 1; i < points.length; i++) line(...points[i - 1], ...points[i], palette[2])
  }
  if (s.dry >= 90) {
    line(-3, -30, 0, -27, palette[1])
    line(0, -27, -2, -26, palette[1])
    line(-2, -26, 0, -24, palette[1])
  }
  function moss(x, y, w) {
    oval(x, y, w, 1, '1d5353')
    rect(x - w, y - 1, w + 2, 1, '70ac59')
    rect(x - 1, y - 2, 2, 1, 'b3e577')
    rect(x + w - 2, y, 1, 3, '478556')
  }
  moss(-14, 4, 3)
  if (s.years.length) moss(-7, -29, 4)
  if (s.years.length >= 2) moss(10, -5, 4)
  if (s.years.length >= 3) moss(-11, -5, 4)
  if (s.years.length >= 5) moss(7, -38, 3)
  if (s.years.length >= 8) moss(-1, -30, 3)
  const blossoms = [
    [-7, -31],
    [11, -7],
    [-12, -7],
  ]
  for (const [i, [x, y]] of blossoms.slice(0, s.revivals).entries()) {
    const petal = ['ff8c94', 'ffd26f', 'c7a1ff', '86fcf0'][Math.floor((s.revivals - i - 1) / 3) % 4]
    rect(x - 1, y - 2, 3, 5, 'df4271')
    rect(x - 2, y - 1, 5, 3, petal)
    rect(x - 1, y - 1, 2, 2, 'fff198')
    dot(x + 1, y - 2, 'ffd3c7')
  }
  const strength = Math.sqrt(energy(s.today))
  const gem = s.today
    ? ['00618b', '00d9eb', '8cffff', 'fffed3']
    : ['24345e', '3579a1', '69cada', 'c6fbf4']
  poly('292747', 0, -20, 6, -13, 0, -5, -6, -13)
  poly(gem[0], 0, -19, 5, -13, 0, -6, -5, -13)
  poly(gem[1], 0, -19, 5, -13, 0, -11, -5, -13)
  poly(gem[2], 0, -19, 0, -7, -4, -13)
  line(0, -18, -3, -13, gem[3])
  line(0, -18, 0, -9, gem[3])
  for (const side of [-1, 1]) {
    oval(side * 6, -11, 2, 2, palette[1])
    rect(side * 6 - 2, -12, 4, 2, palette[5])
    dot(side * 5, -12, gem[3])
  }
  dot(-1, -20, palette[4])
  dot(1, -20, palette[4])
  dot(-1, -15, 'fff598')
  dot(1, -15, 'fff598')
  const shadow = '<ellipse cy="6" rx="18" ry="3" opacity=".42" fill="#191833"/>'
  const flare = strength
    ? `<g class="keeper-light">${glow(0, -13, 7 + round(strength * 10), 'prism', 0.22 + strength * 0.43)}${seq(1 + round(strength * 3), (i) => group([-14, 14, -11, 12][i], [-17, -23, -34, -32][i], '<path d="M0-2v4m-1-2h3" stroke="#e8fff8"/>'))}</g>`
    : ''
  return (
    '<g id="keeper-stone"><defs>' +
    gradient('prism', ['ffffff', '46fff5.68', '29dbff0'], true) +
    '</defs>' +
    shadow +
    shrine(s) +
    layer() +
    engraving(s.commits, s.today) +
    flare +
    '</g>'
  )
}
