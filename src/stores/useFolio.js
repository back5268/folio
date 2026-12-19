import { playCue, silence } from '../services/feedback'
import { db, uid } from '../database/db'
import { seed } from '../repositories/catalog'
import { logAttempt, addAnswers, makeAnswer } from '../repositories/activity'
import { create } from 'zustand'

export const themes = [
  { id: 'pine', name: 'Xanh thông', color: '#367866' },
  { id: 'iris', name: 'Chàm', color: '#9191c5' },
  { id: 'clay', name: 'Đất nung', color: '#d98868' },
  { id: 'mist', name: 'Xanh sương', color: '#aacaca' },
]
const defaults = {
  theme: 'pine',
  newLimit: 30,
  start: 'A1',
  target: 'A1',
  sound: true,
  volume: 35,
  reviewLimit: 40,
  priority: '',
  oldRatio: 60,
  minutes: 30,
  scale: 100,
  axis: 'x',
  speed: 420,
  reduce: false,
  reverse: false,
  accent: 'us',
  voice: '',
  rate: 0.9,
  autoSpeak: false,
}
const key = 'folio.preferences.v1'
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    const preferences = { ...defaults }
    for (const field of Object.keys(defaults)) {
      if (typeof saved?.preferences?.[field] === typeof defaults[field])
        preferences[field] = saved.preferences[field]
    }
    if (!themes.some((t) => t.id === preferences.theme)) preferences.theme = defaults.theme
    if (![10, 20, 30, 45, 60].includes(preferences.minutes)) preferences.minutes = defaults.minutes
    if (![95, 100, 110].includes(preferences.scale)) preferences.scale = defaults.scale
    return { preferences, stars: Array.isArray(saved?.stars) ? saved.stars : [] }
  } catch {
    return { preferences: defaults, stars: [] }
  }
}

let timer
const old = load()
export const cue = (name) => playCue(name, useFolio.getState().preferences)
export const notify = (message) => {
  clearTimeout(timer)
  useFolio.setState({ toast: message })
  timer = setTimeout(() => useFolio.setState({ toast: '' }), 4000)
}
export const onFailure = (err) => notify('Không thể lưu. ' + err.message)
export const useFolio = create((set, get) => ({
  preferences: old.preferences,
  toast: '',
  notify,
  bookmarks: {},
  lastPath: null,
  sessionId: null,
  configure(change) {
    const preferences = { ...get().preferences, ...change }
    if (!preferences.sound || !preferences.volume) silence()
    set({ preferences })
    db.settings.put({ id: 'preferences', value: preferences }).catch(onFailure)
    const { theme, scale, reduce } = preferences
    try {
      localStorage.setItem('folio.ui.v2', JSON.stringify({ theme, scale, reduce }))
    } catch {
      notify('Trình duyệt chặn lưu cài đặt giao diện.')
    }
  },
  star(id) {
    return db
      .transaction('rw', db.words, db.bookmarks, async () => {
        const w = await db.words.get(id)
        if (!w) return
        await db.words.update(id, { favorite: !w.favorite, updatedAt: Date.now() })
        await db.bookmarks
          .filter((b) => b.id.startsWith('/tu-vung/yeu-thich/') && !b.id.endsWith('/the'))
          .delete()
      })
      .catch(onFailure)
  },
  async remember(path, value, { persistFirst = false } = {}) {
    function publish() {
      const next = { ...get().bookmarks }
      if (value) next[path] = value
      else delete next[path]
      set({ lastPath: value ? path : null, bookmarks: next })
    }
    if (!persistFirst) publish()
    try {
      if (value)
        await db.bookmarks.put({
          id: path,
          value,
          sessionId: get().sessionId,
          updatedAt: Date.now(),
        })
      else await db.bookmarks.delete(path)
      if (persistFirst) publish()
      return true
    } catch (e) {
      onFailure(e)
      return false
    }
  },
  finish(id, title, detail, extra = {}) {
    set({ lastPath: null })
    return logAttempt({
      id: uid(),
      target: id,
      title,
      detail,
      at: Date.now(),
      sessionId: get().sessionId,
      ...extra,
    }).then(() => true, onFailure)
  },
  recordAnswer(question, value, correct, id) {
    return addAnswers([makeAnswer(question, value, correct, get().sessionId, id)]).then(() => {
      cue(correct ? 'correct' : 'incorrect')
      return true
    }, onFailure)
  },
}))
export async function bootstrap() {
  await seed(old.stars)
  const setting = await db.settings.get('preferences')
  if (!setting) await db.settings.put({ id: 'preferences', value: old.preferences })
  const restore = async () => {
    const rows = await db.bookmarks.toArray()
    const bookmarks = Object.fromEntries(rows.map((b) => [b.id, b.value]))
    const lastPath = rows.toSorted((a, b) => b.updatedAt - a.updatedAt)[0]?.id ?? null
    useFolio.setState({ bookmarks, lastPath })
  }
  await restore()
  if (setting) useFolio.setState({ preferences: { ...defaults, ...setting.value } })
}
export async function clearStale() {
  const saved = await db.bookmarks.toArray()
  const { lastPath } = useFolio.getState()
  const bookmarks = Object.fromEntries(saved.map((r) => [r.id, r.value]))
  useFolio.setState({ bookmarks, lastPath: bookmarks[lastPath] ? lastPath : null })
}
