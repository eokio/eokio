import { glow, group, random, round, seq } from './pixel.mjs'

export const energy = (count) => count / (count + 8)

export function constellation(count, night) {
  if (!count) return ''
  const star = night ? 'fff9da' : 'fff9ef'
  const thread = night ? 'a9e6ff' : '425991'
  const ranks = []
  let rank = 0
  while (count) {
    for (let i = 0; i < count % 7; i++) ranks.push(rank)
    count = Math.floor(count / 7)
    rank++
  }
  const q = random(7791)
  const step = Math.min(15, 68 / Math.max(1, ranks.length - 1))
  let lines = ''
  const points = ranks.map((rank, i) => {
    const x = round(i * step)
    const y = (i % 2 ? 0 : 10) + q(9)
    lines += (i ? 'L' : 'M') + x + ' ' + y
    const size = 1 + Math.sqrt(rank) / 2
    return group(
      x,
      y,
      glow(0, 0, 7 + rank, rank ? 'fire' : 'aqua', 0.67) +
        `<path fill="#${star}" d="M0-2.8 .6-.6 2 0 .6.6 0 2.8-.6.6-2 0-.6-.6Z" transform="scale(${size})"/>`,
    )
  })
  return `<g id="constellation"><path fill="none" stroke="#${thread}" stroke-width=".6" opacity=".7" d="${lines}"/>${points.join('')}</g>`
}

export function comet(today) {
  if (!today) return ''
  const power = energy(today)
  const length = round(32 + 88 * power)
  const q = random(871)
  const trail = seq(round(10 + 48 * power), () => {
    const x = q(length)
    const y = q(5 + x / 8) - 2 - x / 16
    return 'M' + x + ' ' + round(y) + 'h1v1h-1z'
  })
  return `<g id="comet" transform="rotate(-23)">
    <defs><linearGradient id="tail"><stop stop-color="#fffde3"/><stop offset=".3" stop-color="#ffbf6a"/><stop offset="1" stop-color="#ff75a6" stop-opacity="0"/></linearGradient></defs>
    <path fill="url(#tail)" d="M0-2L${length} -5 ${length} 4 0 2Z" opacity=".75"/>
    <path fill="#fff7b4" d="${trail}"/>
    <path fill="#fffce3" d="M0-1L${length} 0 0 1Z"/>
    <g class="keeper-light">${glow(0, 0, 11 + 20 * power, 'fire', 0.94)}</g>
    <path transform="rotate(23) scale(${0.65 + power})" d="M0-7 1-1 5 0 1 1 0 7-1 1-5 0-1-1Z" fill="#fffce4"/>
  </g>`
}
