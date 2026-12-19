import { useSession } from './stores/session'
import { SessionBar, Summary } from './features/today/Session'
import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import { Link, Routes, Route, useLocation } from 'react-router-dom'
import { LazyMotion, domAnimation, m } from 'motion/react'
import { Header, sections } from './components/Header'
import { Empty, Toast } from './components/UI'
import { useFolio } from './stores/useFolio'
import { stopSpeech } from './services/speech'
import { armFeedback } from './services/feedback'
const Today = lazy(() => import('./features/today/Today'))

const LearningPath = lazy(() => import('./features/path/LearningPath'))
const Vocabulary = lazy(() => import('./features/vocabulary/Vocabulary'))
const Grammar = lazy(() => import('./features/grammar/Grammar'))
const Exchange = lazy(() => import('./features/exchange/Exchange'))
const Review = lazy(() => import('./features/review/Review'))
// Pick the transition once per route. Changing preferences must not remount the lesson.
function PageTransition({ children }) {
  const [skip] = useState(
    () =>
      useFolio.getState().preferences.reduce ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  if (skip) return <div>{children}</div>
  return (
    <m.div
      initial={{ opacity: 0.4, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
    >
      {children}
    </m.div>
  )
}
function App() {
  const content = useRef(null)
  useLayoutEffect(() => {
    const arm = (e) => armFeedback(e, useFolio.getState().preferences)
    window.addEventListener('pointerdown', arm, true)
    window.addEventListener('keydown', arm, true)
    return () => {
      window.removeEventListener('pointerdown', arm, true)
      window.removeEventListener('keydown', arm, true)
    }
  }, [])
  const { theme, scale, reduce, speed } = useFolio((s) => s.preferences)
  const { pathname } = useLocation()
  const paused = useSession(
    (s) => s.row?.status === 'paused' && s.row.path === pathname && pathname !== '/',
  )
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    root.dataset.motion = reduce ? 'reduce' : 'normal'
    root.style.fontSize = scale + '%'
    root.style.setProperty('--flip-time', speed + 'ms')
  }, [theme, scale, reduce, speed])
  useLayoutEffect(() => {
    document.title =
      'Folio · ' +
      (sections.find((s) => s.to === '/' + pathname.split('/')[1])?.name ?? 'Học tiếng Anh')
    window.scrollTo(0, 0)
    return stopSpeech
  }, [pathname])
  return (
    <LazyMotion features={domAnimation}>
      <button
        type="button"
        className="skip-link"
        onClick={() => {
          content.current.focus({ preventScroll: true })
          content.current.scrollIntoView()
        }}
      >
        Đến nội dung học
      </button>
      <Header />
      <main ref={content} id="content" className="container-folio" tabIndex={-1}>
        <SessionBar />
        <Suspense fallback={<p role="status">Đang mở bài học…</p>}>
          <PageTransition key={pathname}>
            {paused ? (
              <Empty title="Buổi học đang tạm dừng">
                <Link className="text-link" to="/">
                  Xem kế hoạch hôm nay
                </Link>
              </Empty>
            ) : (
              <Routes>
                <Route path="on-tap/tong-ket" element={<Summary />} />
                <Route path="lo-trinh/:id?/:stage?" element={<LearningPath />} />
                <Route index element={<Today />} />
                <Route path="du-lieu" element={<Exchange />} />
                <Route path="tu-vung/:deckId?/:mode?" element={<Vocabulary />} />
                <Route path="ngu-phap/:lessonId?/:step?" element={<Grammar />} />
                <Route path="on-tap/:view?" element={<Review />} />
                <Route
                  path="*"
                  element={
                    <Empty title="Không tìm thấy trang">
                      <Link className="btn" to="/">
                        Về Hôm nay
                      </Link>
                    </Empty>
                  }
                />
              </Routes>
            )}
          </PageTransition>
        </Suspense>
      </main>
      <Toast />
    </LazyMotion>
  )
}
export default App
