import { useState } from 'react'
import { useNavigate, Link, Navigate } from 'react-router-dom'
import { Plus, PenLine, ArchiveRestore, FileUp } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../database/db'
import {
  artwork,
  split,
  saveDeck,
  saveWord,
  trashDeck,
  recover,
  bulkWords,
} from '../../repositories/catalog'
import { useCatalog } from '../../hooks/useCatalog'
import { clearStale, notify, onFailure } from '../../stores/useFolio'
import { Dialog } from '../../components/UI'
import { Field, Confirm, levels } from '../../components/Fields'
const textFields = {
  part: 'Loại từ',
  topic: 'Chủ đề',
  definition: 'Định nghĩa tiếng Anh',
  example: 'Câu ví dụ',
  translation: 'Bản dịch',
  collocation: 'Cụm từ thường dùng',
  notes: 'Ghi chú cá nhân',
}
const lists = {
  meanings: 'Nghĩa khác',
  family: 'Họ từ',
  synonyms: 'Từ đồng nghĩa',
  antonyms: 'Từ trái nghĩa',
  tags: 'Nhãn',
}
export function EditWord({ word = {}, deckId, onClose }) {
  const { decks } = useCatalog()
  const [confirm, setConfirm] = useState(false)
  async function submit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    const { us, uk, examples, ...input } = data
    for (const k in lists) input[k] = split(input[k])
    input.ipa = { us, uk }
    input.examples = split(examples, /\n/).map((line) => {
      const [en, ...vi] = line.split('|')
      return [en.trim(), vi.join('|').trim()]
    })
    if (input.examples.some(([en]) => !en)) return notify('Cần câu tiếng Anh cho mỗi ví dụ.')
    try {
      await saveWord({ ...input, id: word.id })
      await clearStale()
      notify('Đã lưu từ.')
      onClose()
    } catch (error) {
      onFailure(error)
    }
  }
  return (
    <Dialog title={word.id ? 'Sửa từ' : 'Thêm từ'} onClose={onClose} className="editor">
      <form className="stack" onSubmit={submit}>
        <div className="fields">
          <Field label="Từ hoặc cụm từ" name="en" defaultValue={word.en} required />
          <Field label="Nghĩa tiếng Việt" name="meaning" defaultValue={word.meaning} required />
        </div>
        <Field
          label="Bộ từ"
          name="deckId"
          defaultValue={word.deckId || deckId}
          choices={decks.map((d) => [d.id, d.title])}
          required
        />
        <details open={!!word.id}>
          <summary>Thông tin chi tiết</summary>
          <div className="fields mt-4">
            <Field label="IPA Mỹ" name="us" defaultValue={word.ipa?.us} />
            <Field label="IPA Anh" name="uk" defaultValue={word.ipa?.uk} />
            <Field
              label="Trình độ"
              name="level"
              choices={levels}
              defaultValue={word.level || decks.find((d) => d.id === deckId)?.level}
            />
            {Object.entries(textFields).map(([name, label]) => (
              <Field
                key={name}
                {...{ name, label }}
                defaultValue={word[name]}
                area={['notes', 'example', 'translation'].includes(name) ? 3 : 0}
              />
            ))}
          </div>
          <div className="stack mt-4">
            <Field
              label="Ví dụ khác · Mỗi dòng gồm câu tiếng Anh | bản dịch"
              area={2}
              name="examples"
              defaultValue={word.examples?.map((e) => e.join(' | ')).join('\n')}
            />
            <small>Phân cách nhiều giá trị bằng dấu chấm phẩy.</small>
            <div className="fields">
              {Object.entries(lists).map(([name, label]) => (
                <Field key={name} {...{ name, label }} defaultValue={word[name]?.join('; ')} />
              ))}
            </div>
          </div>
        </details>
        <div className="actions">
          {word.id && (
            <button type="button" className="text-link danger" onClick={() => setConfirm(!confirm)}>
              Xóa từ
            </button>
          )}
          <button className="btn ml-auto" type="submit">
            Lưu từ
          </button>
        </div>
        {confirm && (
          <Confirm
            onConfirm={async () => {
              try {
                await bulkWords([word.id], 'delete')
                await clearStale()
                onClose()
              } catch (e) {
                onFailure(e)
              }
            }}
          >
            Chuyển “{word.en}” vào thùng rác? Bạn có thể khôi phục từ thư viện.
          </Confirm>
        )}
      </form>
    </Dialog>
  )
}
function EditDeck({ deck = {}, onClose }) {
  const navigate = useNavigate()
  const { deckById } = useCatalog()
  const [created, waitForDeck] = useState('')
  const [cover, set] = useState(deck.cover || 'hills'),
    [confirm, ask] = useState(false)
  async function submit(e) {
    e.preventDefault()
    try {
      const id = await saveDeck({
        ...Object.fromEntries(new FormData(e.currentTarget)),
        cover,
        id: deck.id,
      })
      if (deck.id) onClose()
      else waitForDeck(id)
    } catch (err) {
      onFailure(err)
    }
  }
  if (created && deckById[created]) return <Navigate to={'/tu-vung/' + created} />
  return (
    <Dialog title={deck.id ? 'Sửa bộ từ' : 'Tạo bộ từ'} onClose={onClose} className="editor">
      <form className="stack" onSubmit={submit}>
        <Field label="Tên bộ từ" name="title" defaultValue={deck.title} required />
        <Field label="Mô tả" name="subtitle" defaultValue={deck.subtitle} />
        <Field label="Trình độ" name="level" choices={levels} defaultValue={deck.level} />
        <h3>Ảnh bìa</h3>
        <div className="covers">
          {Object.entries(artwork).map(([key, url], i) => (
            <button
              type="button"
              key={key}
              aria-label={'Bìa ' + (i + 1)}
              aria-pressed={key === cover}
              onClick={() => set(key)}
            >
              <img src={url} alt="" />
            </button>
          ))}
        </div>
        <div className="actions">
          {deck.id && (
            <button className="text-link danger" type="button" onClick={() => ask(!confirm)}>
              Xóa bộ từ
            </button>
          )}
          <button className="btn ml-auto" disabled={!!created}>
            Lưu bộ từ
          </button>
        </div>
        {confirm && (
          <Confirm
            onConfirm={async () => {
              try {
                await trashDeck(deck.id)
                await clearStale()
                navigate('/tu-vung')
              } catch (e) {
                onFailure(e)
              }
            }}
          >
            Chuyển bộ từ và {deck.words.length} từ vào thùng rác? Lịch sử học được giữ lại.
          </Confirm>
        )}
      </form>
    </Dialog>
  )
}
function Trash({ onClose }) {
  const deleted = useLiveQuery(
    async () => [
      ...(await db.decks.filter((d) => !!d.deletedAt).toArray()),
      ...(await db.words.filter((w) => !!w.deletedAt && !w.deletedWith).toArray()),
    ],
    [],
    [],
  )
  return (
    <Dialog title="Thùng rác" onClose={onClose}>
      {deleted.length ? (
        deleted.map((row) => (
          <div key={row.id} className="actions line-item">
            {row.title || row.en + ' · ' + row.meaning}
            <button
              className="text-link ml-auto"
              onClick={() => recover(row.id, !!row.title).catch(onFailure)}
            >
              Khôi phục
            </button>
          </div>
        ))
      ) : (
        <p>Thùng rác trống.</p>
      )}
    </Dialog>
  )
}
export function CatalogActions({ deck }) {
  const [modal, show] = useState('')
  const onClose = () => show('')
  return (
    <div className="actions mb-4">
      {deck && (
        <button className="btn" onClick={() => show('word')}>
          <Plus />
          Thêm từ
        </button>
      )}
      <button className={deck ? 'text-link' : 'btn'} onClick={() => show('deck')}>
        {deck ? <PenLine size={16} /> : <Plus />}
        {deck ? 'Sửa bộ từ' : 'Tạo bộ từ'}
      </button>
      <Link className="text-link" to={'/du-lieu' + (deck ? '?bo=' + deck.id : '')}>
        <FileUp size={17} />
        Nhập và xuất
      </Link>
      {!deck && (
        <button className="text-link ml-auto" onClick={() => show('trash')}>
          <ArchiveRestore size={17} />
          Thùng rác
        </button>
      )}
      {modal === 'word' && <EditWord deckId={deck.id} onClose={onClose} />}
      {modal === 'deck' && <EditDeck deck={deck} onClose={onClose} />}
      {modal === 'trash' && <Trash onClose={onClose} />}
    </div>
  )
}
