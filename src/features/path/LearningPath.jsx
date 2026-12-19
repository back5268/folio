import { lazy } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Check, ChevronDown, Flag, ArrowRight, BookOpen } from 'lucide-react'
import { db } from '../../database/db'
import { levels, unitById, pathTo } from '../../data/path'
import { courseProgress } from '../../services/path'
import { useCatalog } from '../../hooks/useCatalog'
import { useFolio } from '../../stores/useFolio'
import { coverFor } from '../../repositories/catalog'
import { Progress } from '../../components/UI'
import { Goals } from './Goals'
import './path.css'
const Activity = lazy(() => import('./Activity'))

export default function LearningPath() {
  const { id, stage } = useParams()
  return id ? <Activity id={id} stage={stage} /> : <Overview />
}
function Overview() {
  const [params, set] = useSearchParams()
  const prefs = useFolio((s) => s.preferences)
  const { lessons, byId } = useCatalog()
  const attempts = useLiveQuery(() => db.attempts.toArray())
  const theory = useLiveQuery(() => db.progress.toArray(), [], [])
  if (!attempts) return <p role="status">Đang mở lộ trình…</p>
  const progress = courseProgress(attempts, prefs, theory)
  const level =
    levels.find((l) => l.id === params.get('bac')) ?? levels.find((l) => l.id === progress.level)
  const { items, current, count, best, done } = progress.levels[level.id]
  const focused = items.find((item) => item.unit.id === params.get('unit'))
  return (
    <div className="path-page">
      <div className="page-heading">
        <h1>Lộ trình học</h1>
        <nav aria-label="Cấp độ" className="path-tabs">
          {levels.map((l) => (
            <button aria-pressed={level.id === l.id} onClick={() => set({ bac: l.id })} key={l.id}>
              {l.id}
            </button>
          ))}
        </nav>
      </div>
      <div className="path-layout">
        <aside className="paper path-cover">
          <img src={coverFor(level.cover)} alt="" />
          <div className="stack">
            <h2>
              {level.id} · {level.name}
            </h2>
            <p>{level.goal}</p>
            <Progress label="Tiến độ cấp độ" value={count} total={items.length} />
            <strong>
              {count}/{items.length} Unit {done ? '· Đã hoàn thành' : ''}
            </strong>
            <details className="criteria">
              <summary>Điều kiện hoàn thành</summary>
              <p>
                Viết đúng từng từ, đạt 60% từng phần ngữ pháp và đặt câu, tự đánh giá câu viết đạt
                yêu cầu, rồi đạt 80% bài cuối Unit. Bài kiểm tra ngữ pháp trong thư viện từ 80% cũng
                được tính. Hoặc vượt kiểm tra nhanh với 3/3 câu.
              </p>
              <p>Hoàn thành mọi Unit và đạt 80% bài tổng hợp. Đây là tiêu chí tự học của Folio.</p>
            </details>
            <Goals settings onChange={() => set({})} />
            {level.id !== progress.level && (
              <button
                className="btn"
                onClick={() => {
                  const target =
                    level.id === 'TOEIC' ||
                    prefs.target === 'TOEIC' ||
                    levels.findIndex((l) => l.id === prefs.target) < levels.indexOf(level)
                      ? level.id
                      : prefs.target
                  useFolio
                    .getState()
                    .configure(level.id === 'TOEIC' ? { target } : { start: level.id, target })
                  set({})
                }}
              >
                Học từ {level.id}
                <ArrowRight />
              </button>
            )}
            {level.id === progress.level && (
              <Link className="btn" to="/">
                Kế hoạch hôm nay <ArrowRight />
              </Link>
            )}
          </div>
        </aside>
        <div className="paper syllabus" key={focused?.unit.id || level.id}>
          {items.map(({ unit, done, skipped, checked, grammar, recall, sentences, review }) => {
            const active = unit === current?.unit
            const available = done || active
            const l = lessons.find((l) => l.id === unit.lessonId)
            return (
              <details key={unit.id} open={focused ? focused.unit === unit : active}>
                <summary>
                  <b className={'unit-num ' + (active ? 'now' : '')}>
                    {done ? <Check /> : unit.number}
                  </b>
                  <span>
                    <small>
                      {done
                        ? skipped
                          ? 'Đã vượt qua kiểm tra nhanh'
                          : 'Đã hoàn thành'
                        : active
                          ? 'Unit tiếp theo'
                          : 'Unit ' + unit.number}{' '}
                      · {unit.subtitle}
                    </small>
                    <strong>{unit.title}</strong>
                  </span>
                  <ChevronDown size={18} />
                </summary>
                <div className="unit-description stack">
                  <p>{unit.goal}</p>
                  <div className="sample-sentence" lang="en">
                    {unit.pattern}
                  </div>
                  <p>{unit.wordIds.map((id) => byId[id]?.en ?? 'Đã xóa').join(' · ')}</p>
                  {available ? (
                    <div className="stage-links">
                      {[
                        ['the', 'Học thẻ', false],
                        [
                          'goi-nho',
                          'Viết từ · ' + checked.size + '/' + unit.wordIds.length,
                          recall,
                        ],
                        ['ngu-phap-unit', 'Ngữ pháp', grammar],
                        ['dat-cau', 'Đặt câu', sentences],
                        ['kiem-tra', 'Kiểm tra Unit', review],
                      ].map(([stage, name, complete]) => (
                        <Link key={stage} to={pathTo(unit.id, stage)}>
                          {complete && <Check size={15} />}
                          {name}
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <small>Hoàn thành {current?.unit.title} để tiến tới Unit này.</small>
                  )}
                  {active && (
                    <Link className="text-link" to={pathTo(unit.id, 'thu-suc')}>
                      Kiểm tra nhanh · 3 câu <ArrowRight size={16} />
                    </Link>
                  )}
                  {l && (
                    <Link className="text-link" to={'/ngu-phap/' + l.id}>
                      <BookOpen size={16} /> Bài tra cứu · {l.title}
                    </Link>
                  )}
                  <small>
                    {unit.requires
                      ? 'Học sau ' + unitById[unit.requires].title
                      : 'Bắt đầu cấp độ ' + level.id}
                  </small>
                </div>
              </details>
            )
          })}
          <div className="path-exam">
            <Flag size={19} />
            <div>
              <h3>Kiểm tra tổng hợp {level.id}</h3>
              <p>{best === null ? 'Chưa có kết quả' : 'Cao nhất · ' + best + '%'}</p>
            </div>
            {!current ? (
              <Link className="btn ml-auto" to={pathTo(level.id, 'tong-hop')}>
                Làm bài
              </Link>
            ) : (
              <small>Hoàn thành {items.length - count} Unit còn lại để mở bài.</small>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
