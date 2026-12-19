import { Goals } from '../path/Goals'
import { useCatalog } from '../../hooks/useCatalog'
import { useEffect, useState } from 'react'
import { Check, ChevronDown, Clock3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Dialog } from '../../components/UI'
import { useFolio, themes, cue } from '../../stores/useFolio'
import { schedule } from '../../data/durations'
import { voices } from '../../services/speech'

export function ThemePicker({ full = false }) {
  const theme = useFolio((s) => s.preferences.theme),
    configure = useFolio((s) => s.configure)
  return (
    <div
      role="group"
      aria-label="Màu giao diện"
      className={'themes ' + (full ? 'theme-grid' : 'swatches')}
    >
      {themes.map((t) => (
        <button
          type="button"
          key={t.id}
          aria-pressed={theme === t.id}
          title={t.name}
          aria-label={t.name}
          onClick={() => configure({ theme: t.id })}
        >
          <span style={{ backgroundColor: t.color }}>
            {full && t.id === theme && <Check size={16} />}
          </span>
          {full && t.name}
        </button>
      ))}
    </div>
  )
}
export function Duration() {
  const minutes = useFolio((s) => s.preferences.minutes),
    configure = useFolio((s) => s.configure)
  return (
    <label className="duration">
      <Clock3 size={18} />
      <span>{minutes} phút</span>
      <ChevronDown size={17} />
      <select
        aria-label="Thời lượng buổi học"
        value={minutes}
        onChange={(e) => configure({ minutes: Number(e.target.value) })}
      >
        {Object.keys(schedule).map((time) => (
          <option key={time} value={time}>
            {time} phút
          </option>
        ))}
      </select>
    </label>
  )
}

export function Setting({ name, label, options }) {
  const value = useFolio((s) => s.preferences[name]),
    configure = useFolio((s) => s.configure)
  return (
    <label className="setting">
      {label}
      {options ? (
        <select
          value={value}
          onChange={(e) =>
            configure({
              [name]: typeof value === 'number' ? Number(e.target.value) : e.target.value,
            })
          }
        >
          {options.map(([key, title]) => (
            <option value={key} key={key}>
              {title}
            </option>
          ))}
        </select>
      ) : (
        <input
          className="switch"
          type="checkbox"
          role="switch"
          checked={value}
          onChange={(e) => configure({ [name]: e.target.checked })}
        />
      )}
    </label>
  )
}
export function CardSettings() {
  return (
    <>
      <Setting label="Hiện nghĩa tiếng Việt trước" name="reverse" />
      <Setting
        label="Hướng lật"
        name="axis"
        options={[
          ['x', 'Dọc'],
          ['y', 'Ngang'],
        ]}
      />
      <Setting
        label="Tốc độ lật"
        name="speed"
        options={[
          [500, 'Chậm'],
          [420, 'Vừa'],
          [300, 'Nhanh'],
        ]}
      />
      <Setting label="Tự đọc từ tiếng Anh" name="autoSpeak" />
    </>
  )
}
function FeedbackSettings() {
  const { sound, volume } = useFolio((s) => s.preferences)
  const configure = useFolio((s) => s.configure)
  return (
    <>
      <h3>Âm thanh học tập</h3>
      <Setting label="Âm thanh phản hồi" name="sound" />
      <label className="setting volume">
        Âm lượng
        <input
          type="range"
          aria-label="Âm lượng phản hồi"
          min="0"
          max="100"
          value={volume}
          disabled={!sound}
          onChange={(e) => configure({ volume: +e.target.value })}
        />
        <output>{volume}%</output>
      </label>
      <div className="actions">
        <button className="text-link" onClick={() => cue('correct')} disabled={!sound || !volume}>
          Nghe thử
        </button>
        <small>Giọng đọc có điều khiển riêng.</small>
      </div>
    </>
  )
}
function AudioSettings() {
  const [available, setAvailable] = useState(voices)
  useEffect(() => {
    const update = () => setAvailable(voices())
    window.speechSynthesis?.addEventListener('voiceschanged', update)
    return () => window.speechSynthesis?.removeEventListener('voiceschanged', update)
  }, [])
  return (
    <>
      <Setting
        name="accent"
        label="Phiên âm IPA"
        options={[
          ['us', 'Anh – Mỹ'],
          ['uk', 'Anh – Anh'],
        ]}
      />
      {available.length > 0 && (
        <Setting
          name="voice"
          label="Giọng đọc"
          options={[
            ['', 'Theo IPA'],
            ...available.map((v) => [v.voiceURI, v.name + ' · ' + v.lang]),
          ]}
        />
      )}
      <Setting
        name="rate"
        label="Tốc độ đọc"
        options={[
          [0.7, '0.7×'],
          [0.9, '0.9×'],
          [1, '1×'],
          [1.2, '1.2×'],
        ]}
      />
      <small>
        {available.length
          ? 'Giọng trên thiết bị · ' + [...new Set(available.map((v) => v.lang))].join(', ')
          : 'Chưa phát hiện giọng tiếng Anh. Bạn vẫn có thể xem phiên âm IPA trên thẻ.'}
      </small>
    </>
  )
}
export default function Settings({ onClose }) {
  const { decks } = useCatalog()
  return (
    <Dialog title="Cài đặt" onClose={onClose} className="settings">
      <h3>Giao diện</h3>
      <ThemePicker full />
      <Setting
        name="scale"
        label="Cỡ chữ"
        options={[
          [95, 'Nhỏ'],
          [100, 'Mặc định'],
          [110, 'Lớn'],
        ]}
      />
      <Setting name="reduce" label="Giảm chuyển động" />
      <h3>Buổi học</h3>
      <Goals settings />
      <Setting
        name="minutes"
        label="Thời lượng dự kiến"
        options={Object.keys(schedule).map((n) => [n, n + ' phút'])}
      />
      <Setting
        label="Từ mới mỗi ngày"
        name="newLimit"
        options={[0, 5, 10, 15, 20, 30, 50].map((n) => [n, n])}
      />
      <Setting
        label="Lượt ôn từ cũ mỗi ngày"
        name="reviewLimit"
        options={[0, 10, 20, 40, 60, 100, 200].map((n) => [n, n])}
      />
      <Setting
        label="Tỷ lệ ưu tiên từ cũ"
        name="oldRatio"
        options={[0, 25, 50, 60, 75, 100].map((n) => [n, n + '%'])}
      />
      <Setting
        label="Ưu tiên trong Unit"
        name="priority"
        options={[['', 'Tất cả'], ...decks.map((d) => [d.id, d.title])]}
      />
      <CardSettings />
      <FeedbackSettings />
      <h3>Phát âm</h3>
      <AudioSettings />
      <p className="tip mt-5">
        Dữ liệu chỉ lưu trên trình duyệt này. Xóa dữ liệu trang web có thể làm mất tiến độ.
      </p>
      <Link className="btn secondary mt-4" to="/du-lieu" onClick={onClose}>
        Nhập, xuất và sao lưu
      </Link>
    </Dialog>
  )
}
