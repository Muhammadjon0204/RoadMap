import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/auth'
import {
  Map, Users, BarChart2, Settings, LogOut, ChevronLeft, ChevronRight
} from 'lucide-react'
import clsx from 'clsx'

const NAV = [
  { to: '/nodes', icon: Map, label: 'Роадмап' },
  { to: '/students', icon: Users, label: 'Студенты' },
  { to: '/analytics', icon: BarChart2, label: 'Аналитика' },
  { to: '/settings', icon: Settings, label: 'Настройки' },
]

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="flex h-screen bg-[#F0F0F8] overflow-hidden">
      {/* Sidebar */}
      <aside className={clsx(
        'bg-[#1E1B4B] flex flex-col transition-all duration-300 flex-shrink-0',
        collapsed ? 'w-16' : 'w-56'
      )}>
        {/* Logo */}
        <div className="p-3 border-b border-white/8">
          <div className={clsx('flex items-center gap-3', collapsed && 'justify-center')}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
              C#
            </div>
            {!collapsed && (
              <div>
                <div className="text-white font-semibold text-sm">RoadMap</div>
                <div className="text-indigo-400 text-xs">Admin</div>
              </div>
            )}
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2 space-y-1">
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => clsx(
                'flex items-center gap-3 px-2.5 py-2 rounded-lg transition-all text-sm font-medium',
                collapsed && 'justify-center',
                isActive
                  ? 'bg-indigo-600/30 text-white'
                  : 'text-indigo-300 hover:bg-white/5 hover:text-white'
              )}
            >
              <Icon size={17} className="flex-shrink-0" />
              {!collapsed && label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-2 border-t border-white/8 space-y-1">
          <button
            onClick={handleLogout}
            className={clsx(
              'w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-indigo-300 hover:bg-red-500/10 hover:text-red-400 transition text-sm',
              collapsed && 'justify-center'
            )}
          >
            <LogOut size={17} />
            {!collapsed && 'Выйти'}
          </button>

          {!collapsed && user && (
            <div className="flex items-center gap-2 px-2.5 py-2">
              <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                {user.firstName?.[0]}{user.lastName?.[0]}
              </div>
              <div className="min-w-0">
                <div className="text-white text-xs font-medium truncate">
                  {user.firstName} {user.lastName}
                </div>
                <div className="text-indigo-400 text-xs truncate">{user.role}</div>
              </div>
            </div>
          )}

          <button
            onClick={() => setCollapsed(c => !c)}
            className="w-full flex items-center justify-center py-1.5 text-indigo-500 hover:text-indigo-300 transition"
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-hidden flex flex-col">
        <Outlet />
      </main>
    </div>
  )
}