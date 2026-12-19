import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Layers,
  RefreshCcw,
  Sparkles,
  Sun,
  FlipVertical2,
  Clock3,
  PenLine,
  ClipboardCheck,
  MessageSquareText,
  Flag,
  History,
} from 'lucide-react'
import { AudioButton, StarButton } from '../../components/UI'
import { useFolio } from '../../stores/useFolio'
import { Duration } from '../settings/Settings'
import { useDaily } from '../../hooks/useDaily'
import { useCatalog } from '../../hooks/useCatalog'
import { useSession, begin, updateSession } from '../../stores/session'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, localDate } from '../../database/db'
import { useShortcuts } from '../../hooks/useShortcuts'
import { Goals } from '../path/Goals'
import { pathTo, unitById } from '../../data/path'
import { Progress } from '../../components/UI'
import hero from '../../assets/illustrations/reading.webp'
import './today.css'

const icons = {
  'goi-nho': PenLine,
  'ngu-phap-unit': BookOpen,
  'dat-cau': MessageSquareText,
  'kiem-tra': ClipboardCheck,
  'cuoi-buoi': ClipboardCheck,
  'tong-hop': Flag,
  'tu-moi': Layers,
  'den-han': RefreshCcw,
  'bai-hoc': BookOpen,
  'ngu-phap': BookOpen,
  'van-dung': Layers,
  'loi-sai': History,
}
function Greeting({ date }) {
  const hour = date.getHours()
  const time =
    hour < 5
      ? 'Chào bạn'
      : hour < 12
        ? 'Chào buổi sáng'
        : hour < 18
          ? 'Chào buổi chiều'
          : 'Chào buổi tối'
  return <h1>{time}!</h1>
}
function DailyWord({ pool }) {
  const [flipped, flip] = useState(false)
  const { accent, axis } = useFolio((s) => s.preferences)
  const { words } = useCatalog()
  const ordered = (pool.length ? pool : words).filter(
    (w) => w.example && w.example.length <= 100 && w.en.length < 26,
  )
  if (!ordered.length && words.length) ordered.push(words[0])
  const word = ordered[Number(localDate().replaceAll('-', '')) % ordered.length]
  useShortcuts((key) => {
    if (key === ' ') {
      flip(!flipped)
      return true
    }
  })
  if (!word)
    return (
      <Link to="/tu-vung" className="panel paper">
        Thêm từ đầu tiên
      </Link>
    )
  return (
    <div className="daily-stack paper-stack">
      <div className="perspective" data-axis={axis}>
        <div className={'flipper ' + (flipped ? 'flipped' : '')}>
          {[false, true].map((back) => (
            <section
              key={String(back)}
              className={'card-face daily-word paper ' + (back ? 'back' : '')}
              inert={flipped !== back}
              aria-hidden={flipped !== back}
            >
              <div className="daily-header">
                <h2 className="eyebrow">
                  <Sparkles size={18} />
                  Từ trong ngày
                </h2>
                <StarButton word={word} />
              </div>
              {back ? (
                <div className="daily-answer">
                  <h3>{word.meaning}</h3>
                  <div className="flex items-center gap-1">
                    <p lang="en">{word.example}</p>
                    {word.example && <AudioButton text={word.example} sentence />}
                  </div>
                  <small>{word.translation}</small>
                </div>
              ) : (
                <div className="daily-prompt">
                  <div className="flex items-center gap-3">
                    <h3 lang="en">{word.en}</h3>
                    <AudioButton text={word.en} />
                  </div>
                  <p className="mt-1">
                    {word.ipa[accent]}
                    <i className="dot" />
                    {word.part}
                  </p>
                </div>
              )}
              <button className="flip-hit" onClick={() => flip(!flipped)}>
                <FlipVertical2 size={16} />
                {back ? 'Lật lại' : 'Xem nghĩa'}
              </button>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

function Recent({ date }) {
  const active = useLiveQuery(
    async () => {
      const from = Date.now() - 8 * 86400000
      const records = await Promise.all(
        [db.attempts, db.answers, db.reviews].map((table) =>
          table.where('at').above(from).toArray(),
        ),
      )
      const sessions = await db.sessions.toArray()
      const seconds = sessions.reduce((sum, s) => sum + (s.days?.[localDate()] || 0), 0)
      return {
        seconds,
        days: new Set([
          ...records.flat().map((a) => localDate(a.at)),
          ...sessions.flatMap((s) => Object.keys(s.days || {})),
        ]),
      }
    },
    [localDate(date)],
    { days: new Set(), seconds: 0 },
  )
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(date)
    day.setDate(day.getDate() - (6 - i))
    return {
      day,
      studied: active.days.has(localDate(day)),
    }
  })
  return (
    <section className="recent paper">
      <div className="recent-heading">
        <History />
        <div>
          <h2>Hoạt động gần đây</h2>
          <p>
            {active.seconds
              ? 'Hôm nay · ' +
                (active.seconds >= 60
                  ? Math.floor(active.seconds / 60) + ' phút'
                  : Math.floor(active.seconds) + ' giây')
              : '7 ngày qua'}
          </p>
        </div>
      </div>
      <div className="week">
        {days.map(({ day, studied }, i) => (
          <div className={i === 6 ? 'today' : ''} key={i}>
            <span>{day.getDay() === 0 ? 'CN' : 'T' + (day.getDay() + 1)}</span>
            <b
              className={studied ? 'studied' : ''}
              aria-label={'Ngày ' + day.getDate() + (studied ? ', đã học' : ', chưa học')}
            >
              {studied ? <Check size={16} /> : day.getDate()}
            </b>
          </div>
        ))}
      </div>
      <Link className="text-link" to="/on-tap/lich-su">
        Xem lịch sử
        <ArrowRight size={17} />
      </Link>
    </section>
  )
}
export default function Today() {
  const date = new Date()
  const { minutes, newLimit } = useFolio((s) => s.preferences)
  const lastPath = useFolio((s) => s.lastPath)
  const daily = useDaily(),
    session = useSession((s) => s.row)
  const navigate = useNavigate()
  if (!daily) return <p>Đang chuẩn bị buổi học…</p>
  const { course, todayNew } = daily
  const unit = session ? unitById[session.plan[session.index].courseId] : course.current?.unit
  const plan = session?.plan || daily.plan,
    completed = session?.completed || []
  const count = completed.length,
    due = daily.due.length,
    upcoming = daily.fresh.length
  async function start(index) {
    const i = index ?? session?.index ?? 0
    if (!session && plan[i].id === 'thu-vien') return navigate(plan[i].to)
    const row = session
      ? await updateSession({
          status: 'active',
          index: i,
          path: index === undefined ? session.path : plan[i].to,
        })
      : await begin(plan, minutes, i)
    if (row) navigate(row.path)
  }
  return (
    <div className="today-page">
      <section className="hero surface">
        <img className="hero-art" src={hero} alt="" fetchPriority="high" />
        <div className="hero-copy">
          <div className="hero-date">
            <Sun size={19} />
            {date.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </div>
          {unit ? <h1>{unit.subtitle}</h1> : <Greeting date={date} />}
          {unit && (
            <p className="unit-heading">
              {unit.level} · Unit {unit.number} · {unit.title}
            </p>
          )}
          <p>
            {session ? (
              'Buổi ' + session.minutes + ' phút · ' + plan[session.index].title
            ) : due || upcoming ? (
              <>
                Bạn có {due > 0 && <strong>{due} từ cần ôn</strong>}
                {!!due && !!upcoming && ' và '}
                {upcoming > 0 && <strong>{upcoming} từ mới</strong>} trong buổi này.
              </>
            ) : (
              plan[0].info
            )}
          </p>
          <div className="flex items-center hero-actions">
            <button className="btn accent" onClick={() => start()}>
              {session ? 'Tiếp tục học' : plan[0].id === 'thu-vien' ? plan[0].title : 'Bắt đầu học'}
              <ArrowRight size={19} />
            </button>
            {!session && <Duration />}
          </div>
        </div>
      </section>
      {!session && (
        <section className="goal-strip paper">
          <Goals quick={unit && pathTo(unit.id, 'thu-suc')} />
        </section>
      )}
      <div className="daily-grid">
        <section className="plan paper">
          <div className="plan-heading">
            <h2>Kế hoạch hôm nay</h2>
            <div className="inline-flex items-center gap-2.5">
              <div className="plan-meter" aria-hidden="true">
                {plan.map((p, i) => (
                  <i key={p.id} className={completed.includes(i) ? 'done' : ''} />
                ))}
              </div>
              <span aria-label={count + ' trên ' + plan.length + ' mục đã hoàn thành'}>
                {count}/{plan.length}
              </span>
            </div>
          </div>
          <div className="plan-list">
            {plan.map(({ id, title, info, minutes }, i) => {
              const Icon = icons[id] || Layers
              const tone = ['green', 'orange', 'purple'][i % 3]
              return (
                <button onClick={() => start(i)} key={id} className="plan-row text-left w-full">
                  <span className={'tile-icon ' + tone}>
                    <Icon />
                  </span>
                  <div className="grow">
                    <h3>{title}</h3>
                    <p>{info}</p>
                  </div>
                  {completed.includes(i) ? (
                    <span className="finished">
                      <Check size={18} />
                      Xong
                    </span>
                  ) : (
                    <span className="row-time">
                      <Clock3 size={15} />
                      {minutes} phút
                    </span>
                  )}
                  <ChevronRight className="go" size={19} />
                </button>
              )
            })}
            {!session && lastPath && (
              <Link className="text-link mt-4" to={lastPath}>
                Tiếp tục bài đang dở <ArrowRight size={16} />
              </Link>
            )}
            {due > daily.old.length && (
              <p className="mt-3">Còn {due - daily.old.length} từ đến hạn ngoài kế hoạch.</p>
            )}
          </div>
        </section>
        <aside className="today-side">
          <section className="paper target-panel">
            <div className="actions">
              <h2 className="grow">Từ mới hôm nay</h2>
              <strong>
                {todayNew}
                {newLimit ? ' / ' + newLimit : ''}
              </strong>
            </div>
            {!!newLimit && (
              <Progress
                value={Math.min(newLimit, todayNew)}
                total={newLimit}
                label="Mục tiêu từ mới"
              />
            )}
            <p>
              {newLimit === 0
                ? 'Đang tắt gợi ý từ mới.'
                : todayNew >= newLimit
                  ? 'Đã đạt mục tiêu hôm nay.'
                  : daily.struggling
                    ? 'Giảm số từ mới để dành thời gian ôn lỗi.'
                    : 'Tính khi tự đánh giá thẻ lần đầu. Mỗi buổi học một Unit, bạn có thể học thêm buổi trong ngày.'}
            </p>
            {unit && !session && (
              <Link className="text-link" to={pathTo(unit.id, 'thu-suc')}>
                Đã biết bài này? Kiểm tra nhanh <ArrowRight size={15} />
              </Link>
            )}
          </section>
          <DailyWord pool={daily.unitWords} />
        </aside>
      </div>
      <Recent date={date} />
    </div>
  )
}
