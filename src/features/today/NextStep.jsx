import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { updateSession, useSession } from '../../stores/session'

export function useNextStep() {
  const row = useSession((s) => s.row)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  if (!row || row.status !== 'active' || row.plan[row.index]?.to !== pathname) return null
  const index = row.index + 1
  const next = row.plan[index]
  async function advance() {
    window.dispatchEvent(new Event('folio-flush'))
    const result = await updateSession(
      next ? { index, path: next.to } : { status: 'done', endedAt: Date.now() },
    )
    if (result) navigate(next ? next.to : '/on-tap/tong-ket?id=' + row.id)
  }
  return {
    advance,
    title: next?.title || 'Xem tổng kết',
    completed: row.completed.includes(row.index),
  }
}
export function NextStep({ fallback }) {
  const step = useNextStep()
  return step ? (
    <button type="button" className="btn" onClick={step.advance}>
      {step.title}
      <ArrowRight />
    </button>
  ) : (
    fallback
  )
}
