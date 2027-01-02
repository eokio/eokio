import { dateOf, dayOf } from '../grove/calendar.mjs'
import { perch, statue } from '../grove/keeper.mjs'
import { frame } from './archive.mjs'

export function totals(book, day) {
  const year = dateOf(day).slice(0, 4)
  const start = dayOf(year + '-01-01')
  const { today, commits } = frame(book, day)
  const previous = start > 1 ? frame(book, start - 1).commits : 0
  const active = book.activeDays[day]
  return { today, year, annual: commits - previous, commits, active }
}

export function position(width, height, bounds) {
  const scale = Math.max(height / bounds.height, width / bounds.width)
  return {
    x: (perch.x - bounds.left) * scale,
    y: height / 2 + (perch.y - perch.height / 2 - bounds.top - bounds.height / 2) * scale,
    width: Math.max(48, 41 * scale),
    height: Math.max(48, (perch.height + 13) * scale),
  }
}

function inscription(s) {
  if (s.dry >= 90) return 'Ninety days without water left a crack in the stone.'
  if (s.today) return 'Each commit lengthens the comet’s trail.'
  if (s.sea.lost + s.sea.joined) return 'Each vanished island leaves a star in the sky.'
  if (s.revivals) return 'Each flower remembers the end of a drought.'
  if (s.commits >= 100) return 'Every hundred commits leave a mark in the stone.'
  if (s.commits) return 'The crystal rests until the next rain.'
  return 'The Keeper waits for the first rain.'
}

const number = new Intl.NumberFormat('en-US')
export function panel(book, day, stamp) {
  const s = frame(book, day)
  const { today, year, annual, commits, active } = totals(book, day)
  const metric = (label, n) => `<div><dt>${label}</dt><dd>${number.format(n)}</dd></div>`
  return `<div class="lore"><div class="shrine">
    <svg class="portrait sprite" aria-hidden="true" viewBox="-48 -53 96 65">
    <defs><radialGradient id="fire"><stop stop-color="#fff999"/><stop offset="1" stop-color="#ff7d26" stop-opacity="0"/></radialGradient></defs>
    <g fill="#ffe5ad"><path d="M-30-33v6m-2-3h5M28-37v5m-2-3h4M22-14v4m-2-2h4M-22-18v3m-1-2h3" stroke="#ffe5ad" stroke-width=".8"/>
    <path d="M-24-41h1v1h-1zM-39-18h1v1h-1zM-20-26h1v1h-1zM18-30h1v1h-1zM36-19h1v1h-1zM-14-38h1v1h-1zM22-44h1v1h-1z"/></g>
    <ellipse cy="7" rx="26" ry="3" fill="#24203e" opacity=".55"/>
    <g transform="translate(0 5)"><path fill="#337771" d="M-24 0h5v-3h2v2h3v-1h26v-2h5v-2h2v4h5v2h4v1H16v2h-30v-1h-10z"/>
    <path fill="#ace7a4" d="M-16-3h3v2h-3zM16-4h3v2h-3zM20 0h2v1h-2zM-21 0h2v1h-2z"/></g>
    ${statue(s, true)}</svg>
  </div>
  <h2 id="keeper-title">The Keeper</h2>
  <div class="keeper-date">As of ${stamp(day)} <span>·</span> Day ${number.format(day)}</div>
  <p class="inscription">${inscription(s)}</p>
  </div><div class="counts"><dl class="totals">
    ${metric('Public commits', commits)}
    ${metric('On this day', today)}
    ${metric('In ' + year, annual)}
    ${metric('Active days', active)}
  </dl>
  <button id="memories">View memories<svg viewBox="0 0 24 24"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></button></div>`
}
