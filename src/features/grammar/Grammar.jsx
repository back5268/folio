import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, useLocation, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  Check,
  ChevronRight,
  Clock3,
  FileText,
  Lightbulb,
  Shapes,
  Timer,
  X,
} from 'lucide-react'
import { roles } from '../../data/grammar'
import { useLiveQuery } from 'dexie-react-hooks'
import { useCatalog } from '../../hooks/useCatalog'
import { db } from '../../database/db'
import { progressFor, lessonStatus } from '../../repositories/grammar'
import { unitById } from '../../data/path'
import { roadmap, roleInfo } from '../../data/curriculum'
import { Lookup } from '../../components/Lookup'
import { Field } from '../../components/Fields'
import { onFailure } from '../../stores/useFolio'
import LessonEditor from './LessonEditor'
import { useFolio } from '../../stores/useFolio'
import { PageHeading, BackLink, AudioButton } from '../../components/UI'
import { WordDetails } from '../vocabulary/WordList'
import Quiz from '../practice/Quiz'
import './grammar.css'

const steps = [
  ['', 'Khái niệm'],
  ['cong-thuc', 'Công thức'],
  ['phan-tich', 'Phân tích'],
  ['loi-thuong-gap', 'Lỗi thường gặp'],
  ['luyen-tap', 'Luyện tập'],
  ['kiem-tra', 'Kiểm tra'],
]
const path = (lesson, index = 0) =>
  '/ngu-phap/' +
  lesson.id +
  (index && steps[index] && (index !== 5 || lesson.final?.length) ? '/' + steps[index][0] : '')
const lessonIcons = [Shapes, Timer, FileText]
const tones = ['green', 'orange', 'purple']
function Library() {
  const [filter, setFilter] = useState('')
  const { lessons } = useCatalog()
  const progress = useLiveQuery(
    async () => Object.fromEntries((await db.progress.toArray()).map((p) => [p.id, p])),
    [],
    {},
  )
  const studiedInUnits = useLiveQuery(
    async () =>
      new Set(
        (
          await db.attempts
            .filter(
              (a) =>
                a.kind === 'rule' &&
                !a.subset &&
                a.courseId &&
                a.total > 0 &&
                a.correct / a.total >= 0.6,
            )
            .toArray()
        ).map((a) => unitById[a.courseId]?.lessonId),
      ),
    [],
    new Set(),
  )
  const [editing, set] = useState(false)
  const matches = (lesson) => {
    const p = progress[lesson.id]
    return filter === 'star'
      ? p?.favorite
      : filter === 'weak'
        ? lessonStatus(p) === 'Cần ôn lại'
        : !filter || filter === lesson.level || filter === lesson.group
  }
  return (
    <>
      <PageHeading
        title="Ngữ pháp"
        subtitle="Từ cấu trúc câu cơ bản đến cách chọn dạng từ trong câu."
      >
        <select
          value={filter}
          aria-label="Lọc bài ngữ pháp"
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">Tất cả bài học</option>
          <option value="star">Yêu thích</option>
          <option value="weak">Cần ôn lại</option>
          <optgroup label="Trình độ">
            {[...new Set(lessons.map((l) => l.level))].map((level) => (
              <option key={level}>{level}</option>
            ))}
          </optgroup>
          <optgroup label="Chủ đề">
            {[...new Set(lessons.map((l) => l.group))].map((group) => (
              <option key={group}>{group}</option>
            ))}
          </optgroup>
        </select>
      </PageHeading>
      <div className="actions mb-4">
        <button className="btn" onClick={() => set(true)}>
          Tạo bài học
        </button>
        <Link className="text-link" to="/lo-trinh">
          Lộ trình theo Unit
        </Link>
        <Link className="text-link" to="/du-lieu">
          Nhập và xuất
        </Link>
      </div>
      {editing && <LessonEditor onClose={() => set(false)} />}
      <details className="panel paper">
        <summary>Mục lục ngữ pháp và chủ điểm dự kiến</summary>
        {roadmap.map(([name, ...titles]) => (
          <div className="line-item" key={name}>
            <h3>{name}</h3>
            <p>
              {titles.map((title, i) => {
                const l = lessons.find((l) => l.title === title)
                return (
                  <span key={title}>
                    {i ? ' → ' : ''}
                    {l ? (
                      <Link className="text-link" to={path(l)}>
                        {title}
                      </Link>
                    ) : (
                      title
                    )}
                  </span>
                )
              })}
            </p>
          </div>
        ))}
        <div className="line-item">
          <h3>Cấu trúc giao tiếp</h3>
          {lessons
            .filter((l) => l.group === 'Cấu trúc giao tiếp' && l.builtin)
            .map((l) => (
              <Link className="text-link mr-4" key={l.id} to={path(l)}>
                {l.title}
              </Link>
            ))}
        </div>
        <small>Chủ điểm chưa có liên kết nằm trong kế hoạch bổ sung.</small>
      </details>
      <section className="paper lesson-list">
        {!lessons.some(matches) && <p className="panel">Chưa có bài phù hợp với bộ lọc này.</p>}
        {lessons.map((lesson, i) => {
          const p = progress[lesson.id]
          if (!matches(lesson)) return null
          const status =
            studiedInUnits.has(lesson.id) && !p?.practiced
              ? 'Đã đạt phần luyện trong Unit'
              : lessonStatus(p)
          const Icon = lessonIcons[i % 3]
          return (
            <Link key={lesson.id} to={path(lesson, p?.step || 0)} className="lesson-item">
              <span className={'tile-icon ' + tones[i % 3]}>
                <Icon />
              </span>
              <div className="lesson-label">
                <small>
                  Bài {String(i + 1).padStart(2, '0')}
                  <i className="dot" />
                  {lesson.level} · {lesson.group}
                </small>
                <h2>{lesson.title}</h2>
                <p>
                  {lesson.subtitle} · {status} {p?.favorite ? '★' : ''}
                </p>
              </div>
              <span className="row-time">
                {p?.final !== undefined ? (
                  <>
                    <Check size={17} />
                    {p.final}%
                  </>
                ) : (
                  <>
                    <Clock3 size={16} />
                    {lesson.minutes} phút
                  </>
                )}
              </span>
              <ChevronRight size={20} className="go" />
            </Link>
          )
        })}
      </section>
    </>
  )
}

