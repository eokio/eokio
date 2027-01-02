import { dateOf } from './calendar.mjs'

const count = new Intl.NumberFormat('en-US')

export function describe(readme, s) {
  const image = /(<img\b[^>]*\bsrc="grove\/grove\.svg"[^>]*\balt=")[^"]*"/
  if (!image.test(readme)) throw Error('Missing Grove profile image or description')
  const total = count.format(s.commits) + (s.commits === 1 ? ' public commit' : ' public commits')
  const increase = s.today ? ', including ' + count.format(s.today) + ' that day' : ''
  const label = `Explore Grove’s history. A floating forest grown from ${total} through ${dateOf(s.day)}${increase}.`
  return readme.replace(image, (_, prefix) => prefix + label + '"')
}
