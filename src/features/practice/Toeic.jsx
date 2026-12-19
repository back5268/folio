import { NextStep } from '../today/NextStep'
import { completeActivity } from '../../stores/session'
import { Passage } from './Passage'
import { grade } from '../../services/practice'
import { useShortcuts } from '../../hooks/useShortcuts'
import { useEffect, useState, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Flag, Bookmark, ArrowRight } from 'lucide-react'
import { BackLink, PageHeading, Dialog, Progress } from '../../components/UI'
import { Field } from '../../components/Fields'
import { Lookup, Related } from '../../components/Lookup'
import { useFolio, onFailure, cue } from '../../stores/useFolio'
import { db } from '../../database/db'
import { chooseSet, startTest, submitTest, toggleSaved } from '../../repositories/toeic'
import { breakdown } from '../../services/stats'
import './toeic.css'
import './practice.css'
function Builder({ start, saved }) {
  const [f, set] = useState({
    part: '5',
    mode: 'learn',
    count: 10,
    minutes: 0,
    level: '',
    topic: '',
    subset: '',
  })
  const data = useLiveQuery(async () => {
    const questions = await db.questions.toArray()
    const mistakes = await db.mistakes.filter((m) => !!m.question.part).toArray()
    const history = await db.answers.filter((a) => !!a.question.part).toArray()
    return {
      questions,
      wrong: new Set(mistakes.map((m) => m.id)),
      weak: new Set(
        breakdown(history)
          .filter((g) => g.correct / g.count < 0.8)
          .map((g) => g.name),
      ),
    }
  })
  if (!data) return null
  const { questions, wrong, weak } = data
  const subset = (q) =>
    f.subset === 'wrong'
      ? wrong.has(q.id)
      : f.subset === 'weak'
        ? weak.has(q.topic)
        : f.subset === 'saved'
          ? saved.includes(q.id)
          : true
  const pool = questions.filter(
    (q) =>
      (!f.part || q.part === +f.part) &&
      (!f.topic || q.topic === f.topic) &&
      (!f.level || q.level === f.level) &&
      subset(q),
  )
  const props = (k) => ({ value: f[k], onChange: (e) => set({ ...f, [k]: e.target.value }) })
  const values = (k) => [['', 'Tất cả'], ...new Set(questions.map((q) => q[k]))]
  const number = Math.min(pool.length, +f.count)
  return (
    <>
      <BackLink to="/on-tap">Ôn tập</BackLink>
      <PageHeading
        title="Luyện TOEIC"
        subtitle="Câu hỏi tự biên soạn cho Part 5 và Part 6. Kết quả chỉ phản ánh bài luyện này."
      />
      <div className="surface review-hero">
        <div>
          <span>Mini test</span>
          <h2>10 câu · 10 phút</h2>
          <p>6 câu ngắn và một đoạn văn</p>
        </div>
        <button
          className="btn accent"
          disabled={questions.length < 10}
          onClick={() => start(startTest(chooseSet(questions, 10), 'test', 10))}
        >
          Làm mini test
          <ArrowRight />
        </button>
      </div>
      <form
        className="paper panel stack"
        onSubmit={(e) => {
          e.preventDefault()
          if (number)
            start(startTest(chooseSet(pool, number), f.mode, f.mode === 'test' ? +f.minutes : 0))
        }}
      >
        <h2>Tùy chỉnh bài luyện</h2>
        <div className="fields">
          <Field
            label="Phần thi"
            choices={[
              ['5', 'Part 5 · Hoàn thành câu'],
              ['6', 'Part 6 · Hoàn thành đoạn'],
              ['', 'Tổng hợp'],
            ]}
            {...props('part')}
          />
          <Field
            label="Chế độ"
            choices={[
              ['learn', 'Học · giải thích ngay'],
              ['test', 'Thi · chấm khi nộp'],
            ]}
            {...props('mode')}
          />
          <Field
            label="Nguồn câu"
            choices={[
              ['', 'Tất cả'],
              ['wrong', 'Câu từng sai'],
              ['weak', 'Chủ đề dưới 80%'],
              ['saved', 'Câu đã lưu'],
            ]}
            {...props('subset')}
          />
        </div>
        <div className="fields">
          <Field label="Chủ điểm" choices={values('topic')} {...props('topic')} />
          <Field label="Độ khó" choices={values('level')} {...props('level')} />
          <Field
            label="Số câu"
            type="number"
            min="1"
            max={Math.max(1, pool.length)}
            required
            value={number || ''}
            onChange={(e) => set({ ...f, count: e.target.value })}
          />
          {f.mode === 'test' && (
            <Field
              label="Số phút · 0 để tắt đồng hồ"
              type="number"
              min="0"
              max="240"
              {...props('minutes')}
            />
          )}
        </div>
        <div className="actions">
          <p>{pool.length} câu phù hợp</p>
          <button className="btn ml-auto" disabled={!number}>
            Bắt đầu
            <ArrowRight />
          </button>
        </div>
      </form>
    </>
  )
}
function Explanation({ q, value }) {
  return (
    <div
      className={'tip stack mt-4 answer-note ' + (grade(q, value) ? 'correct' : 'incorrect')}
      role="status"
    >
      <p>
        {grade(q, value) ? 'Chính xác' : value ? 'Bạn chọn ' + value : 'Bỏ trống'} · Đáp án{' '}
        <strong>{q.answer}</strong>
      </p>
      <p>{q.translation}</p>
      <p>{q.explanation}</p>
      <Related q={q} />
    </div>
  )
}
function SaveQuestion({ id, saved }) {
  return (
    <button
      type="button"
      className="text-link"
      aria-pressed={saved}
      onClick={() => toggleSaved(id).catch(onFailure)}
    >
      <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
      {saved ? 'Đã lưu' : 'Lưu câu khó'}
    </button>
  )
}
function Results({ result, run, back, saved, retry, deck, activity }) {
  const { total, correct, wrong, empty, seconds, groups, percent, answers } = result
  const [only, set] = useState(false)
  const again = answers.filter((a) => !a.correct || run.flags.includes(a.question.id))
  return (
    <>
      <PageHeading
        title={
          activity?.title || (deck ? 'Kết quả kiểm tra · ' + deck.title : 'Kết quả luyện TOEIC')
        }
        subtitle={
          total + ' câu · ' + seconds + ' giây · ' + (seconds / total).toFixed(1) + ' giây mỗi câu'
        }
      />
      <section className="panel paper stack">
        <h2>{percent}% chính xác</h2>
        {activity && (
          <div className="tip" role="status">
            {activity.kind === 'exit'
              ? 'Kết quả cuối buổi'
              : percent >= activity.min
                ? activity.success
                : 'Chưa đạt ' + activity.min + '%. Hãy xem lại lời giải và thử lại.'}
          </div>
        )}
        <p>
          Đúng {correct} · Sai {wrong} · Bỏ trống {empty}
        </p>
        <div className="fields">
          {groups.map((g) => (
            <div className="tip" key={g.name}>
              {g.name} · {g.correct}/{g.count}
            </div>
          ))}
        </div>
        <div className="actions">
          {activity ? (
            <>
              <NextStep
                fallback={
                  <Link className="btn" to={activity.back}>
                    Về lộ trình
                  </Link>
                }
              />
              <button className="btn secondary" onClick={back}>
                Làm lại toàn bài
              </button>
            </>
          ) : (
            <button className="btn secondary" onClick={back}>
              Tạo bài khác
            </button>
          )}
          {!activity && !!again.length && (
            <button className="btn" onClick={() => retry(again.map((a) => a.question))}>
              Luyện lại ({again.length})
            </button>
          )}
        </div>
        <label>
          <input type="checkbox" checked={only} onChange={() => set(!only)} /> Chỉ câu sai, bỏ trống
          hoặc đánh dấu
        </label>
        {answers.map((a, i) => {
          const q = a.question
          if (only && !again.includes(a)) return null
          return (
            <details className="line-item" key={q.id} open={only || !a.correct}>
              <summary>
                {i + 1}. {a.correct ? 'Đúng' : 'Cần xem'} · {q.topic || q.instruction}{' '}
                {run.flags.includes(q.id) && '· Đã đánh dấu'}
              </summary>
              <Passage q={q} lookup />
              <h3 className="my-4">
                <Lookup>{q.prompt}</Lookup>
              </h3>
              {!deck && !activity && <SaveQuestion id={q.id} saved={saved.includes(q.id)} />}
              <Explanation q={q} value={a.value} />
            </details>
          )
        })}
      </section>
    </>
  )
}
export default function Exam({ initial, deck, onBack, activity }) {
  const { pathname: testPath } = useLocation()
  const { remember, recordAnswer } = useFolio.getState()
  const [run, set] = useState(
    () =>
      initial ||
      (useFolio.getState().bookmarks[testPath]?.test
        ? useFolio.getState().bookmarks[testPath]
        : null),
  )
  const [result, show] = useState(null),
    [confirm, ask] = useState(false),
    [now, tick] = useState(Date.now)
  const saved = useLiveQuery(
    async () => (await db.settings.get('savedQuestions'))?.value || [],
    [],
    [],
  )
  const sending = useRef(false)
  function start(next) {
    set(next)
    remember(testPath, next)
    tick(Date.now())
    show(null)
    ask(false)
    window.scrollTo(0, 0)
  }
  function change(next) {
    const value = { ...run, ...next }
    set(value)
    remember(testPath, value)
  }
  const deadline = run?.deadline
  useEffect(() => {
    if (!deadline || result) return
    const timer = setInterval(() => tick(Date.now()), 500)
    return () => clearInterval(timer)
  }, [deadline, result])
  async function finish() {
    if (sending.current) return
    sending.current = true
    try {
      const summary = await submitTest(
        run,
        useFolio.getState().sessionId,
        testPath,
        deck?.title,
        activity,
      )
      await remember(testPath, null)
      await completeActivity(testPath)
      cue(run.mode === 'test' ? 'test' : 'lesson')
      show(summary)
      ask(false)
      window.scrollTo(0, 0)
    } catch (e) {
      onFailure(e)
    } finally {
      sending.current = false
    }
  }
  const expired = !!deadline && now >= deadline
  useEffect(() => {
    if (expired && !result) finish()
  })
  useShortcuts((key) => {
    if (!run || result || expired || confirm) return
    const current = run.test[run.index]
    const option = current.options?.[Number(key) - 1]
    if (option && !run.checked.includes(current.id))
      change({ values: { ...run.values, [current.id]: option } })
    else if (
      key === 'Enter' &&
      run.mode === 'learn' &&
      !run.checked.includes(current.id) &&
      run.values[current.id]
    )
      check()
    else return
    return true
  })
  if (!run) return <Builder start={start} saved={saved} />
  if (result)
    return (
      <Results
        result={result}
        activity={activity}
        run={run}
        deck={deck}
        back={() => {
          if (activity) return start(startTest(run.test, run.mode, 0))
          start(null)
          onBack?.()
        }}
        saved={saved}
        retry={(items) => start(startTest(items, 'learn', 0))}
      />
    )
  const { test, index, mode, values, flags, checked } = run
  const q = test[index],
    last = index === test.length - 1,
    learn = mode === 'learn',
    locked = checked.includes(q.id)
  const count = Object.values(values).filter((v) => v.trim()).length
  const remaining = Math.max(0, Math.ceil((deadline - now) / 1000))
  function move(i) {
    change({ index: i })
    window.scrollTo(0, 0)
  }
  function check() {
    const value = values[q.id] || ''
    recordAnswer(q, value, grade(q, value), run.run + ':' + q.id)
    change({ checked: [...checked, q.id] })
  }
  return (
    <>
      <div className="actions mb-4">
        <Link
          className="text-link grow"
          to={activity?.back || (deck ? '/tu-vung/' + deck.id : '/on-tap')}
        >
          Tạm rời bài
        </Link>
        {deadline && (
          <strong role="timer">
            {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
          </strong>
        )}
        <button className="text-link" onClick={() => ask(true)}>
          Nộp bài
        </button>
      </div>
      <section className="paper panel stack exam">
        <div className="actions">
          <strong className="grow">
            {deck || (activity && !q.part) ? q.instruction : 'Part ' + q.part} · Câu {index + 1}/
            {test.length}
          </strong>
          {learn && deck ? null : learn ? (
            <SaveQuestion id={q.id} saved={saved.includes(q.id)} />
          ) : (
            <button
              className="text-link"
              aria-pressed={flags.includes(q.id)}
              onClick={() =>
                change({
                  flags: flags.includes(q.id)
                    ? flags.filter((id) => id !== q.id)
                    : [...flags, q.id],
                })
              }
            >
              <Flag size={16} />
              {flags.includes(q.id) ? 'Bỏ đánh dấu' : 'Đánh dấu'}
            </button>
          )}
        </div>
        <Progress value={learn ? checked.length : count} total={test.length} label="Tiến độ" />
        <Passage q={q} lookup={learn} />
        <h2>{learn ? <Lookup>{q.prompt}</Lookup> : q.prompt}</h2>
        {q.hint && <p>{q.hint}</p>}
        {q.options ? (
          <div className="answers">
            {q.options.map((option, i) => (
              <button
                key={option}
                disabled={expired || locked}
                className={
                  locked && option === q.answer
                    ? 'right'
                    : locked && values[q.id] === option
                      ? 'wrong'
                      : ''
                }
                aria-pressed={values[q.id] === option}
                onClick={() => change({ values: { ...values, [q.id]: option } })}
              >
                <span>{'ABCD'[i]}</span>
                {option}
              </button>
            ))}
          </div>
        ) : (
          <Field
            label="Câu trả lời"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            disabled={locked || expired}
            value={values[q.id] || ''}
            onChange={(e) => change({ values: { ...values, [q.id]: e.target.value } })}
          />
        )}
        {locked && <Explanation q={q} value={values[q.id]} />}
        <div className="actions">
          {!learn && (
            <button className="text-link" disabled={!index} onClick={() => move(index - 1)}>
              Câu trước
            </button>
          )}
          {learn && !locked ? (
            <button className="btn ml-auto" onClick={check}>
              {values[q.id] ? 'Kiểm tra' : 'Xem đáp án'}
            </button>
          ) : last ? (
            <button className="btn ml-auto" onClick={() => ask(true)}>
              Kết thúc bài
            </button>
          ) : (
            <button className="btn ml-auto" onClick={() => move(index + 1)}>
              Câu tiếp theo
              <ArrowRight />
            </button>
          )}
        </div>
        {!learn && (
          <>
            <p>
              Đã chọn {count}/{test.length} · {flags.length} câu đánh dấu
            </p>
            <div className="numbers">
              {test.map((item, i) => (
                <button
                  key={item.id}
                  className={values[item.id] ? 'filled' : ''}
                  aria-current={index === i}
                  onClick={() => move(i)}
                >
                  {i + 1}
                  {flags.includes(item.id) && <Flag size={12} />}
                </button>
              ))}
            </div>
          </>
        )}
      </section>
      {confirm && (
        <Dialog title="Nộp bài?" onClose={() => ask(false)}>
          <p>
            Bạn đã chọn {count}/{test.length} câu. Đồng hồ sẽ dừng khi nộp.
          </p>
          <div className="actions mt-5">
            <button className="btn secondary" onClick={() => ask(false)}>
              Quay lại
            </button>
            <button className="btn" onClick={finish}>
              Xác nhận nộp
            </button>
          </div>
        </Dialog>
      )}
    </>
  )
}
