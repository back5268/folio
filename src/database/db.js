import Dexie from 'dexie'

export function createDatabase(name = 'folio-learning') {
  const db = new Dexie(name)
  db.version(1).stores({
    decks: 'id,title',
    words: 'id,deckId,en,*tags,createdAt',
    lessons: 'id,group,level',
    questions: 'id,part,topic,lessonId',
    cards: 'id,due,state',
    reviews: 'id,cardId,at',
    attempts: 'id,at,lessonId',
    answers: 'id,questionId,wordId,at',
    progress: 'id',
    mistakes: 'id,at',
    bookmarks: 'id',
    settings: 'id',
    sessions: 'id,startedAt',
    meta: 'id',
  })
  db.version(2)
    .stores({
      words: 'id,deckId,en,*tags,createdAt,updatedAt',
      reviews: 'id,cardId,at,sessionId',
      answers: 'id,questionId,wordId,at,sessionId',
    })
    .upgrade((tx) =>
      tx
        .table('words')
        .toCollection()
        .modify((w) => {
          w.updatedAt ??= w.createdAt ?? Date.now()
          w.tags ??= []
        }),
    )
  return db
}
export const db = createDatabase()
export const tables = db.tables.map((t) => t.name).filter((n) => n !== 'meta')
export const uid = () => crypto.randomUUID()
export const live = (row) => row && !row.deletedAt
export const stamp = (record, now = Date.now()) => ({
  ...record,
  id: record.id || uid(),
  createdAt: record.createdAt ?? now,
  updatedAt: now,
})
export function localDate(at = Date.now()) {
  const d = new Date(at)
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
