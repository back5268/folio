import { NextStep } from '../today/NextStep'
import { completeActivity } from '../../stores/session'
import { includesWord } from '../../services/courseActivities'
import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, Check, ChevronDown, CircleCheck, CircleX, RotateCcw } from 'lucide-react'
import { useFolio, cue } from '../../stores/useFolio'
import { useShortcuts } from '../../hooks/useShortcuts'
import { Passage } from './Passage'
import { Lookup, Related } from '../../components/Lookup'
import { openTypes } from '../../data/curriculum'
import { Progress } from '../../components/UI'
import { uid } from '../../database/db'
import { grade } from '../../services/practice'
import './practice.css'

function Results({ answers, lessonId, restart, summary, back, kind }) {
  const wrong = answers.filter((a) => !a.correct)
  return (
    <section className="paper quiz-results">
      <div className="text-center">
        <div className="eyebrow justify-center">Kết quả buổi học</div>
        <h2>
          Đúng {answers.length - wrong.length}/{answers.length} câu
        </h2>
        <p>
          {wrong.length
            ? 'Xem lại lời giải và luyện thêm các câu chưa đúng.'
            : 'Bạn đã trả lời đúng tất cả câu hỏi.'}
        </p>
        {kind === 'sentence' && (
          <p>
            {answers.some((a) => a.correct && a.question.requiredWord)
              ? 'Đã tự đánh giá câu viết.'
              : 'Cần hoàn thành câu tự viết để qua phần đặt câu.'}
          </p>
        )}
        {kind === 'recall' && (
          <p>
            {wrong.length
              ? 'Các từ viết sai sẽ trở lại trong kế hoạch sau.'
              : 'Đã viết đúng nhóm từ này.'}
          </p>
        )}
        {summary && <p className="tip mt-4">{summary}</p>}
      </div>
      <div className="result-actions">
        <button className="btn secondary" onClick={() => restart()}>
          <RotateCcw />
          Làm lại
        </button>
        {!!wrong.length && (
          <button className="btn" onClick={() => restart(wrong.map((a) => a.question))}>
            Luyện lại câu sai
          </button>
        )}
        <NextStep
          fallback={
            <Link className={wrong.length ? 'text-link' : 'btn'} to={back.to}>
              {back.name}
              <ArrowRight />
            </Link>
          }
        />
      </div>
      {lessonId && (
        <Link className="text-link" to={'/on-tap/ngu-phap?bai=' + lessonId}>
          Ôn nhanh và đặt lịch
        </Link>
      )}
      <h3>Đáp án và giải thích</h3>
      {answers.map(({ question, value, correct }, i) => (
        <details key={question.id} className="result-row" open={!correct}>
          <summary>
            {correct ? (
              <CircleCheck size={19} className="success" />
            ) : (
              <CircleX size={19} className="error" />
            )}
            <span>
              {i + 1}. {question.prompt}
            </span>
            <ChevronDown size={17} />
          </summary>
          <p>
            Bạn chọn <strong>{value || 'Bỏ qua'}</strong> · Đáp án{' '}
            <strong>{question.answer}</strong>
          </p>
          {question.translation && <p>{question.translation}</p>}
          <p>{question.explanation}</p>
          <Related q={question} />
        </details>
      ))}
    </section>
  )
}

