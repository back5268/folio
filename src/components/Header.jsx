import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { House, Route, Layers, BookOpen, RotateCcw, Settings as Gear } from 'lucide-react'
import Settings, { ThemePicker } from '../features/settings/Settings'
import { IconButton } from './UI'

export const sections = [
  { to: '/', name: 'Hôm nay', icon: House },
  { to: '/lo-trinh', name: 'Lộ trình', icon: Route },
  { to: '/tu-vung', name: 'Từ vựng', icon: Layers },
  { to: '/ngu-phap', name: 'Ngữ pháp', icon: BookOpen },
  { to: '/on-tap', name: 'Ôn tập', icon: RotateCcw },
]
export function Header() {
  const [settings, showSettings] = useState(false)
  return (
    <header className="header">
      <div className="container-folio head-inner">
        <Link to="/" className="logo" aria-label="Folio · Trang chủ">
          <span className="logo-mark" aria-hidden="true" />
          folio
        </Link>
        <nav aria-label="Điều hướng chính">
          {sections.map(({ icon: Icon, to, name }) => (
            <NavLink to={to} key={to}>
              <Icon />
              {name}
            </NavLink>
          ))}
        </nav>
        <div className="head-tools">
          <ThemePicker />
          <span className="divider" />
          <IconButton label="Cài đặt" onClick={() => showSettings(true)}>
            <Gear size={22} />
          </IconButton>
        </div>
      </div>
      {settings && <Settings onClose={() => showSettings(false)} />}
    </header>
  )
}
