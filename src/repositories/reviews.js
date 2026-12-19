import { db, stamp, live } from '../database/db'
import { scheduleCard } from '../services/scheduler'
export function rate({
  id,
  run,
  rating,
  sessionId,
  at = Date.now(),
  grammar = false,
  extra = false,
}) {
  return db.transaction('rw', db.cards, db.reviews, db.words, db.lessons, async () => {
    const key = run + ':' + id
    if (extra || (await db.reviews.get(key))) return false
    if (!live(await db[grammar ? 'lessons' : 'words'].get(id)))
      throw Error('Không còn nội dung này.')
    const row = await db.cards.get(id)
    if (row && row.due > at) return false
    const { card, log } = await scheduleCard(row, id, rating, at)
    await db.cards.put(stamp({ ...card, grammar }, at))
    await db.reviews.add({
      id: key,
      cardId: id,
      at,
      sessionId,
      rating,
      log,
      due: card.due,
      grammar,
      first: !row,
    })
    return true
  })
}
