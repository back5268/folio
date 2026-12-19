import { create } from 'zustand'
import { useFolio, onFailure, clearStale } from './useFolio'
import { startSession, patchSession, activeSession } from '../repositories/sessions'
export const useSession = create(() => ({ row: null }))
function sync(row) {
  useSession.setState({ row: row?.status === 'done' ? null : row })
  useFolio.setState({ sessionId: row?.status === 'active' ? row.id : null })
  return row
}
export async function resumeSession() {
  const old = await activeSession()
  if (old) sync(old.status === 'active' ? await patchSession(old.id, { status: 'paused' }) : old)
}
export async function begin(plan, minutes, index) {
  try {
    const row = await startSession(plan, minutes, index)
    await clearStale()
    return sync(row)
  } catch (e) {
    onFailure(e)
  }
}
export async function updateSession(changes) {
  const { row } = useSession.getState()
  if (!row) return
  try {
    const next = await patchSession(row.id, changes)
    if (next?.status === 'done') await clearStale()
    return sync(next)
  } catch (e) {
    onFailure(e)
  }
}

// Completing an activity in a session is distinct from passing a Unit.
export async function completeActivity(path) {
  const row = useSession.getState().row
  if (
    row?.status === 'active' &&
    row.plan[row.index].to === path &&
    !row.completed.includes(row.index)
  )
    await updateSession({ completed: [...row.completed, row.index] })
}
