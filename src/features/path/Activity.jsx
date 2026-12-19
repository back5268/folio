import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowRight, BookOpen } from 'lucide-react'
import { useCatalog } from '../../hooks/useCatalog'
import { useSession } from '../../stores/session'
import { useFolio } from '../../stores/useFolio'
import { db } from '../../database/db'
import { courseProgress } from '../../services/path'
import { illustrations } from '../../data/scenarios'
import { unitById, unitsFor, levelIds, pathTo } from '../../data/path'
import { buildActivity, activities, exams, readyForSkills } from '../../services/courseActivities'
import { startTest } from '../../repositories/toeic'
import { BackLink, Empty, AudioButton } from '../../components/UI'
import { NextStep } from '../today/NextStep'
import Flashcards from '../vocabulary/Flashcards'
import Quiz from '../practice/Quiz'
import Exam from '../practice/Toeic'
import '../vocabulary/vocabulary.css'

const instructions = {
  unit: 'Đạt từ 80% và hoàn tất các phần luyện để qua Unit.',
  level: 'Đạt từ 80% và hoàn tất từng Unit để qua cấp độ.',
  placement: 'Đúng cả 3 câu để bỏ qua Unit này. Lượt thử không thay đổi lịch ôn.',
  exit: 'Chấm điểm sau khi nộp. Lịch ôn giữ nguyên.',
}
export default function Activity({ id, stage }) {
  const catalog = useCatalog()
  const row = useSession((s) => s.row)
  const { pathname } = useLocation()
  const step = row?.plan[row.index]
  const unit = Object.hasOwn(unitById, id) ? unitById[id] : null
  const [label, kind] = Object.hasOwn(activities, stage) ? activities[stage] : []
  const level = unit?.level ?? id
  const data = useLiveQuery(
    async () => ({
      progress:
        unit || kind === 'level'
          ? courseProgress(await db.attempts.toArray(), {}, await db.progress.toArray()).levels[
              level
            ]
          : null,
      toeic: level === 'TOEIC' ? await db.questions.toArray() : [],
      mistakes: kind === 'mistakes' ? await db.mistakes.toArray() : [],
    }),
    [kind, level],
  )
  if (!data) return <p role="status">Đang chuẩn bị bài…</p>
  const word = Object.hasOwn(catalog.byId, id) ? catalog.byId[id] : null
  if (
    kind === 'level'
      ? !levelIds.includes(id)
      : kind === 'skills'
        ? !word || !readyForSkills(word)
        : kind === 'mistakes'
          ? id !== 'hom-nay'
          : !unit || (!kind && stage !== 'the')
  )
    return (
      <Empty title="Không tìm thấy bài">
        <Link className="text-link" to="/lo-trinh">
          Mở lộ trình
        </Link>
      </Empty>
    )
  const locked = data.progress?.current
  if (locked && (kind === 'level' || (unit && +unit.number > +locked.unit.number)))
    return (
      <Empty title="Bài chưa mở">
        <p>Hoàn thành {locked.unit.title} hoặc vượt qua kiểm tra nhanh trước khi tiếp tục.</p>
        <Link className="btn" to={'/lo-trinh?bac=' + level}>
          Xem lộ trình
        </Link>
      </Empty>
    )
  const items = kind === 'level' ? unitsFor(level) : unit ? [unit] : []
  const missing = items.flatMap((u) => u.wordIds).filter((key) => !catalog.byId[key])
  const lesson = catalog.lessons.find((l) => l.id === unit?.lessonId)
  if (missing.length || (unit && !lesson))
    return (
      <Empty title="Unit thiếu học liệu">
        <p>{missing.join(', ')} · Hãy khôi phục nội dung trong thùng rác hoặc từ bản sao lưu.</p>
        <Link className="btn" to="/tu-vung">
          Thư viện từ vựng
        </Link>
      </Empty>
    )
  const planned = step?.to === pathname
  const ids = planned ? step.ids : undefined
  const back =
    kind === 'skills'
      ? '/tu-vung/' + word.deckId
      : kind === 'mistakes'
        ? '/on-tap/loi-sai'
        : '/lo-trinh?bac=' + level
  const title = unit
    ? unit.level + ' · ' + unit.title
    : kind === 'skills'
      ? word.en
      : kind === 'mistakes'
        ? 'Sổ tay lỗi sai'
        : level
  if (stage === 'the') {
    const deck = {
      id,
      title,
      next: pathTo(unit.id, 'goi-nho'),
      review: true,
      words: unit.wordIds.map((key) => catalog.byId[key]),
    }
    return (
      <div className="study-page">
        <BackLink to={back}>{title}</BackLink>
        <div className="study surface">
          <Flashcards deck={deck} />
        </div>
      </div>
    )
  }
  return (
    <article className="activity">
      <BackLink to={back}>{title}</BackLink>
      <h1>{label}</h1>
      <Run
        {...{
          unit,
          kind,
          level,
          word,
          lesson,
          back,
          ids,
          title: label + ' · ' + title,
          courseId: unit?.id ?? (kind === 'level' ? level : undefined),
        }}
        {...data}
        byId={catalog.byId}
      />
    </article>
  )
}
function Run(props) {
  const { unit, kind, courseId, lesson, title, back } = props
  const { pathname } = useLocation()
  const [saved] = useState(() => useFolio.getState().bookmarks[pathname])
  const [items] = useState(
    () =>
      saved?.test ??
      saved?.items ??
      buildActivity({ ...props, ids: props.ids ?? (kind === 'mistakes' ? [] : undefined) }),
  )
  const [learned, learn] = useState(!!saved)
  if (!items.length)
    return (
      <Empty title="Không còn câu cần luyện">
        <NextStep fallback={<Link to={back}>Quay lại</Link>} />
      </Empty>
    )
  if (exams.includes(kind)) return <CourseExam {...{ items, title, courseId, kind, back, saved }} />
  if (kind === 'rule' && !learned) {
    const [example, translation] = illustrations[unit.id]
    return (
      <section className="stack panel paper rule-card">
        <div className="eyebrow">
          <BookOpen size={17} />
          {lesson.title}
        </div>
        <h2>{unit.goal}</h2>
        <p>{lesson.theory}</p>
        <div className="sample-sentence">{unit.pattern}</div>
        <p>{lesson.use}</p>
        <div className="tip">
          <div className="actions">
            <strong lang="en">{example}</strong>
            <AudioButton text={example} sentence />
          </div>
          <p>{translation}</p>
        </div>
        <p>
          <b>Lưu ý · </b>
          <s>{lesson.mistake[0]}</s> → {lesson.mistake[1]} {lesson.mistake[2]}
        </p>
        <div className="actions">
          <Link className="text-link" to={'/ngu-phap/' + lesson.id}>
            Xem bài đầy đủ
          </Link>
          <button className="btn ml-auto" onClick={() => learn(true)}>
            Làm bài tập <ArrowRight />
          </button>
        </div>
      </section>
    )
  }
  const next = unit && { recall: 'ngu-phap-unit', rule: 'dat-cau', sentence: 'kiem-tra' }[kind]
  return (
    <Quiz
      questions={items}
      title={title}
      kind={kind}
      courseId={courseId}
      summary={kind === 'rule' ? lesson.summary : undefined}
      back={
        next
          ? { to: pathTo(unit.id, next), name: activities[next][0] }
          : { to: back, name: 'Quay lại' }
      }
    />
  )
}
function CourseExam({ items, title, courseId, kind, back, saved }) {
  const { pathname } = useLocation()
  const [run] = useState(() => saved || startTest(items, 'test', 0))
  const remember = useFolio((s) => s.remember)
  useEffect(() => {
    if (!saved) remember(pathname, run)
  }, [saved, pathname, run, remember])
  const success =
    kind === 'placement'
      ? 'Đã vượt qua Unit bằng kiểm tra nhanh.'
      : kind === 'unit'
        ? 'Đã đạt bài kiểm tra. Xem lộ trình để kiểm tra các phần luyện còn lại.'
        : 'Đạt bài tổng hợp.'
  return (
    <>
      <p className="mb-4">{instructions[kind]}</p>
      <Exam
        initial={run}
        activity={{ courseId, kind, title, back, min: kind === 'placement' ? 100 : 80, success }}
      />
    </>
  )
}
