import { NextStep } from '../today/NextStep'
import { completeActivity } from '../../stores/session'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  Check,
  FlipVertical2,
  Info,
  Shuffle,
  SlidersHorizontal,
  Star,
} from 'lucide-react'
import { hasInteracted } from '../../services/feedback'
import { startOfDay } from '../../services/plan'
import { useFolio, cue } from '../../stores/useFolio'
import { useShortcuts } from '../../hooks/useShortcuts'
import { speak, stopSpeech } from '../../services/speech'
import { shuffle } from '../../services/practice'
import { AudioButton, Dialog, IconButton, Progress, StarButton } from '../../components/UI'
import { CardSettings } from '../settings/Settings'
import { WordDetails } from './WordList'

import { grades } from '../../services/scheduler'
import { uid, db } from '../../database/db'
import { rate } from '../../repositories/reviews'
import { Ratings } from '../review/Ratings'
const blank = { at: null, order: null, starOnly: false, ratings: {} }

function FlashFace({ word, back, flipped, reverse, accent, flip, details }) {
  const showEnglish = reverse === back
  return (
    <div
      className={'paper card-face flash-face ' + (back ? 'back' : '')}
      inert={flipped !== back}
      aria-hidden={flipped !== back}
    >
      <div className="flash-top">
        <span className="eyebrow">{showEnglish ? 'Tiếng Anh' : 'Tiếng Việt'}</span>
        {word.part && (
          <span className="kind">
            <i className="dot" />
            {word.part}
          </span>
        )}
        <div className="ml-auto flex">
          <AudioButton text={word.en} />
          <StarButton word={word} />
        </div>
      </div>
      <div className={'flash-body ' + (back ? 'answer-face' : '')}>
        <h1
          lang={showEnglish ? 'en' : 'vi'}
          className={showEnglish ? (word.en.length > 9 ? 'word long' : 'word') : 'meaning'}
        >
          {showEnglish ? word.en : word.meaning}
        </h1>
        {showEnglish && <p className="ipa">{word.ipa[accent]}</p>}
        {back && (
          <>
            {word.example && (
              <div className="example-line">
                <span lang="en">{word.example}</span>
                <AudioButton text={word.example} sentence />
              </div>
            )}
            <p>{word.translation}</p>
            {word.collocation && (
              <span className="collocation" lang="en">
                {word.collocation.split(/[;·\n]/)[0]}
              </span>
            )}
          </>
        )}
      </div>
      <div className={'flash-bottom ' + (back ? 'has-info' : '')}>
        <button className="flip-hit" onClick={flip}>
          <FlipVertical2 size={17} />
          {back ? 'Lật lại' : 'Lật thẻ'}
          <kbd>Space</kbd>
        </button>
        {back && (
          <button className="details-btn" onClick={details}>
            <Info size={16} />
            Chi tiết
          </button>
        )}
      </div>
    </div>
  )
}

function FlashResult({ result, onRepeat, next }) {
  const { ratings, words } = result
  const rated = words.filter((w) => ratings[w.id])
  const retry = rated.filter((w) => ratings[w.id] < 3)
  return (
    <section className="paper session-result">
      <span className="eyebrow">Kết quả buổi học</span>
      <h2>
        Đã tự đánh giá {rated.length}/{words.length} từ
      </h2>
      {rated.length ? (
        <div className="rating-totals">
          {grades.map((label, i) => (
            <div key={label}>
              <b>{rated.filter((w) => ratings[w.id] === i + 1).length}</b>
              {label}
            </div>
          ))}
        </div>
      ) : (
        <p>Thẻ chỉ được tính khi bạn chọn mức độ ghi nhớ sau khi lật.</p>
      )}
      {!!retry.length && <p>Nên ôn lại · {retry.map((w) => w.en).join(', ')}</p>}
      <div className="flex flex-wrap gap-3 justify-center">
        <button className="btn secondary" onClick={onRepeat}>
          Học lại
        </button>
        <NextStep
          fallback={
            <Link to={next || '/'} className="btn">
              {next ? 'Viết từ theo nghĩa' : 'Về Hôm nay'}
              <ArrowRight />
            </Link>
          }
        />
      </div>
    </section>
  )
}

