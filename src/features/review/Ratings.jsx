import { useNow } from '../../hooks/useDaily'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../database/db'
import { grades, preview } from '../../services/scheduler'
export function Ratings({ id, onRate, selected, extra, busy }) {
  const now = useNow()
  const result = useLiveQuery(async () => {
    const row = await db.cards.get(id)
    if (extra || selected || row?.due > now) return { id, early: true }
    return { id, options: await preview(row, id) }
  }, [id, extra, selected, now])
  const pending = result?.id !== id
  return (
    <div>
      <div className="grades">
        {grades.map((name, i) => (
          <button
            type="button"
            key={name}
            aria-pressed={selected === i + 1}
            disabled={busy || pending}
            onClick={() => onRate(i + 1)}
          >
            <kbd>{i + 1}</kbd>
            <span>
              {name}
              <small>{pending ? '…' : result.early ? 'Luyện thêm' : result.options[i].label}</small>
            </span>
          </button>
        ))}
      </div>
      {!pending && result.early && (
        <small className="block mt-2 text-center">Luyện thêm giữ nguyên lịch ôn.</small>
      )}
    </div>
  )
}
