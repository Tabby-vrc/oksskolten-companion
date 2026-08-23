import { NavLink } from 'react-router-dom'

const TABS = [
  {
    to: '/',
    label: 'Inbox',
    icon: (color: string) => (
      <svg className="tab-icon" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8">
        <path d="M3 20 L9 8 L13 15 L16 10 L21 20 Z" />
      </svg>
    ),
  },
  {
    to: '/saved',
    label: '保存済',
    icon: (color: string) => (
      <svg className="tab-icon" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8">
        <rect x="4" y="4" width="16" height="16" rx="2" />
      </svg>
    ),
  },
  {
    to: '/settings',
    label: '設定',
    icon: (color: string) => (
      <svg className="tab-icon" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8">
        <path d="M12 2 L2 8v8l10 6 10-6V8z" />
      </svg>
    ),
  },
]

export function TabBar() {
  return (
    <nav className="tabbar">
      {TABS.map((tab) => (
        <NavLink key={tab.to} to={tab.to} end className={({ isActive }) => `tab${isActive ? ' active' : ''}`}>
          {({ isActive }) => (
            <>
              {tab.icon(isActive ? 'var(--glacier)' : 'var(--muted)')}
              <span className="tab-label mono">{tab.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
