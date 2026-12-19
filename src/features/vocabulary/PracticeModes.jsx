import { lazy } from 'react'
import { startTest } from '../../repositories/toeic'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, Check, RotateCcw } from 'lucide-react'
import { useFolio, cue } from '../../stores/useFolio'
import { makeQuestions, shuffle, matchable, blankSentence } from '../../services/practice'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../database/db'
import Quiz from '../practice/Quiz'

const Exam = lazy(() => import('../practice/Toeic'))
function Matching({ deck, pool }) {
  const { pathname } = useLocation()
  const { remember, finish, bookmarks } = useFolio.getState()
  const previous = bookmarks[pathname]
  const [words, setWords] = useState(() => previous?.words ?? shuffle(pool))
  const [offset, setOffset] = useState(previous?.offset ?? 0)
  const [order, setOrder] = useState(() => previous?.order ?? shuffle(words.slice(0, 5)))
  const [matched, setMatched] = useState(() => previous?.matched ?? [])
  const [first, setFirst] = useState(null),
    [miss, setMiss] = useState(null)
  const [errors, setErrors] = useState(previous?.errors ?? 0)
  const [finished, end] = useState(false)
  useEffect(() => {
    if (!finished) remember(pathname, { words, offset, order, matched, errors })
  }, [pathname, remember, words, offset, order, matched, errors, finished])
  const group = words.slice(offset, offset + 5)
  const complete = matched.length === group.length
  const last = offset + group.length === words.length
  function choose(word, col) {
    if (!miss && first && first.col !== col) {
      const w = col ? first.word : word
      const answer = col ? word : first.word
      useFolio.getState().recordAnswer(
        {
          id: 'match-' + w.id,
          wordId: w.id,
          type: 'match',
          prompt: w.en,
          instruction: 'Ghi nghĩa tiếng Việt',
          answer: w.meaning,
          alternatives: w.meanings,
          explanation: w.en + ' · ' + w.meaning + ' ' + w.example,
        },
        answer.meaning,
        w.id === answer.id,
      )
    }
    if (miss || !first || first.col === col) {
      setFirst({ word, col })
      setMiss(null)
    } else if (first.word.id === word.id) {
      setMatched([...matched, word.id])
      setFirst(null)
    } else {
      setMiss({ word, col })
      setErrors(errors + 1)
    }
  }
  function next() {
    if (last) {
      remember(pathname, null)
      finish(deck.id, deck.title, 'Ghép thẻ · ' + words.length + ' cặp, ' + errors + ' lần sai')
      cue('lesson')
      end(true)
    } else {
      setOrder(shuffle(words.slice(offset + 5, offset + 10)))
      setOffset(offset + 5)
      setMatched([])
    }
  }
  if (finished)
    return (
      <div className="paper session-result">
        <span className="eyebrow">Kết quả buổi học</span>
        <h2>Đã ghép {words.length} cặp từ</h2>
        <p>{errors} lần ghép chưa đúng</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            className="btn secondary"
            onClick={() => {
              const all = shuffle(pool)
              setWords(all)
              setOffset(0)
              setOrder(shuffle(all.slice(0, 5)))
              setMatched([])
              setErrors(0)
              end(false)
            }}
          >
            <RotateCcw />
            Ghép lại
          </button>
          <Link className="btn" to="/">
            Về Hôm nay
          </Link>
        </div>
      </div>
    )
  return (
    <section className="paper quiz">
      <div className="quiz-top">
        <h2>Ghép từ với nghĩa</h2>
        <small>
          {offset + matched.length}/{words.length} cặp
        </small>
      </div>
      <div className="pairing">
        {[group, order].map((list, col) => (
          <div key={col}>
            {list.map((word) => {
              const correct = matched.includes(word.id)
              const chosen = first?.col === col && first.word.id === word.id
              const error = miss && (chosen || (miss.col === col && miss.word.id === word.id))
              return (
                <button
                  key={word.id}
                  className={correct ? 'right' : error ? 'wrong' : ''}
                  disabled={correct}
                  aria-pressed={chosen}
                  onClick={() => choose(word, col)}
                >
                  {correct && <Check size={15} />}
                  {col ? word.meaning : word.en}
                </button>
              )
            })}
          </div>
        ))}
      </div>
      {complete ? (
        <div className="quiz-footer">
          <button className="btn ml-auto" onClick={next}>
            {last ? 'Xem kết quả' : 'Nhóm tiếp theo'}
            <ArrowRight />
          </button>
        </div>
      ) : (
        <p className={miss ? 'error' : ''} role="status">
          {miss ? 'Hai thẻ chưa khớp. Chọn lại một cặp nhé.' : 'Chọn một thẻ ở mỗi cột.'}
        </p>
      )}
    </section>
  )
}

