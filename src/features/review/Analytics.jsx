import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../database/db'
import { useCatalog } from '../../hooks/useCatalog'
import { analytics } from '../../services/stats'
import { elapsed } from '../today/Session'
import { PageHeading, BackLink } from '../../components/UI'
function Totals({ items }) {
  return (
    <div className="fields">
      {Object.entries(items).map(([label, value]) => (
        <div className="tip" key={label}>
          <small>{label}</small>
          <h3>{value}</h3>
        </div>
      ))}
    </div>
  )
}
export default function Analytics() {
  const catalog = useCatalog()
  const data = useLiveQuery(async () =>
    Object.fromEntries(
      await Promise.all(
        ['cards', 'reviews', 'answers', 'progress', 'mistakes', 'sessions', 'attempts'].map(
          async (name) => [name, await db.table(name).toArray()],
        ),
      ),
    ),
  )
  if (!data) return null
  const s = analytics({ ...catalog, ...data })
  const groups = {
    'Từ thường quên': s.forgotten,
    'Từ dễ nhầm và chính tả': s.confusion,
    'Chủ đề ngữ pháp': s.topics,
    'Dạng câu hỏi': s.types,
  }
  return (
    <>
      <BackLink to="/on-tap">Ôn tập</BackLink>
      <PageHeading title="Tiến độ học tập" />
      <section className="panel paper stack">
        <h2>Hoạt động</h2>
        <Totals
          items={{
            'Hôm nay': elapsed(s.today.seconds),
            '7 ngày qua': s.week.count + ' ngày · ' + elapsed(s.week.seconds),
            '30 ngày qua': s.month.count + ' ngày · ' + elapsed(s.month.seconds),
            'Ngày đã học': s.days,
            'Chuỗi ngày': s.streak,
          }}
        />
        <h2>Từ vựng</h2>
        <Totals items={s.vocabulary} />
        <small>Tỷ lệ nhớ tính trên lượt ôn sau lần đầu có đánh giá Khó, Đã nhớ hoặc Dễ.</small>
        <h2>Ngữ pháp</h2>
        <Totals items={s.grammar} />
        <h2>Lịch ôn sắp tới</h2>
        {s.upcoming.length ? (
          <div className="actions">
            {s.upcoming.slice(0, 10).map(([date, rows]) => (
              <span key={date} className="tip">
                {date} · {rows.length} thẻ
              </span>
            ))}
          </div>
        ) : (
          <p>Chưa có lịch ôn mới.</p>
        )}
      </section>
      <section className="panel paper stack">
        <h2>Kiến thức cần luyện thêm</h2>
        {Object.entries(groups).map(([label, rows]) => (
          <div key={label}>
            <h3>{label}</h3>
            <p>
              {rows.length
                ? rows
                    .slice(0, 8)
                    .map((r) =>
                      typeof r === 'string'
                        ? r
                        : r.name + ' · sai ' + (r.count - r.correct) + '/' + r.count,
                    )
                    .join('  /  ')
                : 'Chưa đủ dữ liệu'}
            </p>
          </div>
        ))}
        <Link className="text-link" to="/on-tap/loi-sai">
          Mở sổ tay lỗi sai
        </Link>
      </section>
    </>
  )
}