function Example({ example }) {
  return (
    <div className="lesson-example">
      <div className="flex gap-2 items-center">
        <strong lang="en">
          <Lookup>{example[0]}</Lookup>
        </strong>
        <AudioButton text={example[0]} sentence />
      </div>
      <p>{example[1]}</p>
    </div>
  )
}
function Analysis({ lesson }) {
  const [current, setCurrent] = useState(0)
  const [detail, show] = useState(false)
  const { byId: wordById } = useCatalog()
  if (!lesson.parts.length)
    return (
      <>
        <h2>Ví dụ</h2>
        <p>Bài này chưa có phân tích do người biên soạn cung cấp.</p>
        {lesson.examples.map((example, i) => (
          <Example key={i} example={example} />
        ))}
      </>
    )
  const [, role, explain, id, meaning] = lesson.parts[current]
  const sentence = lesson.parts.map((p) => p[0]).join(' ')
  return (
    <>
      <h2>Phân tích câu</h2>
      <p>Chọn từng phần của câu để xem vai trò ngữ pháp.</p>
      <div className="parts">
        {lesson.parts.map(([text, role], i) => (
          <button
            lang="en"
            data-role={role}
            key={i}
            onClick={() => setCurrent(i)}
            aria-pressed={i === current}
          >
            {text}
            <span>{role}</span>
          </button>
        ))}
      </div>
      <div className="flex gap-1 items-center">
        <p>{lesson.translation}</p>
        <AudioButton text={sentence} sentence />
      </div>
      <div className="lesson-example" aria-live="polite">
        <h3>
          {role} · {roles[role]}
        </h3>
        <p>
          {roleInfo[role]} {meaning && <b> · {meaning}</b>}
        </p>
        <p>{explain}</p>
        <Link className="text-link" to={path(lesson, 1)}>
          Xem công thức
        </Link>
        <br />
        {wordById[id] && (
          <button className="text-link" onClick={() => show(true)}>
            <BookOpenText size={17} />
            Tra từ “{wordById[id].en}”
          </button>
        )}
      </div>
      {detail && <WordDetails word={wordById[id]} onClose={() => show(false)} />}
    </>
  )
}