const names = {
  hoc: 'Học',
  viet: 'Luyện viết',
  'dien-tu': 'Điền từ',
  'trac-nghiem': 'Trắc nghiệm',
  ghep: 'Ghép thẻ',
  'kiem-tra': 'Kiểm tra từ vựng',
}
export default function PracticeModes({ deck, mode }) {
  const { pathname } = useLocation()
  const weak = useLiveQuery(
    async () =>
      (await db.mistakes.filter((m) => !m.resolved && !m.question.lessonId).toArray()).map(
        (m) => m.question.wordId,
      ),
    [],
    [],
  )
  const [previous] = useState(() => useFolio.getState().bookmarks[pathname])
  const [run, start] = useState(previous?.items || previous?.words)
  const [exam, test] = useState(previous?.test ? previous : null)
  const [minutes, time] = useState(0)
  const [star, only] = useState(false)
  const [kind, change] = useState(mode === 'kiem-tra' ? 'mix' : mode)
  const [retry, toggle] = useState(false)
  const [limit, set] = useState(Math.min(deck.words.length, mode === 'kiem-tra' ? 5 : 20))
  const weakSet = new Set(weak)
  const pool = deck.words.filter(
    (w) =>
      (!star || w.favorite) &&
      (!retry || weakSet.has(w.id)) &&
      (!['blank', 'dien-tu'].includes(kind) || blankSentence(w)),
  )
  const count = kind === 'ghep' ? matchable(pool).length : pool.length
  if (exam) return <Exam initial={exam} deck={deck} onBack={() => test(null)} />
  if (run)
    return mode === 'ghep' ? (
      <Matching deck={deck} pool={run} />
    ) : (
      <Quiz
        questions={run}
        title={deck.title + ' · ' + names[mode]}
        completionId={deck.id}
        back={{ to: '/tu-vung/' + deck.id, name: 'Về bộ từ' }}
      />
    )
  return (
    <form
      className="paper quiz"
      onSubmit={(e) => {
        e.preventDefault()
        if (mode === 'kiem-tra' && count) {
          const exam = startTest(
            makeQuestions(pool, kind, limit, weak, deck.words),
            'test',
            minutes,
          )
          useFolio.getState().remember(pathname, exam)
          test(exam)
        } else if (count)
          start(
            kind === 'ghep'
              ? matchable(shuffle(pool)).slice(0, limit)
              : makeQuestions(pool, kind, limit, weak, deck.words),
          )
      }}
    >
      <h2>{names[mode]}</h2>
      {mode === 'kiem-tra' && (
        <label className="setting mt-5">
          Dạng câu hỏi
          <select value={kind} onChange={(e) => change(e.target.value)}>
            <option value="mix">Kết hợp</option>
            <option value="meaning">Chọn nghĩa</option>
            <option value="english">Chọn từ</option>
            <option value="true">Đúng hoặc sai</option>
            <option value="write">Luyện viết</option>
            <option value="blank">Điền từ</option>
          </select>
        </label>
      )}

      {mode === 'kiem-tra' && (
        <label className="setting">
          Thời gian (phút) · 0 để tắt đồng hồ
          <input
            aria-label="Thời gian kiểm tra"
            type="number"
            min="0"
            max="240"
            className="compact-select"
            value={minutes}
            onChange={(e) => time(Number(e.target.value))}
          />
        </label>
      )}
      <label className="setting">
        Chỉ từ có sao
        <input type="checkbox" className="switch" checked={star} onChange={() => only(!star)} />
      </label>
      <label className="setting">
        Chỉ luyện từ đã sai
        <input type="checkbox" className="switch" checked={retry} onChange={() => toggle(!retry)} />
      </label>
      {!!count && (
        <label className="setting">
          Số câu hỏi · tối đa {count}
          <input
            aria-label="Số câu hỏi"
            className="compact-select"
            type="number"
            required
            min="1"
            max={count}
            value={Math.min(limit, count) || ''}
            onChange={(e) => set(+e.target.value)}
          />
        </label>
      )}
      {count < deck.words.length && (
        <p className="tip mt-4">
          {retry ? 'Chỉ dùng từ có lỗi chưa giải quyết. ' : ''}
          {kind === 'ghep'
            ? 'Loại cặp trùng từ hoặc nghĩa.'
            : ['blank', 'dien-tu'].includes(kind)
              ? 'Cần câu ví dụ chứa đúng một lần từ cần điền.'
              : ''}{' '}
          Có {count} từ phù hợp.
        </p>
      )}
      {deck.words.length === 1 && kind !== 'ghep' && (
        <p className="mt-3">Khi thiếu phương án phân biệt, Folio dùng câu hỏi viết.</p>
      )}
      <div className="quiz-footer">
        <button className="btn ml-auto" disabled={!count}>
          Bắt đầu
          <ArrowRight />
        </button>
      </div>
    </form>
  )
}
