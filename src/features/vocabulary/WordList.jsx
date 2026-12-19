import './wordDetails.css'
import { skills, wordEvidence, readyForSkills } from '../../services/courseActivities'
import { pathTo, units } from '../../data/path'
import { relatedLessons } from '../../data/curriculum'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Search as SearchIcon, PenLine } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { AudioButton, StarButton, Dialog, Search } from '../../components/UI'
import { Field, Confirm } from '../../components/Fields'
import { db, localDate } from '../../database/db'
import { fold } from '../../services/practice'
import { useCatalog } from '../../hooks/useCatalog'
import { bulkWords } from '../../repositories/catalog'
import { clearStale, notify, onFailure, useFolio } from '../../stores/useFolio'
import { EditWord } from './Editors'
export const states = ['Chưa học', 'Đang học', 'Đang ôn', 'Học lại']
export function WordDetails({ word: initial, onClose }) {
  const { byId, lessons, deckById } = useCatalog()
  const word = byId[initial.id] || initial
  const [edit, set] = useState(false)
  const history = useLiveQuery(
    () => db.reviews.where('cardId').equals(word.id).reverse().sortBy('at'),
    [word.id],
    [],
  )
  const evidence = useLiveQuery(
    async () => wordEvidence(await db.answers.where('wordId').equals(word.id).toArray()),
    [word.id],
    [],
  )
  const inUnits = units.filter((u) => u.wordIds.includes(word.id))
  const related = lessons.filter(
    (l) =>
      inUnits.some((u) => u.lessonId === l.id) ||
      relatedLessons[word.id]?.includes(l.id) ||
      [...l.questions, ...(l.final || [])].some((q) => q.wordId === word.id) ||
      l.parts.some((p) => p[3] === word.id),
  )
  if (edit) return <EditWord word={word} onClose={onClose} />
  return (
    <Dialog title={word.en} onClose={onClose} className="word-details editor">
      <div className="actions">
        <p className="grow">
          {[word.part, word.meaning, ...word.meanings].filter(Boolean).join(' · ')}
        </p>
        <AudioButton text={word.en} />
        <StarButton word={word} />
      </div>
      <small>
        {[word.ipa.us && 'Mỹ ' + word.ipa.us, word.ipa.uk && 'Anh ' + word.ipa.uk, word.level]
          .filter(Boolean)
          .join(' · ')}
      </small>
      {word.definition && <p>{word.definition}</p>}
      {[[word.example, word.translation], ...word.examples].map(
        ([example, vi], i) =>
          example && (
            <div className="tip my-4" key={i}>
              <div className="flex items-center justify-between">
                <strong lang="en">{example}</strong>
                <AudioButton text={example} sentence />
              </div>
              <p>{vi}</p>
            </div>
          ),
      )}
      {Object.entries({
        'Cụm từ thường gặp': word.collocation,
        'Họ từ': word.family,
        'Đồng nghĩa': word.synonyms,
        'Trái nghĩa': word.antonyms,
        'Chủ đề và nhãn': [word.topic, ...word.tags].filter(Boolean),
        'Ghi chú': word.notes,
      }).map(
        ([label, content]) =>
          !!content?.length && (
            <div key={label}>
              <h3>{label}</h3>
              <p className="whitespace-pre-wrap">
                {Array.isArray(content) ? content.join(' · ') : content}
              </p>
            </div>
          ),
      )}
      <h3>Bộ từ</h3>
      <Link className="text-link" to={'/tu-vung/' + word.deckId} onClick={onClose}>
        {deckById[word.deckId]?.title}
        <ChevronRight size={16} />
      </Link>
      {inUnits.map((u) => (
        <div key={u.id}>
          <Link
            className="text-link"
            to={'/lo-trinh?bac=' + u.level + '&unit=' + u.id}
            onClick={onClose}
          >
            {u.level} · Unit {u.number} · {u.title}
            <ChevronRight size={16} />
          </Link>
        </div>
      ))}
      {!!related.length && <h3>Ngữ pháp liên quan</h3>}
      {related.map((l) => (
        <div key={l.id}>
          <Link className="text-link" to={'/ngu-phap/' + l.id} onClick={onClose}>
            {l.title}
            <ChevronRight size={16} />
          </Link>
        </div>
      ))}
      <h3>Kỹ năng đã làm đúng · {evidence.length}/5</h3>
      <p>
        {Object.entries(skills)
          .map(([id, name]) => (evidence.includes(id) ? '✓ ' : '○ ') + name)
          .join(' · ')}
      </p>
      <small>Tính theo câu gần nhất của từng dạng. Đặt câu do bạn tự đánh giá.</small>
      <div>
        {readyForSkills(word) ? (
          <Link className="text-link" onClick={onClose} to={pathTo(word.id, 'tu')}>
            Luyện 5 kỹ năng <ChevronRight size={16} />
          </Link>
        ) : (
          <small>Thêm ví dụ chứa từ và bản dịch để luyện đủ các dạng.</small>
        )}
      </div>
      <h3>Lịch sử ôn · {history.length} lượt</h3>
      {history.length > 0 && (
        <>
          <p>Lần tiếp theo · {new Date(history[0].due).toLocaleString('vi-VN')}</p>
          <details>
            <summary>Xem từng lần</summary>
            {history.map((h) => (
              <p key={h.id}>
                {new Date(h.at).toLocaleString('vi-VN')} ·{' '}
                {['', 'Chưa nhớ', 'Khó', 'Đã nhớ', 'Dễ'][h.rating]}
              </p>
            ))}
          </details>
        </>
      )}
      <button className="btn secondary mt-5" onClick={() => set(true)}>
        <PenLine />
        Sửa từ
      </button>
    </Dialog>
  )
}
export function searchWords(words, query, deckById = {}) {
  const q = fold(query)
  return q
    ? words.filter((w) =>
        fold(
          [
            w.en,
            w.meaning,
            ...w.meanings,
            w.topic,
            ...w.tags,
            w.level,
            w.part,
            deckById[w.deckId]?.title,
            localDate(w.createdAt),
          ].join(' '),
        ).includes(q),
      )
    : words
}
const sorts = [
  ['', 'Thứ tự trong bộ'],
  ['az', 'A đến Z'],
  ['date', 'Thêm gần đây'],
  ['last', 'Ôn gần nhất'],
  ['strength', 'Độ ổn định tăng dần'],
  ['wrong', 'Sai nhiều nhất'],
  ['next', 'Lần ôn kế tiếp'],
]
const operations = [
  ['star', 'Thêm sao'],
  ['unstar', 'Bỏ sao'],
  ['move', 'Chuyển sang bộ'],
  ['copy', 'Sao chép sang bộ'],
  ['tag', 'Thêm nhãn'],
  ['delete', 'Chuyển vào thùng rác'],
]
function Bulk({ words, done }) {
  const { decks } = useCatalog()
  const [op, set] = useState('star'),
    [target, choose] = useState(''),
    [tag, type] = useState('')
  const apply = async () => {
    try {
      const n = await bulkWords(
        words.map((w) => w.id),
        op,
        op === 'tag' ? tag : target,
      )
      await clearStale()
      done()
      notify('Đã cập nhật ' + n + ' từ.')
    } catch (e) {
      onFailure(e)
    }
  }
  return (
    <div className="actions mb-3">
      <strong>{words.length} từ</strong>
      <Field
        label="Thao tác"
        choices={operations}
        value={op}
        onChange={(e) => set(e.target.value)}
      />
      {['move', 'copy'].includes(op) && (
        <Field
          label="Bộ đích"
          choices={[['', 'Chọn bộ'], ...decks.map((d) => [d.id, d.title])]}
          value={target}
          onChange={(e) => choose(e.target.value)}
        />
      )}
      {op === 'tag' && <Field label="Nhãn" value={tag} onChange={(e) => type(e.target.value)} />}
      {op === 'delete' ? (
        <Confirm onConfirm={apply}>Xóa {words.length} từ đã chọn?</Confirm>
      ) : (
        <button className="btn" disabled={op === 'tag' && !tag.trim()} onClick={apply}>
          Áp dụng
        </button>
      )}
    </div>
  )
}
export function WordList({ words, lookup = false }) {
  const { deckById } = useCatalog()
  const [query, setQuery] = useState(''),
    [selected, select] = useState(null),
    [limit, more] = useState(50),
    [filters, set] = useState({}),
    [ids, pick] = useState(null)
  const accent = useFolio((s) => s.preferences.accent)
  const cards = useLiveQuery(
    async () => Object.fromEntries((await db.cards.toArray()).map((c) => [c.id, c])),
    [],
    {},
  )
  const wrong = useLiveQuery(
    async () => {
      const sum = {}
      for (const m of await db.mistakes.toArray()) {
        const id = m.question.wordId
        if (id && !m.question.lessonId) sum[id] = (sum[id] || 0) + m.count
      }
      return sum
    },
    [],
    {},
  )
  const card = (w) => cards[w.id] || {}
  const order = {
    az: (a, b) => a.en.localeCompare(b.en),
    date: (a, b) => b.createdAt - a.createdAt,
    last: (a, b) => (card(b).last_review || 0) - (card(a).last_review || 0),
    strength: (a, b) => (card(a).stability || 0) - (card(b).stability || 0),
    wrong: (a, b) => (wrong[b.id] || 0) - (wrong[a.id] || 0),
    next: (a, b) => (card(a).due || Infinity) - (card(b).due || Infinity),
  }
  const filtered = searchWords(words, query, deckById).filter(
    (w) =>
      (!filters.part || w.part === filters.part) &&
      (!filters.level || w.level === filters.level) &&
      (!filters.date || filters.date === localDate(w.createdAt)) &&
      (!filters.state || filters.state === states[card(w).state || 0]) &&
      (!filters.star || w.favorite) &&
      (!filters.wrong || wrong[w.id] >= 2),
  )
  if (order[filters.sort]) filtered.sort(order[filters.sort])
  const chosen = ids ? filtered.filter((w) => ids.has(w.id)) : []
  const props = (key) => ({
    value: filters[key] || '',
    onChange: (e) => set({ ...filters, [key]: e.target.value }),
  })
  const values = (k) => [['', 'Tất cả'], ...new Set(words.map((w) => w[k]).filter(Boolean))]
  return (
    <div className="paper word-list">
      <div className="word-list-header">
        <h2>
          {lookup ? 'Kết quả tìm kiếm' : 'Danh sách từ'} <span>({filtered.length})</span>
        </h2>
        {!lookup && (
          <label className="search">
            <SearchIcon size={18} />
            <Search value={query} setValue={setQuery} placeholder="Tìm từ, nghĩa, chủ đề, nhãn…" />
          </label>
        )}
      </div>
      <div className="actions mb-3">
        <button className="text-link" onClick={() => set({ ...filters, show: !filters.show })}>
          {filters.show ? 'Ẩn bộ lọc' : 'Lọc và sắp xếp'}
        </button>
        <button className="text-link ml-auto" onClick={() => pick(ids ? null : new Set())}>
          {ids ? 'Hủy chọn' : 'Chọn nhiều'}
        </button>
        {ids && (
          <button className="text-link" onClick={() => pick(new Set(filtered.map((w) => w.id)))}>
            Chọn tất cả
          </button>
        )}
      </div>
      {filters.show && (
        <div className="stack mb-4">
          <div className="fields">
            <Field label="Loại từ" choices={values('part')} {...props('part')} />
            <Field label="Trình độ" choices={values('level')} {...props('level')} />
            <Field label="Ghi nhớ" choices={[['', 'Tất cả'], ...states]} {...props('state')} />
            <Field label="Ngày thêm" type="date" {...props('date')} />
            <Field label="Sắp xếp" choices={sorts} {...props('sort')} />
          </div>
          <div className="actions">
            {[
              ['star', 'Có sao'],
              ['wrong', 'Sai từ hai lần'],
            ].map(([k, label]) => (
              <label key={k}>
                <input
                  type="checkbox"
                  checked={!!filters[k]}
                  onChange={() => set({ ...filters, [k]: !filters[k] })}
                />{' '}
                {label}
              </label>
            ))}
            <button className="text-link" onClick={() => set({})}>
              Xóa bộ lọc
            </button>
          </div>
        </div>
      )}
      {!!chosen.length && <Bulk words={chosen} done={() => pick(null)} />}
      {!filtered.length && <p className="py-6">Không tìm thấy từ phù hợp.</p>}
      {filtered.slice(0, limit).map((word) => (
        <div className="word-row" key={word.id}>
          <button onClick={() => select(word.id)}>
            <span>
              <b lang="en">{word.en}</b>
              <small>{word.ipa[accent]}</small>
            </span>
            <span>
              {word.meaning}
              <small>
                {[
                  word.part,
                  states[card(word).state || 0],
                  wrong[word.id] && wrong[word.id] + ' lần sai',
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </small>
            </span>
          </button>
          {ids ? (
            <input
              type="checkbox"
              aria-label={'Chọn ' + word.en}
              checked={ids.has(word.id)}
              onChange={() => {
                const next = new Set(ids)
                if (!next.delete(word.id)) next.add(word.id)
                pick(next)
              }}
            />
          ) : (
            <>
              <AudioButton text={word.en} />
              <StarButton word={word} />
            </>
          )}
        </div>
      ))}
      {filtered.length > limit && (
        <button className="btn secondary mt-4" onClick={() => more(limit + 50)}>
          Xem thêm
        </button>
      )}
      {selected && words.find((w) => w.id === selected) && (
        <WordDetails word={words.find((w) => w.id === selected)} onClose={() => select(null)} />
      )}
    </div>
  )
}
