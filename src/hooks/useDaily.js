import { useState, useEffect } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../database/db'
import { useFolio } from '../stores/useFolio'
import { useCatalog } from './useCatalog'
import { courseProgress } from '../services/path'
import { spelling } from '../services/practice'
import { dailyPlan } from '../services/plan'
export function useNow() {
  const [now, set] = useState(Date.now)
  useEffect(() => {
    const tick = () => set(Date.now())
    const timer = setInterval(tick, 15000)
    window.addEventListener('focus', tick)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', tick)
    }
  }, [])
  return now
}
export function useDaily() {
  const catalog = useCatalog(),
    preferences = useFolio((s) => s.preferences)
  const now = useNow()
  const { start, target } = preferences
  const data = useLiveQuery(async () => {
    const progress = await db.progress.toArray()
    const attempts = await db.attempts.toArray()
    const course = courseProgress(attempts, { start, target }, progress)
    const ids = course.current?.unit.wordIds ?? []
    return {
      cards: await db.cards.toArray(),
      reviews: await db.reviews
        .where('at')
        .above(Date.now() - 172800000)
        .toArray(),
      mistakes: await db.mistakes.toArray(),
      progress,
      attempts,
      course,
      spelled: new Set(
        (
          await db.answers
            .where('wordId')
            .anyOf(ids)
            .filter(
              (a) =>
                a.correct &&
                a.question.type === 'write' &&
                !a.lessonId &&
                spelling(a.value) === spelling(a.question.answer),
            )
            .toArray()
        ).map((a) => a.wordId),
      ),
    }
  }, [start, target])
  if (!data) return null
  return { ...data, ...dailyPlan({ ...catalog, ...data }, preferences, now) }
}
