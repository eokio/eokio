import { createHash } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { dateOf, dayOf } from './calendar.mjs'
import { rebuild } from './life.mjs'

export function pack(save) {
  const { version, through, counts, state } = save
  const data = { version, through, counts, state }
  const checksum = createHash('sha256').update(JSON.stringify(data)).digest('hex')
  return { ...data, checksum }
}

export function restore(save, end) {
  const from = dayOf(save.through)
  if (
    !Number.isInteger(from) ||
    from < 1 ||
    from > end ||
    dateOf(from) !== save.through ||
    save.state.day !== from
  )
    throw Error('Invalid save date')
  if (save.version === 2) {
    if (pack(save).checksum !== save.checksum) throw Error('Damaged Grove save')
    return save
  }
  if (save.version !== 1) throw Error('Unknown save version')
  for (const [date, value] of Object.entries(save.counts)) {
    if (!(
      dayOf(date) >= 1 &&
      dayOf(date) <= from &&
      dateOf(dayOf(date)) === date &&
      Number.isSafeInteger(value) &&
      value > 0
    ))
      throw Error('Invalid history')
  }
  const state = rebuild(save.counts, from)
  const legacy = { ...state }
  delete legacy.sea
  if (!isDeepStrictEqual(legacy, save.state)) throw Error('Save does not match recorded history')
  return pack({ ...save, version: 2, state })
}