export default function Flashcards({ deck }) {
  const { pathname } = useLocation()
  const { axis, reverse, accent, autoSpeak } = useFolio((s) => s.preferences)
  const { remember, finish, configure, notify } = useFolio.getState()

  const saved = useFolio((s) => s.bookmarks[pathname])
  const [initial] = useState(() => ({
    ...blank,
    run: uid(),
    ids: deck.review ? deck.words.map((w) => w.id) : undefined,
  }))
  const state = saved ?? initial
  const [busy, setBusy] = useState(false)
  const saving = useRef(false)
  const [revealed, reveal] = useState(null)
  const [modal, setModal] = useState('')
  const [direction, setDirection] = useState(1)
  const [result, setResult] = useState(null)
  const start = useRef(null),
    skipUntil = useRef(0)
  const starred = deck.words.filter((w) => w.favorite)
  const starOnly = state.starOnly && starred.length > 0
  const allowed = starOnly ? starred : deck.words
  const positions = new Map(state.order?.map((id, i) => [id, i]))
  const ordered = state.order
    ? allowed
        .slice()
        .sort((a, b) => (positions.get(a.id) ?? Infinity) - (positions.get(b.id) ?? Infinity))
    : allowed
  const index = Math.max(
    0,
    ordered.findIndex((w) => w.id === state.at),
  )
  const word = ordered[index],
    last = index === ordered.length - 1
  const side = word.id + reverse
  const flipped = revealed === side

  const entry = useRef(state)
  useEffect(() => {
    if (useFolio.getState().lastPath !== pathname) remember(pathname, entry.current)
  }, [pathname, remember])

  useEffect(() => {
    if (autoSpeak && hasInteracted() && !result && reverse === flipped) speak(word.en)
    return stopSpeech
  }, [word.en, autoSpeak, reverse, flipped, result])

  function update(change) {
    reveal(null)
    remember(pathname, { ...state, ...change })
  }
  async function move(step, grade) {
    if (saving.current || (step < 0 && index === 0)) return
    saving.current = true
    setBusy(true)
    try {
      if (grade && !state.ratings[word.id] && !state.extra) {
        const committed = await rate({
          id: word.id,
          run: state.run,
          rating: grade,
          sessionId: useFolio.getState().sessionId,
        })
        const limit = useFolio.getState().preferences.newLimit
        let goal = false
        if (committed && limit) {
          const today = await db.reviews
            .where('at')
            .aboveOrEqual(startOfDay(Date.now()))
            .filter((r) => r.first && !r.grammar)
            .toArray()
          goal = today.length === limit && today.some((r) => r.id === state.run + ':' + word.id)
        }
        cue(goal ? 'goal' : 'card')
        if (goal) notify('Đạt mục tiêu hôm nay · ' + limit + ' từ mới!')
      }
      const ratings =
        grade && !state.ratings[word.id] ? { ...state.ratings, [word.id]: grade } : state.ratings
      if (last && step === 1) {
        const rated = ordered.filter((w) => ratings[w.id]).length
        const done = await finish(
          rated === deck.words.length ? deck.id : null,
          deck.title,
          'Tự đánh giá · ' + rated + '/' + ordered.length + ' từ',
          { id: state.run },
        )
        if (done && (await remember(pathname, null, { persistFirst: true }))) {
          if (rated === deck.words.length) await completeActivity(pathname)
          setResult({ words: ordered, ratings })
        }
        return
      }
      const next = { ...state, at: ordered[index + step].id, ratings }
      if (await remember(pathname, next, { persistFirst: true })) {
        setDirection(step)
        reveal(null)
      }
    } catch (e) {
      notify('Chưa ghi được lịch ôn. ' + e.message)
    } finally {
      saving.current = false
      setBusy(false)
    }
  }
  function mix() {
    if (state.order) {
      update({ order: null, at: allowed[0].id })
      notify('Đã về thứ tự ban đầu.')
    } else {
      const order = shuffle(deck.words.map((w) => w.id))
      const first = order.find((id) => allowed.some((w) => w.id === id) && id !== word.id)
      order.splice(order.indexOf(first), 1)
      order.unshift(first)
      update({ order, at: first })
      notify('Đã trộn thứ tự thẻ.')
    }
  }
  function flip() {
    if (Date.now() > skipUntil.current) reveal(flipped ? null : side)
  }
  useShortcuts((key) => {
    if (result || modal) return
    if (key === ' ') flip()
    else if (key === 'ArrowRight') move(1)
    else if (key === 'ArrowLeft') move(-1)
    else if (flipped && /^[1-4]$/.test(key)) move(1, Number(key))
    else return
    return true
  })
  function pointerUp(event) {
    const pos = start.current
    start.current = null
    if (!pos || pos.id !== event.pointerId) return
    const dx = event.clientX - pos.x,
      dy = event.clientY - pos.y
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      skipUntil.current = Date.now() + 300
      move(dx < 0 ? 1 : -1)
    }
  }
  if (result)
    return (
      <FlashResult
        result={result}
        next={deck.next}
        onRepeat={() => {
          setResult(null)
          update({ ...blank, run: uid(), extra: true })
        }}
      />
    )
  return (
    <section className="flash-area">
      <div
        className="paper-stack flash-stack"
        onPointerDown={(e) => {
          if (e.target.closest('.flip-hit'))
            start.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
        }}
        onPointerCancel={() => (start.current = null)}
        onPointerUp={pointerUp}
      >
        <div
          className="perspective"
          data-axis={axis}
          key={side}
          style={{ '--shift': direction * 8 + '%' }}
        >
          <div className={'flipper ' + (flipped ? 'flipped' : '')}>
            {[false, true].map((back) => (
              <FlashFace
                key={String(back)}
                {...{ word, back, flipped, reverse, accent, flip }}
                details={() => setModal('detail')}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="flash-controls">
        <button
          className="flash-tool"
          onClick={mix}
          aria-label="Trộn thẻ"
          disabled={ordered.length < 2}
          aria-pressed={!!state.order}
        >
          <Shuffle size={18} />
          <span>Trộn thẻ</span>
        </button>
        <div className="pager">
          <IconButton label="Thẻ trước" disabled={index === 0} onClick={() => move(-1)}>
            <ArrowLeft />
          </IconButton>
          <span aria-live="polite">
            <b>{index + 1}</b> / {ordered.length}
            <span className="sr-only"> · {reverse !== flipped ? word.meaning : word.en}</span>
          </span>
          <IconButton
            label={last ? 'Xem kết quả' : 'Thẻ tiếp theo'}
            className="next"
            onClick={() => move(1)}
          >
            {last ? <Check /> : <ArrowRight />}
          </IconButton>
        </div>
        <div className="flex items-center justify-end">
          <button
            className="flash-tool swap"
            aria-label="Đảo chiều Anh – Việt"
            title="Đảo chiều Anh – Việt"
            aria-pressed={reverse}
            onClick={() => {
              reveal(null)
              configure({ reverse: !reverse })
              notify(!reverse ? 'Tiếng Việt trước' : 'Tiếng Anh trước')
            }}
          >
            <ArrowDownUp size={19} />
          </button>
          <button
            className="flash-tool"
            aria-label="Tùy chọn thẻ"
            onClick={() => setModal('options')}
          >
            <SlidersHorizontal size={18} />
            <span>Tùy chọn</span>
          </button>
        </div>
      </div>
      <Progress value={index + 1} total={ordered.length} label="Thứ tự thẻ" />
      <div className="assessment">
        {flipped ? (
          <Ratings
            id={word.id}
            selected={state.ratings[word.id]}
            extra={state.extra}
            busy={busy}
            onRate={(i) => move(1, i)}
          />
        ) : (
          <p>
            {state.ratings[word.id]
              ? 'Bạn đã chọn “' + grades[state.ratings[word.id] - 1] + '”'
              : 'Lật thẻ để tự đánh giá mức độ ghi nhớ.'}
          </p>
        )}
      </div>
      {modal === 'detail' && <WordDetails word={word} onClose={() => setModal('')} />}
      {modal === 'options' && (
        <Dialog title="Tùy chọn thẻ" onClose={() => setModal('')}>
          {deck.id !== 'yeu-thich' && (
            <label className="setting">
              <span className="inline-flex items-center gap-2">
                <Star size={17} />
                Chỉ học từ có sao ({starred.length})
              </span>
              <input
                className="switch"
                type="checkbox"
                role="switch"
                checked={starOnly}
                disabled={!starred.length}
                onChange={() => update({ starOnly: !starOnly, at: null })}
              />
            </label>
          )}
          <label className="setting">
            Luyện thêm, giữ lịch ôn
            <input
              type="checkbox"
              role="switch"
              className="switch"
              checked={!!state.extra}
              onChange={() => update({ extra: !state.extra })}
            />
          </label>
          <CardSettings />
          <p className="tip mt-4">
            Dùng phím cách để lật, ← → để đổi thẻ và 1–4 để tự đánh giá. Trên điện thoại, vuốt ngang
            để đổi thẻ.
          </p>
        </Dialog>
      )}
    </section>
  )
}
