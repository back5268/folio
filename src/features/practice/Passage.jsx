import { Lookup } from '../../components/Lookup'
import './toeic.css'
export function Passage({ q, lookup }) {
  if (!q.passage) return null
  return (
    <section className="passage tip">
      {q.passage.split(/(\[[1-4]\])/).map((s, i) =>
        i % 2 ? (
          <b key={i} className={s === '[' + q.number + ']' ? 'current' : ''}>
            {s}
          </b>
        ) : lookup ? (
          <Lookup key={i}>{s}</Lookup>
        ) : (
          s
        ),
      )}
    </section>
  )
}
