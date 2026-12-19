import { NextStep, useNextStep } from '../today/NextStep'
import { completeActivity, useSession } from '../../stores/session'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useCatalog } from '../../hooks/useCatalog'
import { useDaily } from '../../hooks/useDaily'
import { uid } from '../../database/db'
import { rate } from '../../repositories/reviews'
import { useFolio, onFailure, notify, cue } from '../../stores/useFolio'
import { PageHeading, BackLink } from '../../components/UI'
import { Field } from '../../components/Fields'
import { Lookup } from '../../components/Lookup'
import { grade } from '../../services/practice'
import { Ratings } from './Ratings'
import './ratings.css'
const prompts = ['Công thức', 'Cách dùng', 'Dấu hiệu', 'Lỗi thường gặp', 'Ví dụ', 'Vận dụng']
function ShortCard({ lesson: l, card, last }) {
  const count = card?.reps || 0
  const [mode, choose] = useState(count % 6)
  const [shown, show] = useState(false),
    [response, set] = useState(''),
    [busy, lock] = useState(false)
  const [run, renew] = useState(uid)
  const { recordAnswer, sessionId } = useFolio.getState()
  const q = l.questions[Math.floor(count / 6) % l.questions.length]
  const example = (l.examples || [l.example])[Math.floor(count / 6) % (l.examples?.length || 1)]
  const prompt = [
    'Nêu công thức chính.',
    l.formula,
    'Có những dấu hiệu nào?',
    l.mistake[0],
    example[1],
    q?.prompt,
  ][mode]
  const answer = [
    l.formula,
    l.use,
    l.cue,
    l.mistake[1] + ' · ' + l.mistake[2],
    example[0],
    q?.answer + ' · ' + q?.explanation,
  ][mode]
  async function rating(rating) {
    if (busy) return
    lock(true)
    try {
      const saved = await rate({ id: l.id, grammar: true, run, rating, sessionId })
      if (saved && last) await completeActivity('/on-tap/ngu-phap')
      cue('card')
      notify(saved ? 'Đã cập nhật lịch ôn ngữ pháp.' : 'Luyện thêm · giữ lịch ôn hiện tại.')
      renew(uid())
      show(false)
      set('')
      choose((mode + 1) % (q ? 6 : 5))
    } catch (e) {
      onFailure(e)
    } finally {
      lock(false)
    }
  }
  return (
    <section className="panel paper stack">
      <div className="actions">
        <Link className="text-link grow" to={'/ngu-phap/' + l.id}>
          {l.title}
        </Link>
        <select
          className="compact-select"
          aria-label="Nội dung ôn"
          value={mode}
          onChange={(e) => {
            choose(+e.target.value)
            show(false)
            set('')
          }}
        >
          {prompts.slice(0, q ? 6 : 5).map((label, i) => (
            <option value={i} key={label}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <h2>
        <Lookup>{prompt}</Lookup>
      </h2>
      {mode === 5 && !shown && (
        <Field
          label={q.instruction}
          value={response}
          onChange={(e) => set(e.target.value)}
          choices={q.options ? [['', 'Chọn đáp án'], ...q.options] : null}
        />
      )}
      {shown ? (
        <>
          <div className="tip">
            {mode === 5 && response && (
              <p>
                {['translation', 'transform'].includes(q.type)
                  ? 'Tự đối chiếu với gợi ý'
                  : grade(q, response)
                    ? 'Chính xác'
                    : 'Xem lại đáp án'}{' '}
                · {response}
              </p>
            )}
            {answer}
          </div>
          <Ratings id={l.id} onRate={rating} busy={busy} />
        </>
      ) : (
        <button
          className="btn"
          onClick={() => {
            if (mode === 5 && response && !['translation', 'transform'].includes(q.type))
              recordAnswer(q, response, grade(q, response))
            show(true)
          }}
        >
          Xem đáp án
        </button>
      )}
      <small>
        {card
          ? 'Lịch ôn · ' + new Date(card.due).toLocaleString('vi-VN')
          : 'Tự đánh giá để bắt đầu lịch ôn.'}
      </small>
    </section>
  )
}
export default function GrammarReview() {
  const { lessons } = useCatalog()
  const daily = useDaily()
  const [params] = useSearchParams()
  const step = useNextStep()
  const row = useSession((s) => s.row)
  const planned = step && row.plan[row.index].ids
  const [id, pick] = useState(params.get('bai') || '')
  if (!daily) return null
  const due = planned && daily.grammarDue.filter((c) => planned.includes(c.id))
  if (due && (!due.length || step.completed))
    return (
      <section className="panel stack paper">
        <h2>Đã ôn xong nhóm ngữ pháp</h2>
        <NextStep />
      </section>
    )
  const current = due
    ? lessons.find((l) => l.id === due[0].id)
    : lessons.find((l) => l.id === (id || daily.grammarDue[0]?.id)) || daily.grammar
  return (
    <>
      <BackLink to="/on-tap">Ôn tập</BackLink>
      <PageHeading title="Ôn nhanh ngữ pháp" subtitle={daily.grammarDue.length + ' bài đến hạn'} />
      {current && (
        <>
          {!planned && (
            <Field
              label="Bài học"
              choices={lessons.map((l) => [l.id, l.title])}
              value={current.id}
              onChange={(e) => pick(e.target.value)}
            />
          )}
          <ShortCard
            last={due?.length === 1}
            lesson={current}
            key={current.id}
            card={daily.cards.find((c) => c.id === current.id)}
          />
        </>
      )}
    </>
  )
}