export default function Quiz({
  questions,
  title,
  completionId,
  courseId,
  lessonId,
  kind,
  summary,
  back = { to: '/', name: 'Về Hôm nay' },
  resume = true,
}) {
  const { pathname } = useLocation()
  const { recordAnswer, remember, finish } = useFolio.getState()
  const [round, setRound] = useState(() => {
    const bookmark = useFolio.getState().bookmarks[pathname]
    return resume && bookmark?.items
      ? bookmark
      : { items: questions, answers: [], run: uid(), started: Date.now() }
  })
  const { items, answers, checked = false, assessing } = round
  const [value, setValue] = useState(checked ? answers.at(-1).value : round.draft || '')
  const form = useRef(null)
  const n = answers.length
  const question = items[n - (checked ? 1 : 0)]
  const valid = Boolean(value.trim())
  const last = n === items.length
  const current = answers.at(-1)
  useEffect(() => {
    if (resume && question) remember(pathname, { ...round, draft: value })
  }, [resume, pathname, question, round, remember, value])
  useEffect(() => {
    if (!question) {
      window.scrollTo(0, 0)
      return
    }
    if (!checked && !n) return
    const next = checked ? '.quiz-footer' : '.quiz-top'
    form.current.querySelector(next).scrollIntoView({ block: 'nearest' })
    if (!checked && window.matchMedia('(pointer:fine)').matches) {
      form.current.querySelector('.response')?.focus({ preventScroll: true })
    }
  }, [n, checked, question])
  const submitting = useRef(false)
  async function submit(skip = false, self) {
    if (submitting.current) return
    submitting.current = true
    try {
      await commit(skip, self)
    } finally {
      submitting.current = false
    }
  }
  async function commit(skip = false, self) {
    if (!question) return
    if (checked) {
      if (last) {
        const score = answers.filter((a) => a.correct).length
        const saved = await finish(
          items.length === questions.length && answers.some((a) => a.value) ? completionId : null,
          title,
          score + '/' + n + ' câu đúng',
          {
            id: round.run,
            kind,
            courseId,
            subset: !!round.subset,
            produced:
              kind === 'sentence'
                ? answers.some((a) => a.question.requiredWord && a.correct)
                : undefined,
            recalled:
              kind === 'recall'
                ? answers
                    .filter((a) => a.correct && a.question.type === 'write')
                    .map((a) => a.question.wordId)
                : undefined,
            lessonId: round.subset ? undefined : lessonId,
            total: n,
            correct: score,
            started: round.started,
          },
        )
        if (!saved) return
        cue(kind === 'final' ? 'test' : 'lesson')
        if (resume) await remember(pathname, null)
        if (!round.subset) await completeActivity(pathname)
      }
      setRound({ ...round, checked: false })
      setValue('')
      return
    }
    if (!skip && !valid) return
    const response = skip ? '' : value.trim()
    if (!skip && self === undefined && openTypes.includes(question.type)) {
      setRound({ ...round, assessing: true })
      return
    }
    const correct = self ?? grade(question, response)
    if (!(await recordAnswer(question, response, correct, round.run + '-' + n))) return
    setValue(response)
    setRound({
      ...round,
      answers: [...answers, { question, value: response, correct }],
      assessing: false,
      checked: true,
    })
  }
  useShortcuts((key) => {
    if (!question || assessing) return
    if (key === 'Enter') submit()
    else if (!checked && /^[1-4]$/.test(key) && question.options?.[Number(key) - 1])
      setValue(question.options[Number(key) - 1])
    else return
    return true
  })
  if (!question)
    return (
      <Results
        answers={answers}
        kind={kind}
        lessonId={lessonId}
        back={back}
        summary={summary}
        restart={(subset) => {
          setRound({
            items: subset ?? questions,
            answers: [],
            run: uid(),
            started: Date.now(),
            subset: !!subset,
          })
          window.scrollTo(0, 0)
        }}
      />
    )
  return (
    <form
      ref={form}
      className="paper quiz"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <div className="quiz-top">
        <span>{question.instruction}</span>
        <small>
          Câu {n + (checked ? 0 : 1)} / {items.length}
        </small>
      </div>
      <Progress value={n} total={items.length} label="Tiến độ bài tập" />
      <div key={question.id} className="quiz-body">
        <Passage q={question} lookup />
        <h2 className={question.prompt.length < 22 ? 'short' : ''}>
          {question.lessonId ? <Lookup>{question.prompt}</Lookup> : question.prompt}
        </h2>
        {question.type === 'order' && !checked && (
          <div className="actions justify-center mb-3">
            {question.prompt.split('/').map((s, i) => (
              <button
                type="button"
                className="btn secondary"
                key={i}
                onClick={() => setValue((value + ' ' + s.trim()).trim())}
              >
                {s.trim()}
              </button>
            ))}
            <button type="button" className="text-link" onClick={() => setValue('')}>
              Xóa
            </button>
          </div>
        )}
        {question.hint && <p className="text-center">{question.hint}</p>}
        {question.clue && !checked && (
          <details className="clue">
            <summary>Gợi ý</summary>
            <p>{question.clue}</p>
          </details>
        )}
        {question.options ? (
          <div className="answers">
            {question.options.map((option, index) => (
              <button
                type="button"
                key={option}
                aria-pressed={value === option}
                disabled={checked}
                onClick={() => setValue(option)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && value === option) {
                    e.preventDefault()
                    submit()
                  }
                }}
                className={
                  checked && option === question.answer
                    ? 'right'
                    : checked && value === option
                      ? 'wrong'
                      : ''
                }
              >
                <span>{index + 1}</span>
                {option}
                {checked && option === question.answer && <Check size={16} className="ml-auto" />}
              </button>
            ))}
          </div>
        ) : (
          !checked &&
          !assessing && (
            <input
              aria-label="Câu trả lời"
              className="response"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              type="text"
              placeholder="Nhập câu trả lời…"
              lang="en"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
            />
          )
        )}
      </div>
      {checked && (
        <div className={'feedback ' + (current.correct ? 'correct' : 'incorrect')} role="status">
          <h3>
            {current.correct ? 'Chính xác!' : current.value ? 'Chưa đúng' : 'Đáp án tham khảo'}
          </h3>
          <p>
            {!current.correct && (
              <>
                Bạn trả lời <b>{current.value || 'Bỏ qua'}</b> ·{' '}
              </>
            )}
            Đáp án <b>{question.answer}</b>
          </p>
          {question.translation && <p>{question.translation}</p>}
          <p>{question.explanation}</p>
          <Related q={question} />
        </div>
      )}
      {assessing && (
        <div className="tip stack">
          <p>Bài của bạn · {value}</p>
          <p>Gợi ý · {question.answer}</p>
          {question.translation && <p>{question.translation}</p>}
          <p>{question.explanation}</p>
          {question.requiredWord && (
            <p>
              Bạn cần viết cả câu có từ “{question.requiredWord}”. Hãy đối chiếu với tiêu chí trước
              khi chọn.
            </p>
          )}
          <p>Đánh giá theo ý nghĩa và cấu trúc. Cách diễn đạt khác vẫn có thể đúng.</p>
          <div className="actions">
            <button
              type="button"
              className="text-link"
              onClick={() => setRound({ ...round, assessing: false })}
            >
              Sửa câu
            </button>
            <button type="button" className="btn secondary" onClick={() => submit(false, false)}>
              Cần luyện thêm
            </button>
            <button
              type="button"
              className="btn"
              disabled={
                !!question.requiredWord &&
                (!includesWord(value, question.requiredWord) ||
                  value.trim().split(/\s+/).length < 2)
              }
              onClick={() => submit(false, true)}
            >
              Đạt yêu cầu
            </button>
          </div>
        </div>
      )}
      <div className="quiz-footer" hidden={!!assessing}>
        {!checked && (
          <button type="button" className="text-link" onClick={() => submit(true)}>
            Xem đáp án
          </button>
        )}
        <button type="submit" className="btn ml-auto" disabled={!checked && !valid}>
          {checked ? (last ? 'Xem kết quả' : 'Câu tiếp theo') : 'Kiểm tra'}
          {checked && <ArrowRight />}
        </button>
      </div>
    </form>
  )
}