function Content({ lesson, index }) {
  if (index === 0)
    return (
      <>
        <h2>{lesson.subtitle}</h2>
        <p className="lesson-goal">
          <Lightbulb size={20} />
          {lesson.goal}
        </p>
        <p>{lesson.theory}</p>
        <p>Kiến thức cần biết · {lesson.prerequisite || 'Không yêu cầu'}</p>
        <small>Chọn một từ tiếng Anh để tra hoặc lưu vào bộ từ.</small>
        {(lesson.examples || [lesson.example]).map((example, i) => (
          <Example example={example} key={i} />
        ))}
      </>
    )
  if (index === 1)
    return (
      <>
        <h2>Công thức và cách dùng</h2>
        <div className="formula">{lesson.formula}</div>
        <p>{lesson.use}</p>
        <h3>Dấu hiệu nhận biết</h3>
        <p>{lesson.cue}</p>
      </>
    )
  if (index === 2) return <Analysis lesson={lesson} />
  return (
    <>
      <h2>Lỗi thường gặp</h2>
      <div className="correction">
        <s>
          <X size={19} />
          {lesson.mistake[0]}
        </s>
        <strong>
          <Check size={19} />
          {lesson.mistake[1]}
        </strong>
      </div>
      <p>{lesson.mistake[2]}</p>
      <h3>Phân biệt</h3>
      <p>{lesson.comparison}</p>
    </>
  )
}
function Lesson({ lesson, index }) {
  const { pathname } = useLocation()
  const remember = useFolio((s) => s.remember)
  const practicing = index >= 4
  const { lessons } = useCatalog()
  const next = lessons[lessons.indexOf(lesson) + 1]
  const p = useLiveQuery(() => db.progress.get(lesson.id), [lesson.id])
  const attempts = useLiveQuery(
    () => db.attempts.where('lessonId').equals(lesson.id).reverse().sortBy('at'),
    [lesson.id],
    [],
  )
  const card = useLiveQuery(() => db.cards.get(lesson.id), [lesson.id])
  const [edit, show] = useState(false)
  const notes = useState(null)
  const exam = index === 5
  const hasExam = !!lesson.final?.length
  const save = (change) => progressFor(lesson.id, change).catch(onFailure)
  useEffect(() => {
    progressFor(lesson.id, { step: index }).catch(onFailure)
  }, [lesson.id, index])
  useEffect(() => {
    if (!practicing) remember(pathname, true)
  }, [remember, pathname, practicing])
  return (
    <article className="lesson">
      <BackLink to="/ngu-phap">Thư viện ngữ pháp</BackLink>
      <div className="lesson-heading">
        <h1>{lesson.title}</h1>
        <span>{lesson.level}</span>
      </div>
      <div className="actions mt-3">
        <button className="text-link" onClick={() => save({ favorite: !p?.favorite })}>
          {p?.favorite ? '★ Đã thích' : '☆ Yêu thích'}
        </button>
        {!lesson.builtin && (
          <button className="text-link" onClick={() => show(true)}>
            Sửa bài
          </button>
        )}
        <span>
          {lessonStatus(p)} {p?.last !== undefined ? ' · ' + p.last + '%' : ''}
        </span>
      </div>
      <details className="paper panel">
        <summary>Ghi chú và lịch sử · {attempts.length} lượt</summary>
        <div className="stack mt-4">
          <Field
            area={3}
            label="Ghi chú cá nhân"
            value={notes[0] ?? p?.notes ?? ''}
            onChange={(e) => {
              notes[1](e.target.value)
              save({ notes: e.target.value })
            }}
          />
          {p?.count > 0 && (
            <p>
              Lần đầu {p.first}% · Gần nhất {p.last}% · Cao nhất {p.best}% · Đúng {p.correct} · Sai{' '}
              {p.wrong}
            </p>
          )}
          {card && <p>Lịch ôn · {new Date(card.due).toLocaleString('vi-VN')}</p>}
          <Link className="text-link" to={'/on-tap/ngu-phap?bai=' + lesson.id}>
            Ôn nhanh và đặt lịch
          </Link>
          {attempts.map((a) => (
            <small key={a.id}>
              {new Date(a.at).toLocaleString('vi-VN')} ·{' '}
              {a.kind === 'final' ? 'Kiểm tra' : 'Luyện tập'} · {a.detail}
            </small>
          ))}
        </div>
      </details>
      {edit && <LessonEditor lesson={lesson} onClose={() => show(false)} />}
      <nav className="lesson-steps" aria-label="Các bước học">
        {steps.slice(0, hasExam ? 6 : 5).map(([id, label], i) => (
          <NavLink key={id} end to={path(lesson, i)}>
            <b>{p?.visited?.includes(i) && i < 4 && index !== i ? <Check size={14} /> : i + 1}</b>
            {label}
          </NavLink>
        ))}
      </nav>
      {practicing ? (
        <Quiz
          title={lesson.title}
          completionId={lesson.id}
          questions={exam ? lesson.final : lesson.questions}
          lessonId={lesson.id}
          kind={exam ? 'final' : 'exercise'}
          summary={lesson.summary}
          back={
            !exam && hasExam
              ? { to: path(lesson, 5), name: 'Kiểm tra cuối bài' }
              : next
                ? { to: path(next), name: 'Học tiếp · ' + next.title }
                : { to: '/ngu-phap', name: 'Thư viện ngữ pháp' }
          }
        />
      ) : (
        <section className="paper lesson-body">
          <Content lesson={lesson} index={index} />
          <div className="lesson-footer">
            {index > 0 && (
              <Link className="text-link" to={path(lesson, index - 1)}>
                <ArrowLeft size={17} />
                Quay lại
              </Link>
            )}
            <Link className="btn ml-auto" to={path(lesson, index + 1)}>
              {index === 3 ? 'Luyện tập' : 'Tiếp theo'}
              <ArrowRight />
            </Link>
          </div>
        </section>
      )}
    </article>
  )
}

export default function Grammar() {
  const { lessonId, step = '' } = useParams()
  const { lessons } = useCatalog()
  if (!lessonId) return <Library />
  const lesson = lessons.find((l) => l.id === lessonId)
  const index = steps.findIndex(([id]) => id === step)
  if (!lesson || index < 0 || (index === 5 && !lesson.final?.length))
    return <Navigate replace to="/ngu-phap" />
  return <Lesson lesson={lesson} index={index} />
}
