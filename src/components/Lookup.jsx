import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCatalog } from '../hooks/useCatalog'
import { normalize } from '../services/practice'
import { WordDetails } from '../features/vocabulary/WordList'
import { EditWord } from '../features/vocabulary/Editors'
import { Dialog } from './UI'
export function Lookup({ children }) {
  const [query, set] = useState('')
  const { words, decks } = useCatalog()
  const word = query && words.find((w) => normalize(w.en) === normalize(query))
  const onClose = () => set('')
  return (
    <>
      {children.split(/([a-zA-Z]+(?:[-'’][a-zA-Z]+)*)/).map((piece, i) =>
        i % 2 ? (
          <button key={i} type="button" onClick={() => set(piece)} className="lookup">
            {piece}
          </button>
        ) : (
          piece
        ),
      )}
      {query &&
        (word ? (
          <WordDetails word={word} onClose={onClose} />
        ) : decks.length ? (
          <EditWord word={{ en: query }} onClose={onClose} />
        ) : (
          <Dialog title="Tạo bộ trước khi thêm từ" onClose={onClose}>
            <Link className="btn" to="/tu-vung">
              Mở thư viện
            </Link>
          </Dialog>
        ))}
    </>
  )
}
export function Related({ q }) {
  const { pathname } = useLocation()
  const { byId, lessons } = useCatalog()
  const [open, set] = useState(false)
  const word = byId[q.wordId],
    lesson = lessons.find((l) => l.id === q.lessonId)
  return (
    <div className="actions mt-3">
      {word && (
        <button type="button" className="text-link" onClick={() => set(true)}>
          Tra từ “{word.en}”
        </button>
      )}
      {lesson && (
        <>
          <Link className="text-link" to={'/ngu-phap/' + lesson.id}>
            {lesson.title}
          </Link>
          {pathname !== '/ngu-phap/' + lesson.id + '/luyen-tap' && (
            <Link className="text-link" to={'/ngu-phap/' + lesson.id + '/luyen-tap'}>
              Luyện cùng chủ điểm
            </Link>
          )}
        </>
      )}
      {word && open && <WordDetails word={word} onClose={() => set(false)} />}
    </div>
  )
}
