import { dateOf } from './calendar.mjs'

const stamp = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const count = new Intl.NumberFormat('en-US')

export function describe(readme, s) {
  const image = /(<img\b[^>]*\bsrc="grove\/grove\.svg"[^>]*\balt=")[^"]*"/
  if (!image.test(readme)) throw Error('Missing Grove profile image or description')
  const total = count.format(s.commits) + (s.commits === 1 ? ' public commit' : ' public commits')
  const increase = s.today ? ', including ' + count.format(s.today) + ' that day' : ''
  const label = `Explore Grove’s history. A floating forest grown from ${total} through ${dateOf(s.day)}${increase}.`
  return readme.replace(image, (_, prefix) => prefix + label + '"')
}

export function signature(s, night) {
  const total = count.format(s.commits)
  const unit = s.commits === 1 ? 'commit' : 'commits'
  const delta = s.today ? '+' + count.format(s.today) + ' · ' + stamp.format(new Date(dateOf(s.day))) : ''
  const ink = night ? '#fff8ea' : '#242044'
  const accent = night ? '#ffe09c' : '#5c2b51'
  const edge = night ? '#251b48' : '#fff3de'
  const size = (text) => Math.min(1, 19 / text.length)
  return `<g id="signature" fill="${ink}" font-family="system-ui,sans-serif" font-size="10.5" font-weight="550" stroke="${edge}" stroke-linejoin="round" stroke-width=".7" stroke-opacity=".62" paint-order="stroke">
    <style>
      #signature { text-shadow: 0 .5px 2px ${edge}, 0 0 5px ${edge} }
      @media (max-width: 640px) {
        #signature { font-size: 13px }
      }
      @media (max-width: 460px) {
        #signature { font-size: 16.25px; stroke-width: 1.1 }
      }
      @media (max-width: 320px) {
        #signature { font-size: 18px; stroke-width: 1.4 }
      }
    </style>
    <g transform="translate(15 ${delta ? 237 : 254})">
      <path fill="${accent}" d="M6-11 7.5-5.8 12-4 7.5-2.2 6 3 4.5-2.2 0-4 4.5-5.8Z" transform="translate(0 -1)"/>
      <text x="18" letter-spacing="-.015em" font-size="${size(total + ' ' + unit)}em"><tspan fill="${accent}" font-weight="700" font-size="1.22em">${total}</tspan> ${unit}</text>${delta ? `
      <text x="18" y="18" font-size="${size(delta) * 0.94}em" font-weight="600">${delta}</text>` : ''}
    </g>
    <g transform="translate(465 254)">
      <text x="-15" text-anchor="end" letter-spacing="-.015em">Explore Grove</text>
      <path d="M-8-8H0V0H-1.5V-5.5L-8 .9-9-.1-2.5-6.5H-8Z"/>
    </g>
  </g>`
}
