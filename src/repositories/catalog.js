import { db, stamp, uid, live } from '../database/db'
import { normalize } from '../services/practice'

const covers = import.meta.glob('../assets/illustrations/*.webp', {
  eager: true,
  import: 'default',
})
export const artwork = Object.fromEntries(
  Object.entries(covers).map(([path, url]) => [path.split('/').pop().split('.')[0], url]),
)
export const coverFor = (id) => (Object.hasOwn(artwork, id) ? artwork[id] : artwork.hills)
export const split = (value, separator = /[;\n]/) =>
  Array.isArray(value)
    ? value
    : String(value || '')
        .split(separator)
        .map((s) => s.trim())
        .filter(Boolean)
export const wordFields = {
  part: '',
  definition: '',
  example: '',
  translation: '',
  collocation: '',
  family: [],
  synonyms: [],
  antonyms: [],
  notes: '',
  tags: [],
  topic: '',
  level: '',
  meanings: [],
  examples: [],
  ipa: { us: '', uk: '' },
  favorite: false,
}

export const contentVersion = 5
export async function seed(oldStars = []) {
  if ((await db.meta.get('starter'))?.version >= contentVersion) return
  const [{ decks }, { lessons }, { default: questions }] = await Promise.all([
    import('../data/vocabulary'),
    import('../data/grammar'),
    import('../data/toeic.json'),
  ])

  return db.transaction('rw', db.tables, async () => {
    const now = Date.now()
    if (!((await db.meta.get('starter'))?.version >= contentVersion)) {
      const previous = await db.meta.get('starter')
      if (previous?.version && previous.version < contentVersion) {
        const snapshot = {}
        for (const table of db.tables)
          if (table.name !== 'meta') snapshot[table.name] = await table.toArray()
        await db.meta.put({
          id: 'before-update',
          backup: {
            format: 'folio-backup',
            version: 2,
            contentVersion: previous.version,
            exportedAt: now,
            tables: snapshot,
          },
        })
      }
      const lessonIds = new Set(await db.lessons.toCollection().primaryKeys())
      const wordIds = new Set(await db.words.toCollection().primaryKeys())
      for (const [index, { words, ...d }] of decks.entries()) {
        const prior = await db.decks.get(d.id)
        if (!prior)
          await db.decks.add(stamp({ ...d, cover: d.cover || d.id, position: index }, now))
        const existing = await db.words.bulkGet(words.map((w) => w.id))
        for (const old of existing) {
          if (
            old &&
            old.updatedAt === old.createdAt &&
            old.level === d.level &&
            old.deckId === d.id
          ) {
            const updated = words.find((w) => w.id === old.id)
            if (
              old.en === updated.en &&
              old.meaning === updated.meaning &&
              old.level !== updated.level
            )
              await db.words.update(old.id, { level: updated.level })
          }
        }
        await db.words.bulkAdd(
          words.flatMap((word, i) =>
            existing[i] || lessonIds.has(word.id)
              ? []
              : [
                  stamp(
                    {
                      ...wordFields,
                      ...word,
                      ...(prior?.deletedAt && {
                        deletedAt: prior.deletedAt,
                        deletedWith: prior.id,
                      }),
                      position: i,
                      level: word.level || d.level,
                      deckId: d.id,
                      favorite: oldStars.includes(word.id),
                    },
                    now,
                  ),
                ],
          ),
        )
      }
      const saved = await db.lessons.bulkGet(lessons.map((l) => l.id))
      await db.lessons.bulkAdd(
        lessons.flatMap((l, i) =>
          saved[i] || wordIds.has(l.id) ? [] : [stamp({ ...l, position: i, builtin: true }, now)],
        ),
      )
      for (const l of lessons) {
        const row = saved[lessons.indexOf(l)]
        if (row?.builtin) await db.lessons.update(l.id, { ...l, updatedAt: now })
      }
      const known = await db.questions.bulkGet(questions.map((q) => q.id))
      await db.questions.bulkAdd(
        questions.flatMap((q, i) => (known[i] ? [] : [stamp({ ...q, builtin: true }, now)])),
      )
      await db.meta.put({ id: 'starter', version: contentVersion })
    }
  })
}
export const activeWords = () => db.words.filter(live).toArray()
export async function readCatalog() {
  const [sets, words, grammar] = await Promise.all([
    db.decks.filter(live).toArray(),
    activeWords(),
    db.lessons.filter(live).toArray(),
  ])
  const order = (a, b) => (a.position ?? 1e6) - (b.position ?? 1e6) || a.createdAt - b.createdAt
  const rank = new Map(sets.sort(order).map((d, i) => [d.id, i]))
  const byDeck = Object.groupBy(
    words.sort((a, b) => rank.get(a.deckId) - rank.get(b.deckId) || order(a, b)),
    (w) => w.deckId,
  )
  const decks = sets
    .sort(order)
    .map((d) => ({ ...d, words: byDeck[d.id] ?? [], art: coverFor(d.cover) }))
  return {
    words,
    decks,
    lessons: grammar.sort(order),
    byId: Object.fromEntries(words.map((w) => [w.id, w])),
    deckById: Object.fromEntries(decks.map((d) => [d.id, d])),
  }
}
export function saveDeck(input) {
  return db.transaction('rw', db.decks, async () => {
    const title = input.title.trim()
    if (!title) throw Error('Vui lòng nhập tên bộ từ.')
    if (
      await db.decks
        .filter((d) => live(d) && d.id !== input.id && normalize(d.title) === normalize(title))
        .count()
    )
      throw Error('Tên bộ từ đã tồn tại.')
    const old = input.id ? await db.decks.get(input.id) : null
    if (input.id && !live(old)) throw Error('Không tìm thấy bộ từ.')
    return db.decks.put(
      stamp({
        ...old,
        title,
        subtitle: input.subtitle || '',
        level: input.level || '',
        cover: input.cover || 'hills',
      }),
    )
  })
}
export function saveWord(input) {
  return db.transaction('rw', db.decks, db.words, db.bookmarks, async () => {
    const en = input.en.trim(),
      meaning = input.meaning.trim()
    if (!en || !meaning) throw Error('Cần có từ và nghĩa.')
    const deck = await db.decks.get(input.deckId)
    if (!live(deck)) throw Error('Hãy chọn bộ từ đang sử dụng.')
    const old = input.id ? await db.words.get(input.id) : null
    if (input.id && !live(old)) throw Error('Từ đã bị xóa.')
    const item = stamp({ ...wordFields, level: deck.level, ...old, ...input, en, meaning })
    const same = await db.words
      .where('deckId')
      .equals(deck.id)
      .filter(
        (w) =>
          live(w) &&
          w.id !== input.id &&
          normalize(w.en) === normalize(en) &&
          normalize(w.meaning) === normalize(meaning),
      )
      .count()
    if (same) throw Error('Từ với nghĩa này đã có trong bộ.')
    if (old) await invalidateWords([old.id])
    return db.words.put(item)
  })
}
export async function invalidateWords(ids) {
  const set = new Set(ids)
  await db.bookmarks
    .filter(
      ({ value }) =>
        value?.items?.some((q) => set.has(q.wordId)) ||
        value?.test?.some((q) => set.has(q.wordId) && !q.part) ||
        value?.words?.some((w) => set.has(w.id)),
    )
    .delete()
}
export function bulkWords(ids, action, target) {
  return db.transaction('rw', db.decks, db.words, db.bookmarks, async () => {
    const rows = (await db.words.bulkGet([...new Set(ids)])).filter(live)
    if (['move', 'copy'].includes(action) && !live(await db.decks.get(target)))
      throw Error('Hãy chọn bộ đích.')
    const now = Date.now()
    if (['move', 'copy'].includes(action)) {
      const key = (w) => JSON.stringify([normalize(w.en), normalize(w.meaning)])
      const seen = new Set(
        (await db.words.where('deckId').equals(target).filter(live).toArray()).map(key),
      )
      for (const w of rows) {
        if (seen.has(key(w)))
          throw Error('Bộ đích đã có từ “' + w.en + '” cùng nghĩa. Chưa thay đổi từ nào.')
        seen.add(key(w))
      }
    }
    const updates = rows.map((w) => {
      if (action === 'delete') return { ...w, deletedAt: now, updatedAt: now }
      if (action === 'copy')
        return { ...w, id: uid(), deckId: target, createdAt: now, updatedAt: now }
      if (action === 'move') return { ...w, deckId: target, updatedAt: now }
      if (action === 'tag')
        return { ...w, tags: [...new Set([...w.tags, ...split(target, /[,;\n]/)])], updatedAt: now }
      return { ...w, favorite: action === 'star', updatedAt: now }
    })
    if (['move', 'delete'].includes(action)) await invalidateWords(ids)
    await db.words.bulkPut(updates)
    return updates.length
  })
}
export function trashDeck(id) {
  return db.transaction('rw', db.decks, db.words, db.bookmarks, async () => {
    const now = Date.now()
    const rows = db.words.where('deckId').equals(id).filter(live)
    await invalidateWords(await rows.primaryKeys())
    await rows.modify({ deletedAt: now, updatedAt: now, deletedWith: id })
    await db.decks.update(id, { deletedAt: now, updatedAt: now })
  })
}
export function recover(id, deck) {
  return db.transaction('rw', db.decks, db.words, async () => {
    if (deck) {
      await db.decks.update(id, { deletedAt: undefined, updatedAt: Date.now() })
      await db.words
        .where('deckId')
        .equals(id)
        .filter((w) => w.deletedWith === id)
        .modify({ deletedAt: undefined, deletedWith: undefined, updatedAt: Date.now() })
    } else {
      const row = await db.words.get(id)
      if (!live(await db.decks.get(row.deckId))) throw Error('Hãy khôi phục bộ từ trước.')
      await db.words.update(id, {
        deletedAt: undefined,
        deletedWith: undefined,
        updatedAt: Date.now(),
      })
    }
  })
}
