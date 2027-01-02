const epoch = Date.UTC(2023, 7, 8)
const dayMs = 86400000
export const dateOf = (d) => new Date(epoch + (d - 1) * dayMs).toISOString().slice(0, 10)
export const dayOf = (d) => Math.floor((Date.parse(d) - epoch) / dayMs) + 1
export const lastDay = () => dayOf(new Date().toISOString().slice(0, 10)) - 1
