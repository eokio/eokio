import { paint, weatherFor } from '../grove/paint.mjs'

export function render({ state, id, bounds, still }) {
  const isle = state.sea.islands.find((a) => a.id === id) ?? null
  let svg = paint(state, isle, bounds)
  if (still) svg = svg.replace('</style>', '*{animation:none!important}</style>')
  const blob = new Blob([svg], { type: 'image/svg+xml' })
  return { blob, night: weatherFor(state, isle).night }
}

if (typeof self !== 'undefined' && typeof document === 'undefined') {
  self.onmessage = ({ data }) => self.postMessage(render(data))
}
