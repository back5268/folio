import { useSession } from '../../stores/session'
import { useDaily } from '../../hooks/useDaily'
import { useState } from 'react'
import { Link, Navigate, useParams, NavLink, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Search as SearchIcon,
  Layers,
  Star,
  GraduationCap,
  ListChecks,
  PenLine,
  Grid2X2,
  TextCursorInput,
  ClipboardCheck,
  List,
} from 'lucide-react'
import { PageHeading, BackLink, Empty, Search } from '../../components/UI'
import { useCatalog } from '../../hooks/useCatalog'
import { fold } from '../../services/practice'
import { CatalogActions } from './Editors'
import { useFolio } from '../../stores/useFolio'
import { WordList, searchWords } from './WordList'
import Flashcards from './Flashcards'
import PracticeModes from './PracticeModes'
import './vocabulary.css'

import { wordGroups } from '../../services/plan'
const queues = {
  'tu-moi': 'Từ mới hôm nay',
  'den-han': 'Từ đến hạn',
  'van-dung': 'Luyện vận dụng',
  'chua-nho': 'Từ chưa nhớ',
  'hay-sai': 'Từ thường xuyên sai',
  'tong-hop': 'Tất cả chủ đề',
}
const modes = [
  ['the', 'Thẻ ghi nhớ', Layers],
  ['hoc', 'Học', GraduationCap],
  ['trac-nghiem', 'Trắc nghiệm', ListChecks],
  ['viet', 'Luyện viết', PenLine],
  ['ghep', 'Ghép thẻ', Grid2X2],
  ['dien-tu', 'Điền từ', TextCursorInput],
  ['kiem-tra', 'Kiểm tra', ClipboardCheck],
  ['danh-sach', 'Danh sách', List],
]

