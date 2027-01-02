import { group, glow, seq, round, random, min } from './pixel.mjs'
export function lanterns(s, left, night) {
  const years = s.years.slice(-10)
  if (!years.length) return ''
  const dx = min(14, 96 / (years.length + 1))
  const start = left + 23,
    w = round(dx * (years.length + 1))
  const y = 190
  const dip = (t) => round(82 * t * (1 - t))
  const wire = seq(w + 1, (i) => (i ? 'L' : 'M') + (start + i) + ' ' + (y + dip(i / w)))
  const lamps = years
    .map((amount, i) => {
      const f = (i + 1) / (years.length + 1)
      const x = round(start + w * f),
        v = y + dip(f)
      const fill = amount >= 200 ? '#ff5234' : amount >= 50 ? '#ffa51c' : '#3dcffa'
      const lit = group(
        0,
        8,
        glow(0, 0, night ? 18 : 12, amount < 50 ? 'aqua' : 'fire', night ? 0.79 : 0.48),
      )
      return group(
        x,
        v,
        '<path stroke="#3b2134" d="M0 0v16m-3 -12h6m-6 9h6"/><rect x="-4" y="5" width="8" height="7" rx="2" fill="' +
          fill +
          '"/><path fill="#fff39e" d="M-2 5h4v7h-4z"/><g class="pulse" style="animation-delay:-' +
          i * 1.25 +
          's">' +
          lit +
          '</g>',
      )
    })
    .join('')
  return '<path d="' + wire + '" fill="none" stroke="#3f2032"/>' + lamps
}
export function rabbits(s, magic, main) {
  const positions = [
    [186, 174],
    [280, 171],
    [172, 174],
    [305, 184],
    [180, 190],
    [294, 166],
    [s.events.mill ? 403 : 312, s.events.mill ? 149 : 165],
    [161, 182],
    [s.events.west ? 72 : 152, s.events.west ? 128 : 179],
    [276, 190],
  ]

  return seq(s.rabbits, (i) => {
    const [u, y] = positions[i]
    const x = u < 350 && u > 300 ? Math.min(u, 235 + main - 23) : u
    const fur = magic ? '#88fff4' : i < s.revivals ? '#ffc166' : '#fff9e5'
    return rabbit(x, y, i, i >= s.awake, fur)
  })
}

export function rabbit(x, y, i, asleep, fur) {
  const flipped = i % 3 === 1 || i === 6
  const shape = asleep
    ? 'M-6 -1v-4h2v-2h5v-2h5v2H4v1h2v5z'
    : 'M-5 -2v-4h1v-2h2v-5h2v4h2v-5h2v6h1v6H4v1h-8v-1z'
  const eyes = asleep ? 'M1 -4h3' : 'M-1 -6v2m4 -2v2'
  const inner = asleep ? 'M2 -8h2' : 'M-1 -13v3m4 -3v3'
  const body = `<g transform="scale(${flipped ? -1 : 1} 1)"><path d="M-6 -5h3v3h-3z${shape}" fill="${fur}" stroke="#412741"/><path d="${eyes}" stroke="#352338"/><path d="${inner}M-2 -4h-1" stroke="#ff9588"/></g>`
  return group(
    x,
    y,
    '<ellipse cx="-1" rx="8" ry="2" fill="#262437" opacity=".42"/>' +
      (asleep ? body : '<g class="hop" style="animation-delay:-' + i * 1.79 + 's">' + body + '</g>'),
  )
}

export function particles(s, night, magic, age) {
  const q = random(19 + s.day * 23)
  let art = ''
  if (s.today)
    art += seq(
      65 + min(s.today, 65),
      (i) =>
        `<path class="rain" d="M${q(490)} ${q(204) - 20}l-2 6" stroke="#e7fcff" opacity=".55" style="animation-delay:-${i * 0.19}s"/>`,
    )
  const n = night ? 42 : round(age * s.leaves * 0.46)
  art += seq(n, (i) => {
    const x = night ? 70 + q(340) : 116 + q(228)
    const y = night ? 100 + q(98) : 65 + q(117)
    const color = night ? '#ffef88' : magic ? '#a8fff4' : i % 2 ? '#ff97a3' : '#fff6b6'
    return group(
      x,
      y,
      `<g class="${night ? 'light' : 'petal'}" style="animation-delay:-${i * 0.78}s">${night && i % 2 ? glow(0, 0, 5, 'fire', 0.86) : ''}<path fill="${color}" d="M-1 0h2v-1h1v2h-3z"/></g>`,
    )
  })
  return art
}

export const animation = `<style>
.mill{transform:rotate(27deg);animation:turn linear infinite}
.swim{animation:float 9s ease-in-out infinite}
.fluke{transform-origin:23px 15px;animation:beat 4.5s ease-in-out infinite}
.veil{animation:pulse 11s ease-in-out infinite}
@keyframes float{50%{transform:translate(5px,6px)}}
@keyframes beat{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(15deg)}}
.birds{animation:drift 14s ease-in-out infinite}
.flow{animation:flow 1.5s linear infinite}
.hover{animation:hover 4s ease-in-out infinite}
.petal{animation:petal 9s linear infinite}
.hop{animation:hop 12s steps(12) infinite}
.keeper-light{animation:pulse 3s ease-in-out infinite}
.pulse{animation:pulse 4s ease-in-out infinite}
.light{animation:light 6s ease-in-out infinite}
.rain{animation:rain 1.2s linear infinite}
.smoke{animation:smoke 6s ease-out infinite;opacity:.4}
@keyframes turn{to{transform:rotate(387deg)}}
@keyframes drift{50%{transform:translate(-10px,4px)}}
@keyframes flow{0%{opacity:0}35%{opacity:1}100%{opacity:0;transform:translateY(28px)}}
@keyframes hover{50%{transform:translateY(-4px)}}
@keyframes petal{0%{opacity:0}22%,65%{opacity:1}50%{transform:translate(-14px,18px)}100%{opacity:0;transform:translate(-18px,33px)}}
@keyframes hop{0%,68%,73%,100%{transform:translateY(0)}70.5%{transform:translateY(-5px)}}
@keyframes pulse{50%{opacity:.46}}
@keyframes light{0%,100%{opacity:.25}50%{opacity:1;transform:translate(-5px,-7px)}}
@keyframes rain{0%{opacity:0}40%{opacity:.6}100%{opacity:0;transform:translate(-12px,41px)}}
@keyframes smoke{0%{opacity:0}18%{opacity:.65}100%{opacity:0;transform:translate(-9px,-23px) scale(1.65)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>`
