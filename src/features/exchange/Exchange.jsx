import { useLiveQuery } from 'dexie-react-hooks'
import { validateReviews } from '../../services/validation'
import { validateSet, importQuestions } from '../../repositories/toeic'
import { dayReport } from '../../services/stats'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Download, FileUp } from 'lucide-react'
import { BackLink, PageHeading, Dialog } from '../../components/UI'
import { Field } from '../../components/Fields'
import { useCatalog } from '../../hooks/useCatalog'
import { db, localDate } from '../../database/db'
import { clearStale, notify, onFailure } from '../../stores/useFolio'
import { parseTable, mappedRows, columns, formatTable } from '../../services/parser'
import { lessonImport, saveLessons } from '../../repositories/grammar'
import {
  backup,
  restore,
  inspectBackup,
  planWords,
  commitWords,
  jsonWords,
  importReviews,
} from '../../repositories/exchange'
const templates = import.meta.glob('../../../templates/*', {
  query: '?raw',
  import: 'default',
  eager: true,
})
function download(name, data) {
  const a = document.createElement('a')
  a.download = name
  a.href = URL.createObjectURL(
    new Blob([typeof data === 'string' ? data : JSON.stringify(data, null, 2)], {
      type: name.endsWith('json') ? 'application/json' : 'text/plain;charset=utf-8',
    }),
  )
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
async function saveBackup() {
  try {
    const data = await backup()
    inspectBackup(data)
    download('folio-' + localDate() + '.json', data)
  } catch (e) {
    onFailure(e)
  }
}
function Export({ initial }) {
  const { decks, words, deckById, lessons } = useCatalog()
  const [date, day] = useState(localDate())
  const [scope, select] = useState(initial ? 'deck' : 'all'),
    [deck, set] = useState(initial || decks[0]?.id || ''),
    [format, change] = useState('json')
  const vocab = ['deck', 'all', 'weak', 'wrong'].includes(scope)
  async function save() {
    try {
      let data
      if (vocab) {
        const cards = new Map((await db.cards.toArray()).map((c) => [c.id, c]))
        const errors = new Set(
          (await db.mistakes.filter((m) => !m.question.lessonId).toArray()).map(
            (m) => m.question.wordId,
          ),
        )
        const list = words.filter((w) =>
          scope === 'deck'
            ? w.deckId === deck
            : scope === 'weak'
              ? cards.get(w.id)?.state !== 2
              : scope === 'wrong'
                ? errors.has(w.id)
                : true,
        )
        if (!list.length) return notify('Chưa có từ phù hợp để xuất.')
        data =
          format === 'json'
            ? { words: list.map((w) => ({ ...w, deck: deckById[w.deckId].title })) }
            : formatTable(list, deckById, format === 'tsv' ? '\t' : ',')
      } else if (scope === 'day') data = dayReport((await backup()).tables, date)
      else if (scope === 'lessons') data = { lessons }
      else if (scope === 'questions') data = { questions: await db.questions.toArray() }
      else if (scope === 'history')
        data = {
          sessions: await db.sessions.toArray(),
          answers: await db.answers.toArray(),
          attempts: await db.attempts.toArray(),
          mistakes: await db.mistakes.toArray(),
        }
      else if (scope === 'reviews')
        data = { cards: await db.cards.toArray(), reviews: await db.reviews.toArray() }
      else
        data = {
          progress: await db.progress.toArray(),
          cards: await db.cards.toArray(),
          course: await db.attempts.filter((a) => !!a.courseId).toArray(),
        }
      download('folio-' + scope + '-' + localDate() + '.' + (vocab ? format : 'json'), data)
    } catch (e) {
      onFailure(e)
    }
  }
  return (
    <section className="paper panel stack">
      <h2>Xuất dữ liệu</h2>
      <div className="fields">
        <Field
          label="Nội dung"
          choices={Object.entries({
            day: 'Báo cáo ngày học',
            all: 'Toàn bộ từ',
            deck: 'Một bộ từ',
            weak: 'Từ chưa nhớ',
            wrong: 'Từ từng sai',
            lessons: 'Bài ngữ pháp',
            questions: 'Câu hỏi TOEIC',
            reviews: 'Lịch ôn và lượt ôn',
            progress: 'Tiến độ',
            history: 'Lịch sử học',
          })}
          value={scope}
          onChange={(e) => select(e.target.value)}
        />
        {scope === 'day' && (
          <Field type="date" label="Ngày học" value={date} onChange={(e) => day(e.target.value)} />
        )}
        {scope === 'deck' && (
          <Field
            label="Bộ từ cần xuất"
            choices={decks.map((d) => [d.id, d.title])}
            value={deck}
            onChange={(e) => set(e.target.value)}
          />
        )}
        {vocab && (
          <Field
            label="Định dạng xuất"
            choices={['json', 'csv', 'tsv']}
            value={format}
            onChange={(e) => change(e.target.value)}
          />
        )}
        <button className="btn secondary" onClick={save}>
          <Download />
          Xuất {vocab ? format.toUpperCase() : 'JSON'}
        </button>
      </div>
    </section>
  )
}
function parse(raw, header, delimiter, catalog) {
  try {
    if (!raw.trim()) return {}
    if (/^[\s\uFEFF]*[{[]/.test(raw)) {
      const data = JSON.parse(raw.trim())
      if (data.format === 'folio-backup')
        return {
          data,
          summary: Object.entries(inspectBackup(data))
            .map(([k, v]) => k + ' · ' + v.length)
            .join('   /   '),
          kind: 'backup',
        }
      if (data.cards && data.reviews) {
        validateReviews(data.cards, data.reviews)
        return {
          data,
          kind: 'reviews',
          summary:
            data.cards.length +
            ' thẻ và ' +
            data.reviews.length +
            ' lượt ôn. Bỏ qua thẻ đã có lịch.',
        }
      }
      if (data.questions && !data.theory) {
        const list = validateSet(data.questions, catalog)
        return {
          kind: 'questions',
          data: list,
          summary: list.length + ' câu TOEIC · ' + list[0].prompt,
        }
      }
      if (data.lessons || data.exercises || data.theory) {
        const lessons = lessonImport(data, catalog)
        return {
          kind: 'lessons',
          data: lessons,
          summary: lessons.map((l) => l.title + ' · ' + l.questions.length + ' câu').join(' / '),
        }
      }
      return { rows: jsonWords(data) }
    }
    return { table: parseTable(raw, header, delimiter) }
  } catch (e) {
    return { error: 'Không thể đọc dữ liệu. ' + e.message }
  }
}
function legacy() {
  try {
    const data = JSON.parse(localStorage.getItem('folio.offline.v2'))
    const decks = data?.topics.flatMap(([, , mod]) =>
      mod?.[1] === 'en'
        ? [
            {
              title: mod[0],
              words: mod[3].map(([en, meaning, ipa, part, example]) => ({
                en,
                meaning,
                ipa,
                part,
                example,
              })),
            },
          ]
        : [],
    )
    return decks?.length ? JSON.stringify({ decks }) : ''
  } catch {
    return ''
  }
}
export default function Exchange() {
  const catalog = useCatalog()
  const previousVersion = useLiveQuery(() => db.meta.get('before-update'))
  const [params] = useSearchParams(),
    initial = catalog.deckById[params.get('bo')]?.id
  const [raw, set] = useState(''),
    [header, headers] = useState(),
    [delimiter, sep] = useState(''),
    [custom, map] = useState(null)
  const [deck, choose] = useState(initial || ''),
    [title, rename] = useState(''),
    [update, toggle] = useState(false),
    [confirm, ask] = useState(false)
  const [message, report] = useState(''),
    [busy, lock] = useState(false),
    [onlyErrors, errors] = useState(false),
    [cap, more] = useState(50)
  const [previous] = useState(legacy)
  useEffect(() => {
    try {
      const count = sessionStorage.getItem('folio.restored')
      if (count !== null) {
        report('Đã khôi phục ' + count + ' bản ghi.')
        sessionStorage.removeItem('folio.restored')
      }
    } catch {
      /* Thông báo tạm thời không ảnh hưởng bản khôi phục. */
    }
  }, [])
  const { table, rows, error, kind, data, summary } = useMemo(
    () => parse(raw, header, delimiter, catalog),
    [raw, header, delimiter, catalog],
  )
  const mapping = custom || table?.mapping
  const target = deck === '+' ? title.trim() : catalog.deckById[deck]?.title
  const plan = useMemo(
    () => (rows || table ? planWords(rows || mappedRows(table, mapping), catalog, target) : null),
    [catalog, rows, table, mapping, target],
  )
  const list = plan?.planned || [],
    invalid = list.filter((x) => x.error),
    duplicates = list.filter((x) => x.old)
  const count = list.length - invalid.length - (update ? 0 : duplicates.length)
  const mappingError =
    mapping && new Set(mapping.filter(Boolean)).size !== mapping.filter(Boolean).length
  function input(text) {
    set(text)
    map(null)
    headers(undefined)
    sep('')
    report('')
    toggle(false)
    errors(false)
    more(50)
  }
  async function apply() {
    if (busy) return
    lock(true)
    try {
      if (kind === 'backup') {
        const number = await restore(data, update)
        try {
          sessionStorage.setItem('folio.restored', String(number))
        } catch {
          /* Chỉ dùng cho thông báo sau khi tải lại. */
        }
        location.reload()
        return
      }
      const number =
        kind === 'questions'
          ? await importQuestions(data, update)
          : kind === 'lessons'
            ? await saveLessons(data, update)
            : kind === 'reviews'
              ? await importReviews(data)
              : await commitWords(plan, update)
      await clearStale()
      input('')
      report(
        'Đã nhập ' +
          number +
          ' mục.' +
          (list.length ? ' Bỏ qua ' + (list.length - number) + ' dòng.' : ''),
      )
    } catch (e) {
      report('Không thể nhập. ' + e.message)
    } finally {
      lock(false)
      ask(false)
    }
  }
  return (
    <>
      <BackLink to="/tu-vung">Thư viện từ vựng</BackLink>
      <PageHeading
        title="Dữ liệu của bạn"
        subtitle="Dữ liệu nằm trong trình duyệt này. Hãy tải bản sao lưu trước khi xóa dữ liệu trang web hoặc đổi thiết bị."
      >
        <button className="btn" onClick={saveBackup}>
          <Download />
          Sao lưu toàn bộ
        </button>
      </PageHeading>
      {previousVersion && (
        <div className="actions tip">
          <span>Bản lưu cục bộ trước cập nhật giáo trình</span>
          <button
            className="text-link"
            onClick={() =>
              download(
                'folio-before-v' + previousVersion.backup.contentVersion + '.json',
                previousVersion.backup,
              )
            }
          >
            Tải bản trước cập nhật
          </button>
        </div>
      )}
      <section className="paper panel stack">
        <h2>Nhập hoặc khôi phục</h2>
        <Field
          type="file"
          label="Chọn tệp JSON, CSV hoặc TSV"
          accept=".csv,.tsv,.txt,.json"
          onChange={async (e) => {
            const file = e.target.files[0]
            e.target.value = ''
            if (file)
              try {
                input(await file.text())
              } catch {
                report('Không thể đọc tệp này.')
              }
          }}
        />
        <Field
          area={4}
          label="Hoặc dán dữ liệu"
          value={raw}
          onChange={(e) => input(e.target.value)}
          placeholder={'word\tmeaning\nagenda\tchương trình họp'}
        />
        {previous && (
          <button className="text-link" onClick={() => input(previous)}>
            Xem bộ tiếng Anh đã sửa trong Folio.html
          </button>
        )}
        {message && (
          <p className="tip" role="status">
            {message}
          </p>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {table && (
          <>
            <div className="actions">
              <strong>
                {table.anki ? 'Anki · ' : ''}
                {table.delimiter === '\t' ? 'TSV' : 'CSV'}
              </strong>
              <label>
                <input
                  type="checkbox"
                  checked={table.has}
                  onChange={(e) => {
                    headers(e.target.checked)
                    map(null)
                  }}
                />{' '}
                Dòng đầu là tiêu đề
              </label>
              <select
                className="compact-select"
                aria-label="Dấu phân cách"
                value={delimiter}
                onChange={(e) => {
                  sep(e.target.value)
                  map(null)
                }}
              >
                <option value="">Tự nhận diện</option>
                <option value={'\t'}>Tab</option>
                <option value=",">Dấu phẩy</option>
                <option value=";">Chấm phẩy</option>
              </select>
            </div>
            <details open>
              <summary>Ánh xạ cột</summary>
              <div className="fields mt-4">
                {table.headers.map((h, i) => (
                  <Field
                    key={i}
                    label={h || 'Cột ' + (i + 1)}
                    choices={[['', 'Bỏ qua'], ...Object.entries(columns)]}
                    value={mapping[i]}
                    onChange={(e) => {
                      const next = mapping.slice()
                      next[i] = e.target.value
                      map(next)
                    }}
                  />
                ))}
              </div>
            </details>
            {mappingError && <p className="error">Hai cột đang dùng chung một trường.</p>}
            {table.anki && (
              <p className="tip">
                Kiểm tra nghĩa và ví dụ trước khi nhập. Nội dung Back gốc được giữ trong ghi chú.
              </p>
            )}
          </>
        )}
        {plan && (
          <>
            <div className="fields">
              <Field
                label="Bộ từ đích"
                choices={[
                  ['', 'Theo bộ hoặc chủ đề trong tệp'],
                  ...catalog.decks.map((d) => [d.id, d.title]),
                  ['+', 'Tạo bộ mới'],
                ]}
                value={deck}
                onChange={(e) => choose(e.target.value)}
              />
              {deck === '+' && (
                <Field label="Tên bộ mới" value={title} onChange={(e) => rename(e.target.value)} />
              )}
            </div>
            <div className="actions">
              <h3>Xem trước · {count} dòng sẽ nhập</h3>
              <span>
                {duplicates.length} trùng · {invalid.length} lỗi
              </span>
              <label>
                <input type="checkbox" checked={onlyErrors} onChange={() => errors(!onlyErrors)} />{' '}
                Chỉ xem lỗi
              </label>
            </div>
            <div className="scroller">
              <table>
                <thead>
                  <tr>
                    {['Dòng', 'Từ', 'Nghĩa', 'Bộ từ', 'Kết quả'].map((s) => (
                      <th key={s}>{s}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(onlyErrors ? invalid : list).slice(0, cap).map((x) => (
                    <tr key={x.line}>
                      <td>{x.line}</td>
                      <td>
                        {x.en}
                        {x.item && (
                          <details>
                            <summary>Chi tiết</summary>
                            <p className="whitespace-pre-wrap">
                              {[
                                x.item.ipa.us,
                                x.item.part,
                                x.item.example,
                                x.item.translation,
                                x.item.collocation,
                                x.item.tags.join(', '),
                                x.item.notes,
                              ]
                                .filter(Boolean)
                                .join('\n')}
                            </p>
                          </details>
                        )}
                      </td>
                      <td>{x.meaning}</td>
                      <td>{x.deck}</td>
                      <td className={x.error ? 'error' : ''}>
                        {x.error || (x.old ? (update ? 'Cập nhật' : 'Bỏ qua') : 'Tạo mới')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {(onlyErrors ? invalid : list).length > cap && (
              <button className="text-link" onClick={() => more(cap + 100)}>
                Xem thêm
              </button>
            )}
            {!!duplicates.length && (
              <label>
                <input
                  type="checkbox"
                  checked={update}
                  onChange={(e) => toggle(e.target.checked)}
                />{' '}
                Cập nhật từ trùng trong cùng bộ, giữ lịch sử và dấu sao
              </label>
            )}
          </>
        )}
        {kind && (
          <>
            <h3>{kind === 'backup' ? 'Bản sao lưu Folio · v2' : 'Dữ liệu JSON'}</h3>
            <p>{summary}</p>
            {(kind === 'lessons' || kind === 'questions') && (
              <label>
                <input
                  type="checkbox"
                  checked={update}
                  onChange={(e) => toggle(e.target.checked)}
                />{' '}
                Cập nhật bài cá nhân trùng ID. Bài có sẵn được giữ nguyên.
              </label>
            )}
            {kind === 'backup' && (
              <>
                <Field
                  label="Cách khôi phục"
                  value={update ? 'replace' : 'merge'}
                  choices={[
                    ['merge', 'Hợp nhất · giữ bản hiện có nếu trùng ID'],
                    ['replace', 'Thay thế toàn bộ'],
                  ]}
                  onChange={(e) => toggle(e.target.value === 'replace')}
                />
                <p>Trang sẽ tải lại sau khi khôi phục.</p>
              </>
            )}
          </>
        )}
        {(plan || kind) && (
          <button
            className="btn justify-self-start"
            disabled={busy || (!kind && (!count || mappingError || (deck === '+' && !target)))}
            onClick={() => (kind === 'backup' && update ? ask(true) : apply())}
          >
            <FileUp />
            {kind === 'backup' ? 'Khôi phục' : 'Xác nhận nhập'}
          </button>
        )}
      </section>
      <Export initial={initial} />
      <section className="paper panel stack">
        <h2>Tệp mẫu</h2>
        <div className="actions">
          {Object.entries(templates).map(([path, content]) => {
            const name = path.split('/').pop()
            return (
              <button key={name} className="text-link" onClick={() => download(name, content)}>
                <Download size={16} />
                {name}
              </button>
            )
          })}
        </div>
      </section>
      {confirm && (
        <Dialog title="Thay thế toàn bộ dữ liệu?" onClose={() => ask(false)}>
          <div className="stack">
            <p>
              Toàn bộ từ, bài học, cài đặt và lịch sử hiện tại sẽ được thay bằng bản đã chọn. Hãy
              tải bản cũ để có thể quay lại.
            </p>
            <button className="btn" onClick={saveBackup}>
              Tải bản hiện tại
            </button>
            <button className="btn danger secondary" disabled={busy} onClick={apply}>
              Tôi xác nhận thay thế toàn bộ
            </button>
          </div>
        </Dialog>
      )}
    </>
  )
}
