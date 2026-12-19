import { useDaily } from '../../hooks/useDaily'
import { useNextStep } from './NextStep'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Pause, Play, ArrowRight } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { addTime, sessionSummary } from '../../repositories/sessions'
import { onFailure } from '../../stores/useFolio'
import { useSession, updateSession } from '../../stores/session'
import { useCatalog } from '../../hooks/useCatalog'
import { Empty, PageHeading, BackLink } from '../../components/UI'
export const elapsed = (seconds) =>
  Math.floor(seconds / 60) + ' phút ' + Math.floor(seconds % 60) + ' giây'
export function SessionBar() {
  const { pathname } = useLocation()
  const row = useSession((s) => s.row),
    navigate = useNavigate()
  const [confirm, set] = useState(false)
  const step = useNextStep()
  const active = row?.status === 'active',
    id = row?.id
  const studypage =
    /^\/(lo-trinh\/[^/]+\/[^/]+|tu-vung\/[^/]+\/[^/]+|ngu-phap\/.+|on-tap\/(ngu-phap|loi-sai|toeic))/.test(
      pathname,
    )
  useEffect(() => {
    if (!active || !studypage) return
    const current = useSession.getState().row
    if (current.plan[current.index]?.courseId) return
    const lesson = pathname.startsWith('/ngu-phap/') && pathname.split('/')[2]
    updateSession({
      path: pathname,
      ...(lesson && { visited: [...new Set([...(current.visited || []), lesson])] }),
    })
  }, [pathname, active, studypage])
  useEffect(() => {
    if (!studypage || (id && !active)) return
    let last = Date.now(),
      touch = last,
      visible = !document.hidden
    function flush() {
      const now = Date.now(),
        seconds = (Math.min(touch + 60000, now) - last) / 1000
      if (visible && seconds > 0 && now - last < 11000) addTime(id, seconds, now)?.catch(onFailure)
      last = now
    }
    function input() {
      touch = Date.now()
    }
    function visibility() {
      flush()
      visible = !document.hidden
      input()
    }
    const timer = setInterval(flush, 5000)
    const hooks = ['pointerdown', 'keydown', 'scroll', 'touchstart']
    hooks.forEach((k) => window.addEventListener(k, input, { passive: true }))
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', flush)
    window.addEventListener('folio-flush', flush)
    return () => {
      clearInterval(timer)
      flush()
      hooks.forEach((k) => window.removeEventListener(k, input))
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', flush)
      window.removeEventListener('folio-flush', flush)
    }
  }, [studypage, id, active])
  if (!row) return null
  async function finish(completed = row.completed) {
    window.dispatchEvent(new Event('folio-flush'))
    const result = await updateSession({ status: 'done', endedAt: Date.now(), completed })
    set(false)
    if (result) navigate('/on-tap/tong-ket?id=' + id)
  }
  async function next() {
    if (step) return step.advance()
    if (row.plan[row.index].courseId) return navigate(row.path)
    const completed = [...new Set([...row.completed, row.index])]
    const index = row.plan.findIndex((_, i) => !completed.includes(i))
    if (index === -1) return finish(completed)
    const path = row.plan[index].to
    if (await updateSession({ completed, index, path })) navigate(path)
  }
  return (
    <aside className="actions session-bar paper">
      <strong className="grow">
        {active ? row.plan[row.index]?.title : 'Đã tạm dừng'} · {row.index + 1}/{row.plan.length}
      </strong>
      {confirm ? (
        <>
          <button className="text-link" onClick={() => set(false)}>
            Quay lại
          </button>
          <button className="text-link danger" onClick={() => finish()}>
            Xác nhận kết thúc
          </button>
        </>
      ) : (
        <>
          {active ? (
            <>
              <button
                className="text-link"
                onClick={async () => {
                  window.dispatchEvent(new Event('folio-flush'))
                  if (await updateSession({ status: 'paused' })) navigate('/')
                }}
              >
                <Pause size={15} />
                Tạm dừng
              </button>
              {pathname !== '/' && (
                <button className="text-link" onClick={next}>
                  {step
                    ? step.completed
                      ? 'Tiếp theo'
                      : 'Bỏ qua mục'
                    : row.plan[row.index].courseId
                      ? 'Về buổi học'
                      : 'Xong mục này'}{' '}
                  <ArrowRight size={15} />
                </button>
              )}
            </>
          ) : (
            pathname !== '/' && (
              <button
                className="text-link"
                onClick={async () => {
                  if (await updateSession({ status: 'active' })) navigate(row.path)
                }}
              >
                <Play size={15} />
                Tiếp tục
              </button>
            )
          )}
          <button className="text-link" onClick={() => set(true)}>
            Kết thúc
          </button>
        </>
      )}
    </aside>
  )
}
export function Summary() {
  const [params] = useSearchParams(),
    id = params.get('id')
  const data = useLiveQuery(() => (id ? sessionSummary(id) : null), [id])
  const { byId, lessons } = useCatalog()
  const daily = useDaily()
  if (data === undefined) return null
  if (!data) return <Empty title="Không tìm thấy buổi học" />
  const { session, fresh, old, grammar, correct, total, weak, hard } = data
  const focus = [
    ...weak,
    ...hard.map((id) => byId[id]?.en || lessons.find((l) => l.id === id)?.title),
  ].filter(Boolean)
  return (
    <>
      <BackLink to="/">Hôm nay</BackLink>
      <PageHeading
        title="Tổng kết buổi học"
        subtitle={
          new Date(session.startedAt).toLocaleString('vi-VN') + ' · ' + elapsed(session.seconds)
        }
      />
      <section className="panel paper stack">
        <h2>{total ? Math.round((correct * 100) / total) + '% chính xác' : 'Buổi tự học'}</h2>
        <p>
          {fresh} từ mới · {old} từ đã ôn · {grammar} bài ngữ pháp
        </p>
        <p>
          {correct} câu đúng · {total - correct} câu sai hoặc bỏ qua
        </p>
        <div className="tip">
          {focus.length
            ? 'Nên luyện thêm · ' + [...new Set(focus)].join(', ')
            : 'Buổi tới, hãy kiểm tra thẻ đến hạn rồi tiếp tục bài ngữ pháp.'}
        </div>
        {daily && (
          <p>
            Tiếp theo · {daily.course.current?.unit.title ?? daily.course.level} ·{' '}
            {daily.plan[0].title}
          </p>
        )}
        <div className="actions">
          <Link className="btn" to={weak.length ? '/on-tap/loi-sai' : '/on-tap'}>
            {weak.length ? 'Ôn câu sai' : 'Xem lịch ôn'}
          </Link>
          <Link className="text-link" to="/">
            Về Hôm nay
          </Link>
        </div>
      </section>
    </>
  )
}
