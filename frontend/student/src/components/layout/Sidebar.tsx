import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Map, User, LogOut } from 'lucide-react'
import { useAuthStore } from '../../store/auth'
import { useGalaxyStore } from '../../store/galaxy'
import { spaceObjectsApi } from '../../api/spaceObjects'
import clsx from 'clsx'

const NAV_ITEMS = [
  { icon: Map,  label: 'Карта',   path: '/galaxy'  },
  { icon: User, label: 'Профиль', path: '/profile' },
]

export function Sidebar() {
  const [expanded, setExpanded] = useState(false)
  const navigate  = useNavigate()
  const location  = useLocation()
  const { user, logout } = useAuthStore()
  const { isMobileMenuOpen, closeMobileMenu } = useGalaxyStore()

  const { data: nodes = [] } = useQuery({
    queryKey: ['space-objects-spiral'],
    queryFn:  spaceObjectsApi.getSpiral,
  })

  const totalNodes     = nodes.length
  const completedNodes = nodes.filter((n) => n.status === 'Completed').length
  const progressPercent = totalNodes > 0 ? Math.round((completedNodes / totalNodes) * 100) : 0
  const progressDash    = progressPercent * 0.942

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() || user.email[0].toUpperCase()
    : '?'

  function handleLogout() {
    logout()
    closeMobileMenu()
    navigate('/login')
  }

  function handleNav(path: string) {
    navigate(path)
    closeMobileMenu()
  }

  const sidebarContent = (
    <div
      className="flex flex-col h-full overflow-hidden transition-all duration-300"
      style={{ width: expanded ? 220 : 64 }}
    >
      {/* Logo / expand toggle */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-3 px-4 py-5 shrink-0 hover:opacity-80 transition-opacity"
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs shrink-0"
          style={{ background: 'linear-gradient(135deg, #4f46e5, #7e22ce)' }}
        >
          C#
        </div>
        {expanded && (
          <span className="text-white font-semibold text-sm whitespace-nowrap">SpaceLearning</span>
        )}
      </button>

      {/* Nav */}
      <nav className="flex-1 flex flex-col gap-1 px-2 py-2">
        {NAV_ITEMS.map(({ icon: Icon, label, path }) => {
          const active = location.pathname === path
          return (
            <button
              key={path}
              onClick={() => handleNav(path)}
              className={clsx(
                'flex items-center gap-3 rounded-lg transition-all duration-150',
                expanded ? 'px-3 py-2.5' : 'px-2 py-2.5 justify-center',
                active
                  ? 'bg-indigo-600/30 text-indigo-300'
                  : 'text-white/50 hover:bg-white/5 hover:text-white/80'
              )}
            >
              <Icon size={18} className="shrink-0" />
              {expanded && <span className="text-sm whitespace-nowrap">{label}</span>}
            </button>
          )
        })}
      </nav>

      {/* Progress ring */}
      <div className={clsx('flex items-center px-2 py-3', expanded ? 'gap-3' : 'justify-center')}>
        <div className="relative w-10 h-10 shrink-0">
          <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
            <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
            <circle
              cx="18" cy="18" r="15" fill="none"
              stroke="#818CF8" strokeWidth="3"
              strokeDasharray={`${progressDash} ${100 * 0.942}`}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-white/60 text-[9px]">
            {progressPercent}%
          </span>
        </div>
        {expanded && (
          <div>
            <div className="text-white/70 text-xs">{progressPercent}% · {completedNodes} из {totalNodes}</div>
            <div className="text-white/40 text-[10px]">узлов</div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div
        className={clsx('flex items-center px-2 py-3 border-t gap-2', !expanded && 'flex-col justify-center')}
        style={{ borderColor: 'rgba(99,102,241,0.2)' }}
      >
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium shrink-0"
          style={{ background: 'linear-gradient(135deg, #4f46e5, #7e22ce)' }}
        >
          {initials}
        </div>
        {expanded && (
          <div className="flex-1 min-w-0">
            <div className="text-white text-xs font-medium truncate">
              {user?.firstName || user?.email || 'Студент'}
            </div>
            <div className="text-amber-400 text-[10px]">🔥 5 дней</div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="text-white/30 hover:text-white/60 transition-colors shrink-0"
          title="Выйти"
        >
          <LogOut size={14} />
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar — always visible, in flex flow */}
      <div
        className="hidden md:flex flex-col h-screen shrink-0"
        style={{
          width: expanded ? 220 : 64,
          background: '#1E1B4B',
          borderRight: '1px solid rgba(99,102,241,0.2)',
          transition: 'width 0.3s',
        }}
      >
        {sidebarContent}
      </div>

      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-20 md:hidden"
          onClick={closeMobileMenu}
        />
      )}

      {/* Mobile sidebar — fixed, slides in from left */}
      <div
        className="fixed top-0 left-0 h-full z-30 md:hidden transition-transform duration-300"
        style={{
          width: 220,
          background: '#1E1B4B',
          borderRight: '1px solid rgba(99,102,241,0.2)',
          transform: isMobileMenuOpen ? 'translateX(0)' : 'translateX(-100%)',
        }}
      >
        {/* Force expanded on mobile overlay */}
        <div className="flex flex-col h-full overflow-hidden" style={{ width: 220 }}>
          <button
            onClick={() => { closeMobileMenu() }}
            className="flex items-center gap-3 px-4 py-5 shrink-0 hover:opacity-80 transition-opacity"
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs shrink-0"
              style={{ background: 'linear-gradient(135deg, #4f46e5, #7e22ce)' }}
            >
              C#
            </div>
            <span className="text-white font-semibold text-sm whitespace-nowrap">SpaceLearning</span>
          </button>

          <nav className="flex-1 flex flex-col gap-1 px-2 py-2">
            {NAV_ITEMS.map(({ icon: Icon, label, path }) => {
              const active = location.pathname === path
              return (
                <button
                  key={path}
                  onClick={() => handleNav(path)}
                  className={clsx(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150',
                    active
                      ? 'bg-indigo-600/30 text-indigo-300'
                      : 'text-white/50 hover:bg-white/5 hover:text-white/80'
                  )}
                >
                  <Icon size={18} className="shrink-0" />
                  <span className="text-sm whitespace-nowrap">{label}</span>
                </button>
              )
            })}
          </nav>

          <div className="flex items-center gap-3 px-2 py-3">
            <div className="relative w-10 h-10 shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
                <circle cx="18" cy="18" r="15" fill="none" stroke="#818CF8" strokeWidth="3"
                  strokeDasharray={`${progressDash} ${100 * 0.942}`} strokeLinecap="round" />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-white/60 text-[9px]">
                {progressPercent}%
              </span>
            </div>
            <div>
              <div className="text-white/70 text-xs">{progressPercent}% · {completedNodes} из {totalNodes}</div>
              <div className="text-white/40 text-[10px]">узлов</div>
            </div>
          </div>

          <div className="flex items-center gap-2 px-2 py-3 border-t" style={{ borderColor: 'rgba(99,102,241,0.2)' }}>
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium shrink-0"
              style={{ background: 'linear-gradient(135deg, #4f46e5, #7e22ce)' }}
            >
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white text-xs font-medium truncate">
                {user?.firstName || user?.email || 'Студент'}
              </div>
              <div className="text-amber-400 text-[10px]">🔥 5 дней</div>
            </div>
            <button onClick={handleLogout} className="text-white/30 hover:text-white/60 transition-colors shrink-0" title="Выйти">
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
