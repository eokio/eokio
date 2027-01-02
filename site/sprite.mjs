const shapes = [
  [
    '#ffcb92',
    '#ff827a',
    '#eb456c',
    '#a52969',
    '       aaab',
    '    bbaaaabbb',
    '   aabbbabbcccc',
    '  abbccbbccdccbb',
    ' bbccabbcbabbccbc',
    ' cccbbcbbcccbcccdd',
    '  dccddceccddddd',
    '    dd eee  e',
    '        eee',
    '       eee',
  ],
  [
    '#beffad',
    '#69d49a',
    '#29928a',
    '#1a536a',
    '         a',
    '        aab',
    '    a   bbc  a',
    '   ab  baabb bb',
    '   bbc bbbcc abc',
    '  babbc bbcbabbbc',
    '  bbccaabbccbcccc',
    ' abbcbbbbbccbbcccd',
    ' bcccbbccccddcdd',
    '   e    ee    e',
  ],
  [
    '#fff699',
    '#ffb476',
    '#f96d72',
    '#b03873',
    '      aaaab',
    '     aabccbb',
    '    acbbccbbc',
    '   bbbccbbcccd',
    '   ccbcccddddd',
    '  aa   be  aab',
    ' aabb  be abbbb',
    ' bccd  be ccddd',
    '  e    ee   e',
    '  e   eee   e',
  ],
  [
    '#e1ffff',
    '#88e8ff',
    '#5887fc',
    '#784ad6',
    '         a',
    '        aab',
    '    a  abbc  a',
    '   ab  abbc ab',
    '   abc abbcabc',
    '   abbcbbccabc',
    '  a bbcbbccbcc a',
    '  abcccbccbccdab',
    '   bcdcccdcddbc',
    '    cddccddcdd',
  ],
]
const base = [
  '    fffffgffgff',
  '  gffgfggfffgffgf',
  '   ggghggffggggg',
  '    hhggghhghhh',
  '      hhhghhh',
  '       hhghh',
  '        h h',
]
export function sprite(type, id = 0) {
  const [a, b, c, d, ...tree] = shapes[type]
  const palette = { a, b, c, d, e: '#975063', f: '#64cd9a', g: '#267783', h: '#393a6e' }
  if (id) {
    const accents = ['#ffd282', '#a2efff', '#e2bbff', '#ffb08a', '#f781af']
    palette.a = accents[(id + 1) % accents.length]
    if (type === 1) {
      for (let y = 0; y < tree.length; y++) {
        if (id % 3 === 0) tree[y] = tree[y].slice(0, 12)
        if (id % 3 === 1) tree[y] = '     ' + tree[y].slice(5)
      }
      palette.b = ['#65c3e5', '#8ee5b4', '#b6adef'][id % 3]
    }
  }
  let pixels = ''
  for (const [y, row] of [...tree, ...base].entries()) {
    for (const [x, key] of [...row].entries())
      if (palette[key])
        pixels += `<rect x="${x}" y="${y}" width="1" height="1" fill="${palette[key]}"/>`
  }
  return `<svg class="sprite" aria-hidden="true" viewBox="0 0 19 17">${pixels}</svg>`
}
