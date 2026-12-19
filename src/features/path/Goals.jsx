import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { levels, cefr } from '../../data/path'
import { useFolio } from '../../stores/useFolio'
import { useSession } from '../../stores/session'
import { Field } from '../../components/Fields'

export function Goals({ settings = false, onChange, quick }) {
  const { start, target } = useFolio((s) => s.preferences)
  const session = useSession((s) => s.row)
  const configure = useFolio((s) => s.configure)
  const options = levels.map((l) => [l.id, l.id + ' · ' + l.name])
  function change(key, value) {
    const choice = { [key]: value }
    if (key === 'target' && value !== 'TOEIC' && cefr.indexOf(value) < cefr.indexOf(start))
      choice.start = value
    if (key === 'start' && target !== 'TOEIC' && cefr.indexOf(value) > cefr.indexOf(target))
      choice.target = value
    configure(choice)
    onChange?.()
  }
  return (
    <div className="learning-goals">
      <div className="fields">
        <Field
          choices={options.slice(0, cefr.length)}
          disabled={target === 'TOEIC'}
          value={start}
          label="Bắt đầu từ"
          onChange={(e) => change('start', e.target.value)}
        />
        <Field
          choices={options}
          value={target}
          label="Mục tiêu học"
          onChange={(e) => change('target', e.target.value)}
        />
        {quick && (
          <Link className="text-link quick-mobile" to={quick}>
            Kiểm tra nhanh <ArrowRight size={15} />
          </Link>
        )}
        {!settings && (
          <Link className="text-link" to="/lo-trinh">
            Xem lộ trình <ArrowRight size={16} />
          </Link>
        )}
      </div>
      {target !== 'TOEIC' && start !== target && (
        <small>
          Học lần lượt từ {start} đến {target}. Chọn lại điểm bắt đầu nếu bạn đã học qua một cấp.
        </small>
      )}
      {target === 'TOEIC' && <small>Lộ trình riêng cho Reading Part 5–6.</small>}
      {session && <small>Thay đổi áp dụng từ buổi kế tiếp.</small>}
    </div>
  )
}
