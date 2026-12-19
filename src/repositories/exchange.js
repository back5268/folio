import { db, tables, stamp, uid, live } from '../database/db'
import { contentVersion, wordFields, invalidateWords } from './catalog'
import { checkBackup, incomingWord, validateReviews } from '../services/validation'
import { normalize } from '../services/practice'
const all = (names) =>
  Promise.all(names.map(async (name) => [name, await db.table(name).toArray()])).then(
    Object.fromEntries,
  )
export const backup = () =>
  db.transaction('r', tables, async () => ({
    format: 'folio-backup',
    version: 2,
    contentVersion,
    exportedAt: Date.now(),
    tables: await all(tables),
  }))
export const inspectBackup = (payload) => checkBackup(payload, tables)
export async function restore(payload, replace = false) {
  const data = inspectBackup(payload)
  return db.transaction('rw', [...tables, 'meta'], async () => {
    let count = 0
    for (const name of tables) {
      const table = db.table(name)
      if (replace) await table.clear()
      const keys = new Set(replace ? [] : await table.toCollection().primaryKeys())
      const rows = data[name].filter((row) => !keys.has(row.id))
      await table.bulkAdd(rows)
      count += rows.length
    }
    checkBackup({ format: 'folio-backup', version: 2, tables: await all(tables) }, tables)
    if (replace) {
      await db.meta.delete('before-update')
      if (!Number.isInteger(payload.contentVersion) || payload.contentVersion < contentVersion)
        await db.meta.delete('starter')
    }
    return count
  })
}
export function jsonWords(value) {
  const rows = value.decks
    ? value.decks.flatMap((d) => d.words.map((w) => ({ ...w, deck: d.title })))
    : Array.isArray(value)
      ? value
      : value.words || [value]
  return rows.map((w, i) => {
    if (!w || typeof w !== 'object') return { line: i + 1, error: 'Cần đối tượng từ vựng.' }
    const word = { ...w, en: w.en ?? w.word, part: w.part ?? w.partOfSpeech }
    if (typeof w.ipa === 'string') word.ipa = { us: w.ipa, uk: w.ipaUK || '' }
    if (!word.part) delete word.part
    return { word, line: i + 1 }
  })
}
export function planWords(rows, catalog, target = '') {
  const decks = new Map(catalog.decks.map((d) => [normalize(d.title), d]))
  const fallback = catalog.decks[0]?.title || 'Từ mới'
  const known = Map.groupBy(catalog.words, (w) => w.deckId + '\n' + normalize(w.en))
  const seen = new Set()
  const newDecks = new Map()
  const planned = rows.map(({ word: w, line, error }) => {
    const invalid = (message) => ({
      line,
      error: message,
      en: typeof w?.en === 'string' ? w.en : '',
      meaning: typeof w?.meaning === 'string' ? w.meaning : '',
    })
    if (error) return invalid(error)
    const result = incomingWord.safeParse(w)
    if (!result.success)
      return invalid('Kiểm tra từ, nghĩa và định dạng ' + result.error.issues[0].path.join('.'))
    const name = target || w.deck || w.topic || fallback
    if (typeof name !== 'string' || !name.trim()) return invalid('Tên bộ từ chưa hợp lệ.')
    const key = normalize(name)
    if (!decks.has(key) && !newDecks.has(key))
      newDecks.set(key, { id: uid(), title: name.trim(), cover: 'hills', level: '', subtitle: '' })
    const deck = decks.get(key) || newDecks.get(key)
    const hash = deck.id + '\n' + normalize(w.en)
    if (seen.has(hash)) return invalid('Trùng trong tệp.')
    seen.add(hash)
    const matches = known.get(hash) || []
    const old =
      matches.length < 2
        ? matches[0]
        : matches.find((old) => normalize(old.meaning) === normalize(w.meaning))
    if (!old && matches.length > 1)
      return invalid('Có nhiều thẻ cùng từ. Hãy chọn thẻ cần sửa trong thư viện.')
    const fields = Object.fromEntries(
      Object.entries(result.data).filter(([, v]) =>
        Array.isArray(v) ? v.length : v !== '' && v !== undefined,
      ),
    )
    if (old?.ipa && fields.ipa)
      fields.ipa = { us: fields.ipa.us || old.ipa.us, uk: fields.ipa.uk || old.ipa.uk }
    if (old?.notes && fields.notes && old.notes !== fields.notes)
      fields.notes = old.notes.includes(fields.notes) ? old.notes : old.notes + '\n' + fields.notes
    if (old?.tags && fields.tags) fields.tags = [...new Set([...old.tags, ...fields.tags])]
    const item = { ...wordFields, ...old, ...fields, deckId: deck.id, id: old?.id || uid() }
    return { line, en: item.en, meaning: item.meaning, deck: deck.title, item, old }
  })
  return { planned, newDecks: [...newDecks.values()] }
}
export function commitWords(plan, update) {
  return db.transaction('rw', db.decks, db.words, db.bookmarks, async () => {
    const kept = plan.planned.filter((x) => !x.error && (!x.old || update))
    if (!kept.length) throw Error('Không có dòng mới để nhập.')
    const now = Date.now()
    const decks = await db.decks.filter(live).toArray()
    const current = Map.groupBy(
      await db.words.filter(live).toArray(),
      (w) => w.deckId + '\n' + normalize(w.en),
    )
    const changed = () => {
      throw Error('Dữ liệu đã thay đổi. Hãy xem lại trước khi nhập.')
    }
    for (const d of plan.newDecks)
      if (decks.some((c) => normalize(c.title) === normalize(d.title))) changed()
    const keys = new Set([...decks, ...plan.newDecks].map((d) => d.id))
    for (const { old, item } of kept) {
      const matches = current.get(item.deckId + '\n' + normalize(item.en)) || []
      const match = matches.find((w) => w.id === old?.id)
      if (!old && matches.length) changed()
      if (!keys.has(item.deckId) || old?.id !== match?.id || old?.updatedAt !== match?.updatedAt)
        changed()
    }
    await db.decks.bulkAdd(plan.newDecks.map((d) => stamp(d, now)))
    await invalidateWords(kept.filter((x) => x.old).map((x) => x.old.id))
    await db.words.bulkPut(kept.map((x) => stamp(x.item, now)))
    return kept.length
  })
}
export function importReviews({ cards, reviews }) {
  return db.transaction('rw', db.cards, db.reviews, db.words, db.lessons, async () => {
    validateReviews(cards, reviews)
    let count = 0
    for (const c of cards) {
      if (!(await (c.grammar ? db.lessons : db.words).get(c.id)))
        throw Error('Thẻ hoặc liên kết không hợp lệ.')
      if (await db.cards.get(c.id)) continue
      const events = reviews.filter((r) => r.cardId === c.id)

      await db.cards.add(c)
      await db.reviews.bulkAdd(events)
      count++
    }
    return count
  })
}
