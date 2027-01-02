export function viewport(w, h) {
  const ratio = Math.max(0.25, Math.min(4, w / h))
  const span = w >= 640 || ratio >= 1 ? 480 : 302
  const compact = h < 560 && w > h
  const height = Math.ceil(Math.max(compact ? 360 : 310, span / ratio))
  const width = Math.max(480, Math.ceil((height * ratio) / 2) * 2)
  const top = Math.floor((compact ? 130 : 118) - height / 2)
  return { left: 240 - width / 2, top, width, height, span }
}