function Library({ favorites }) {
  const { decks, words: allWords, deckById } = useCatalog()
  const [query, setQuery] = useState('')
  const bookmarks = useFolio((s) => s.bookmarks)
  const matches = decks.filter((d) => fold(d.title + ' ' + d.subtitle).includes(fold(query)))
  const words = searchWords(allWords, query, deckById)
  return (
    <>
      <PageHeading
        title="Từ vựng"
        subtitle={decks.length + ' chủ đề · ' + allWords.length + ' từ vựng'}
      >
        <Link className="btn paper saved" to="/tu-vung/yeu-thich">
          <Star size={18} />
          Có sao ({favorites.words.length})
        </Link>
      </PageHeading>
      <CatalogActions />
      <div className="library-toolbar">
        <h2>Bộ từ vựng</h2>
        <label className="search">
          <SearchIcon size={18} />
          <Search value={query} setValue={setQuery} placeholder="Tìm chủ đề, từ hoặc nghĩa…" />
        </label>
      </div>
      <div className="deck-grid">
        {matches.map((d) => (
          <Link className="deck-cover paper" key={d.id} to={'/tu-vung/' + d.id}>
            <img src={d.art} alt="" />
            <div>
              <small>
                {d.level}
                <i className="dot" />
                {d.words.length} từ
              </small>
              <h2>{d.title}</h2>
              <p>{d.subtitle}</p>
              <span className="text-link">
                {bookmarks['/tu-vung/' + d.id + '/the'] ? 'Học tiếp' : 'Mở bộ thẻ'}
                <ArrowRight size={17} />
              </span>
            </div>
          </Link>
        ))}
      </div>
      {query.trim() && (!matches.length || words.length > 0) && (
        <div className="mt-6">
          <WordList words={words} lookup />
        </div>
      )}
    </>
  )
}
function Modes({ deck, mode }) {
  const navigate = useNavigate()
  const root = '/tu-vung/' + deck.id + '/'
  const current = modes.find((m) => m[0] === mode)
  const Icon = current[2]
  return (
    <>
      <nav className="modes" aria-label="Chế độ học">
        {modes.map(([id, title, Item]) => (
          <NavLink key={id} to={root + id}>
            <Item size={18} />
            {title}
          </NavLink>
        ))}
      </nav>
      <label className="mode-picker">
        <Icon size={19} />
        {current[1]}
        <ChevronDown size={16} />
        <select
          aria-label="Chế độ học"
          value={mode}
          onChange={(e) => navigate(root + e.target.value)}
        >
          {modes.map(([id, title]) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
      </label>
    </>
  )
}

function Deck({ deck, back }) {
  const path = '/tu-vung/' + deck.id
  return (
    <>
      {back}
      {!deck.review && deck.id !== 'yeu-thich' && <CatalogActions deck={deck} />}
      <div className="deck-header surface">
        <div>
          <small>
            {deck.level ? deck.level + ' · ' : ''}
            {deck.words.length} từ
          </small>
          <h1>{deck.title}</h1>
          <p>{deck.subtitle}</p>
          <Link to={path + '/the'} className="btn accent">
            Học thẻ
            <ArrowRight />
          </Link>
        </div>
        {deck.art && <img src={deck.art} alt="" />}
      </div>
      <div className="mode-grid">
        {modes.slice(1, -1).map(([id, title, Icon]) => (
          <Link to={path + '/' + id} key={id} className="paper">
            <Icon size={20} />
            {title}
            <ChevronRight size={16} />
          </Link>
        ))}
      </div>
      <WordList words={deck.words} />
    </>
  )
}
export default function Vocabulary() {
  const { deckId, mode } = useParams()
  const { decks, words: allWords } = useCatalog()
  const favorites = {
    id: 'yeu-thich',
    title: 'Từ có sao',
    subtitle: 'Bộ từ yêu thích của bạn',
    words: allWords.filter((w) => w.favorite),
  }
  if (!deckId) return <Library favorites={favorites} />
  if (Object.hasOwn(queues, deckId)) return <DailySet id={deckId} mode={mode} />
  const deck = [...decks, favorites].find((d) => d.id === deckId)
  return <DeckPage deck={deck} mode={mode} favorites={favorites} />
}
function DailySet({ id, mode }) {
  const daily = useDaily(),
    session = useSession((s) => s.row)
  const { words } = useCatalog()
  if (!daily) return null
  const planned = session?.status === 'active' && session.plan.find((p) => p.id === id)
  const { unlearned, frequent } = wordGroups(words, daily.cards, daily.mistakes)
  const current = {
    'tu-moi': daily.fresh,
    'den-han': daily.old,
    'van-dung': daily.exercises,
    'chua-nho': unlearned,
    'hay-sai': frequent,
    'tong-hop': words,
  }[id]
  return (
    <Queue
      guided={!!planned?.courseId && mode === 'the'}
      id={id}
      mode={mode}
      ids={planned?.ids || current.map((w) => w.id)}
    />
  )
}
function Queue({ id, mode, ids, guided }) {
  const { byId } = useCatalog()
  const [initial] = useState(() => {
    const saved = useFolio.getState().bookmarks['/tu-vung/' + id + '/' + mode]
    return (
      saved?.ids ||
      saved?.items?.map((q) => q.wordId) ||
      saved?.test?.map((q) => q.wordId) ||
      saved?.words?.map((w) => w.id) ||
      ids
    )
  })
  const words = initial.map((id) => byId[id]).filter(Boolean)
  if (!words.length)
    return (
      <Empty title="Chưa có từ trong lượt này">
        <Link className="btn" to="/on-tap">
          Về ôn tập
        </Link>
      </Empty>
    )
  return (
    <DeckPage mode={mode} guided={guided} deck={{ id, words, review: true, title: queues[id] }} />
  )
}
function DeckPage({ deck, mode, favorites, guided }) {
  if (!deck || (mode && !modes.some((m) => m[0] === mode)))
    return <Navigate replace to="/tu-vung" />
  const review = !!deck.review
  const back = (
    <BackLink to={review ? '/on-tap' : '/tu-vung'}>
      {review ? 'Ôn tập' : 'Thư viện từ vựng'}
    </BackLink>
  )
  if (!deck.words.length && deck !== favorites)
    return (
      <>
        {back}
        <PageHeading title={deck.title} subtitle="Bộ từ này còn trống." />
        <CatalogActions deck={deck} />
      </>
    )
  if (!deck.words.length)
    return (
      <>
        {back}
        <Empty title="Chưa có từ nào được đánh dấu">
          <p>Chọn biểu tượng ngôi sao trên thẻ để học lại từ đó ở đây.</p>
          <Link className="btn" to="/tu-vung">
            Chọn chủ đề
          </Link>
        </Empty>
      </>
    )
  if (!mode) return <Deck deck={deck} back={back} />
  return (
    <div className={guided ? 'study-page guided' : 'study-page'}>
      {!guided && (
        <div className="study-heading">
          <BackLink to={'/tu-vung/' + deck.id}>{deck.title}</BackLink>
        </div>
      )}
      <div className="study surface">
        {!guided && <Modes deck={deck} mode={mode} />}
        {mode === 'the' ? (
          <Flashcards deck={deck} />
        ) : mode === 'danh-sach' ? (
          <WordList words={deck.words} />
        ) : (
          <PracticeModes deck={deck} mode={mode} />
        )}
      </div>
    </div>
  )
}
