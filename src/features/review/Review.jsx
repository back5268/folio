import { Passage } from '../practice/Passage'
import { lazy, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { wordGroups } from '../../services/plan'
import {
  ArrowRight,
  Layers,
  ListChecks,
  PenLine,
  BookOpen,
  ChevronRight,
  History,
  NotebookPen,
  RefreshCcw,
  Star,
  ChartNoAxesColumn,
} from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, localDate } from '../../database/db'
import { useDaily } from '../../hooks/useDaily'
import { useCatalog } from '../../hooks/useCatalog'
import { useFolio, onFailure } from '../../stores/useFolio'
import { BackLink, PageHeading, Empty } from '../../components/UI'
import { Field } from '../../components/Fields'
import { Related } from '../../components/Lookup'
import Quiz from '../practice/Quiz'
import { elapsed } from '../today/Session'
import GrammarReview from './GrammarReview'
import Analytics from './Analytics'
import './review.css'
const Toeic = lazy(() => import('../practice/Toeic'))
const notebook = '/on-tap/loi-sai'
const back = <BackLink to="/on-tap">Ôn tập</BackLink>
function Center() {
  const { words } = useCatalog(),
    daily = useDaily()
  if (!daily) return null
  const { mistakes, due, old, fresh, grammarDue } = daily
  const { unlearned, frequent } = wordGroups(words, daily.cards, mistakes)
  const rows = [
    [BookOpen, 'Luyện TOEIC', 'Part 5 · Part 6 · Mini test', '/on-tap/toeic', 'purple'],
    [
      NotebookPen,
      'Sổ tay lỗi sai',
      mistakes.filter((m) => !m.resolved).length + ' câu cần luyện',
      notebook,
      'orange',
    ],
    [
      Star,
      'Từ có sao',
      words.filter((w) => w.favorite).length + ' từ đã lưu',
      '/tu-vung/yeu-thich',
      'green',
    ],
    [
      BookOpen,
      'Ôn nhanh ngữ pháp',
      grammarDue.length + ' bài đến hạn',
      '/on-tap/ngu-phap',
      'purple',
    ],
    [
      Layers,
      'Từ chưa nhớ',
      unlearned.length + ' từ mới, đang học hoặc học lại',
      '/tu-vung/chua-nho',
      'green',
    ],
    [
      PenLine,
      'Từ thường xuyên sai',
      frequent.length + ' từ sai từ hai lần',
      '/tu-vung/hay-sai',
      'orange',
    ],
    [
      ListChecks,
      'Kiểm tra tổng hợp',
      'Chọn từ trong mọi bộ',
      '/tu-vung/tong-hop/kiem-tra',
      'purple',
    ],
    [History, 'Lịch sử học', 'Buổi học và kết quả', '/on-tap/lich-su', 'green'],
    [ChartNoAxesColumn, 'Tiến độ học tập', 'Thống kê và lịch ôn', '/on-tap/thong-ke', 'orange'],
  ]
  return (
    <>
      <PageHeading title="Ôn tập" />
      <section className="surface review-hero">
        <div>
          <span className="flex gap-2 items-center">
            <RefreshCcw size={17} />
            Hôm nay
          </span>
          <h2>{due.length} từ đến hạn</h2>
          <p>
            {old.length
              ? 'Ôn ' + old.length + ' từ · ' + (due.length - old.length) + ' từ ngoài giới hạn'
              : fresh.length
                ? fresh.length + ' từ mới trong kế hoạch'
                : 'Bạn có thể luyện thêm trong thư viện.'}
          </p>
        </div>
        <Link
          className="btn accent"
          to={
            old.length ? '/tu-vung/den-han/the' : fresh.length ? '/tu-vung/tu-moi/the' : '/tu-vung'
          }
        >
          {old.length ? 'Ôn ngay' : fresh.length ? 'Học từ mới' : 'Thư viện'}
          <ArrowRight />
        </Link>
      </section>
      <div className="review-grid">
        {rows.map(([Icon, title, detail, to, tone]) => (
          <Link className="paper review-link" key={to} to={to}>
            <span className={'tile-icon ' + tone}>
              <Icon />
            </span>
            <div className="grow">
              <h3>{title}</h3>
              <p>{detail}</p>
            </div>
            <ChevronRight size={19} className="go" />
          </Link>
        ))}
      </div>
    </>
  )
}
function HistoryPage() {
  const rows = useLiveQuery(
    async () =>
      [
        ...(await db.attempts.toArray()),
        ...(await db.sessions.filter((s) => s.status === 'done').toArray()).map((s) => ({
          id: s.id,
          at: s.endedAt || s.updatedAt,
          title: s.free ? 'Tự học' : 'Buổi ' + s.minutes + ' phút',
          detail: elapsed(s.seconds),
          session: !s.free,
        })),
      ].sort((a, b) => b.at - a.at),
    [],
    [],
  )
  const [cap, set] = useState(50)
  return (
    <>
      {back}
      <PageHeading title="Lịch sử học" />
      <section className="review-log paper">
        {rows.length ? (
          rows.slice(0, cap).map((r) => (
            <div key={r.id} className="history-item">
              <div>
                <h3>{r.title}</h3>
                <p>{r.detail}</p>
                {r.session && (
                  <Link className="text-link" to={'/on-tap/tong-ket?id=' + r.id}>
                    Xem tổng kết
                  </Link>
                )}
              </div>
              <small>{new Date(r.at).toLocaleString('vi-VN')}</small>
            </div>
          ))
        ) : (
          <p>Chưa có buổi học nào hoàn tất.</p>
        )}
        {cap < rows.length && (
          <button className="text-link" onClick={() => set(cap + 50)}>
            Xem thêm
          </button>
        )}
      </section>
    </>
  )
}
function Notebook() {
  const mistakes = useLiveQuery(() => db.mistakes.orderBy('at').reverse().toArray(), [], [])
  const { byId, deckById } = useCatalog()
  const [items, start] = useState(() => useFolio.getState().bookmarks[notebook]?.items)
  const [filters, set] = useState({})
  const props = (name) => ({
    value: filters[name] || '',
    onChange: (e) => set({ ...filters, [name]: e.target.value }),
  })
  const topic = (m) => deckById[byId[m.question.wordId]?.deckId]?.title
  const selected = mistakes.filter(
    (m) =>
      (!filters.date || m.history.some((h) => !h.correct && localDate(h.at) === filters.date)) &&
      (!filters.topic || filters.topic === m.topic || filters.topic === topic(m)) &&
      (!filters.frequency || m.count >= +filters.frequency) &&
      (!filters.state || m.resolved === (filters.state === 'done')),
  )
  if (items)
    return (
      <>
        {back}
        <Quiz
          title="Sổ tay lỗi sai"
          questions={items}
          back={{ to: '/on-tap', name: 'Về ôn tập' }}
        />
        <button
          className="text-link mt-4"
          onClick={() => {
            useFolio.getState().remember(notebook, null)
            start(null)
          }}
        >
          Về danh sách lỗi
        </button>
      </>
    )
  return (
    <>
      {back}
      <PageHeading
        title="Sổ tay lỗi sai"
        subtitle="Lưu cả lần trả lời đúng khi luyện lại. Bạn có thể đánh dấu đã hiểu bất cứ lúc nào."
      />
      {!mistakes.length ? (
        <Empty title="Chưa có lỗi sai">
          <Link className="btn" to="/tu-vung">
            Mở thư viện
          </Link>
        </Empty>
      ) : (
        <>
          <section className="paper panel stack">
            <div className="fields">
              <Field
                label="Chủ đề"
                choices={[
                  ['', 'Tất cả'],
                  ...new Set(mistakes.flatMap((m) => [m.topic, topic(m)]).filter(Boolean)),
                ]}
                {...props('topic')}
              />
              <Field label="Ngày sai" type="date" {...props('date')} />
              <Field label="Số lần sai tối thiểu" type="number" min="1" {...props('frequency')} />
              <Field
                label="Trạng thái"
                choices={[
                  ['', 'Tất cả'],
                  ['new', 'Cần ôn'],
                  ['done', 'Đã hiểu'],
                ]}
                {...props('state')}
              />
            </div>
            <button
              className="btn justify-self-start"
              disabled={!selected.length}
              onClick={() => start(selected.map((m) => m.question))}
            >
              Luyện lại ({selected.length})<ArrowRight />
            </button>
          </section>
          <div className="paper review-log">
            {selected.map((m) => (
              <article className="mistake" key={m.id}>
                <small>
                  {m.topic} · {localDate(m.at)} · Sai {m.count} lần {m.resolved ? '· Đã hiểu' : ''}
                </small>
                <h3>{m.question.prompt}</h3>
                <Passage q={m.question} lookup />
                <p>
                  Đã trả lời <b className="error">{m.value || 'Bỏ qua'}</b> · Đáp án{' '}
                  <b className="success">{m.question.answer}</b>
                </p>
                <p>{m.question.explanation}</p>
                <Related q={m.question} />
                <div className="actions my-4">
                  <button className="text-link" onClick={() => start([m.question])}>
                    Luyện câu này
                  </button>
                  {topic(m) && (
                    <Link className="text-link" to={'/tu-vung/' + byId[m.question.wordId].deckId}>
                      {topic(m)}
                    </Link>
                  )}
                  <button
                    className="text-link ml-auto"
                    onClick={() =>
                      db.mistakes
                        .update(m.id, { resolved: !m.resolved, updatedAt: Date.now() })
                        .catch(onFailure)
                    }
                  >
                    {m.resolved ? 'Đánh dấu cần ôn' : 'Đánh dấu đã hiểu'}
                  </button>
                </div>
                <details>
                  <summary>Lịch sử · {m.history.length} lượt</summary>
                  {m.history.map((h) => (
                    <p key={h.id}>
                      {new Date(h.at).toLocaleString('vi-VN')} · {h.correct ? 'Đúng' : 'Sai'} ·{' '}
                      {h.value || 'Bỏ qua'}
                    </p>
                  ))}
                </details>
              </article>
            ))}
          </div>
        </>
      )}
    </>
  )
}
export default function Review() {
  const { view } = useParams()
  if (!view) return <Center />
  if (view === 'toeic') return <Toeic />
  if (view === 'loi-sai') return <Notebook />
  if (view === 'lich-su') return <HistoryPage />
  if (view === 'ngu-phap') return <GrammarReview />
  if (view === 'thong-ke') return <Analytics />
  return <Navigate replace to="/on-tap" />
}
