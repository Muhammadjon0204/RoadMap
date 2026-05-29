import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Menu } from 'lucide-react'
import { spaceObjectsApi } from '../api/spaceObjects'
import { progressApi } from '../api/progress'
import { useAuthStore } from '../store/auth'
import { useGalaxyStore } from '../store/galaxy'
import { Sidebar } from '../components/layout/Sidebar'
import { ProgressBar } from '../components/ui/ProgressBar'

const PHASE_COLORS: Record<number, string> = {
  1: '#818CF8',
  2: '#67E8F9',
  3: '#86EFAC',
  4: '#FCA5A5',
  5: '#FCD34D',
}

const PHASE_NAMES: Record<number, string> = {
  1: 'Основы C#',
  2: 'ООП',
  3: 'Продвинутый C#',
  4: 'Архитектура',
  5: 'Экосистема',
}

export default function ProfilePage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { toggleMobileMenu } = useGalaxyStore()

  const { data: nodes = [] } = useQuery({
    queryKey: ['space-objects-spiral'],
    queryFn: spaceObjectsApi.getSpiral,
  })

  const { data: progress = [] } = useQuery({
    queryKey: ['my-progress'],
    queryFn: progressApi.getMyProgress,
  })

  const completedCount = nodes.filter((n) => n.status === 'Completed').length

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() || user.email[0].toUpperCase()
    : '?'

  const fullName = user?.firstName || user?.lastName
    ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim()
    : user?.email ?? 'Студент'

  // Group nodes by phase
  const phaseGroups: Record<number, { total: number; completed: number }> = {}
  for (const node of nodes) {
    if (!phaseGroups[node.phaseNumber]) phaseGroups[node.phaseNumber] = { total: 0, completed: 0 }
    phaseGroups[node.phaseNumber].total++
    if (node.status === 'Completed') phaseGroups[node.phaseNumber].completed++
  }

  const completedPhases = Object.values(phaseGroups).filter((g) => g.completed === g.total && g.total > 0).length

  const totalDuration = nodes
    .filter((n) => n.status === 'Completed')
    .reduce((sum, n) => sum + (n.materialCount ?? 0) * 10, 0)

  const stats = [
    { icon: '📚', label: 'Узлов изучено', value: completedCount },
    { icon: '⏱', label: 'Мин контента', value: totalDuration },
    { icon: '🔥', label: 'Серия дней', value: 5 },
    { icon: '⭐', label: 'Фаз завершено', value: completedPhases },
  ]

  const recentActivity = progress
    .filter((p) => p.completedAt)
    .slice(-5)
    .reverse()

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#070818' }}>
      <Sidebar />

      <div className="flex-1 overflow-y-auto">
        {/* Mobile topbar */}
        <div
          className="md:hidden flex items-center gap-3 px-4 py-3 sticky top-0 z-10"
          style={{ background: '#070818', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
        >
          <button
            onClick={toggleMobileMenu}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-colors"
          >
            <Menu size={18} />
          </button>
          <button
            onClick={() => navigate('/galaxy')}
            className="flex items-center gap-1.5 text-white/50 hover:text-white transition-colors text-sm"
          >
            <ArrowLeft size={14} /> Карта
          </button>
        </div>
        <div className="max-w-3xl mx-auto p-6 md:p-8">
          {/* Avatar section */}
          <div className="flex items-center gap-6 mb-10">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold shrink-0"
              style={{ background: 'linear-gradient(135deg, #4f46e5, #7e22ce)' }}
            >
              {initials}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">{fullName}</h1>
              <p className="text-white/50 text-sm mb-2">{user?.email}</p>
              <div className="flex items-center gap-3">
                <span
                  className="px-2.5 py-0.5 rounded-full text-xs font-medium"
                  style={{ background: 'rgba(99,102,241,0.2)', color: '#818CF8', border: '1px solid rgba(99,102,241,0.3)' }}
                >
                  {user?.role ?? 'Студент'}
                </span>
                <span className="text-amber-400 text-sm font-medium">🔥 5 дней подряд</span>
              </div>
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-4">
            {stats.map(({ icon, label, value }) => (
              <div
                key={label}
                className="rounded-xl p-4 text-center"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <div className="text-2xl mb-1">{icon}</div>
                <div className="text-white text-xl font-bold">{value}</div>
                <div className="text-white/40 text-xs mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* Phase progress */}
          <div
            className="rounded-xl p-6 mb-8"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <h2 className="text-white font-semibold mb-5">Прогресс по фазам</h2>
            <div className="flex flex-col gap-4">
              {Object.entries(phaseGroups)
                .sort(([a], [b]) => Number(a) - Number(b))
                .map(([phaseNum, { total, completed }]) => {
                  const phase = Number(phaseNum)
                  const percent = total > 0 ? Math.round((completed / total) * 100) : 0
                  const color = PHASE_COLORS[phase] ?? '#818CF8'
                  return (
                    <div key={phase}>
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-sm text-white/70">
                          {PHASE_NAMES[phase] ?? `Фаза ${phase}`}
                        </span>
                        <span className="text-xs text-white/40">{completed} из {total}</span>
                      </div>
                      <ProgressBar value={percent} color={color} />
                    </div>
                  )
                })}
            </div>
          </div>

          {/* Recent activity */}
          {recentActivity.length > 0 && (
            <div
              className="rounded-xl p-6"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <h2 className="text-white font-semibold mb-5">Последняя активность</h2>
              <div className="flex flex-col gap-3">
                {recentActivity.map((item) => {
                  const node = nodes.find((n) => n.id === item.spaceObjectId)
                  return (
                    <div key={item.spaceObjectId} className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0"
                        style={{ background: 'rgba(52,211,153,0.15)' }}
                      >
                        ✓
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-white/80 text-sm truncate">
                          {node?.title ?? 'Неизвестный узел'}
                        </div>
                        <div className="text-white/30 text-xs">
                          {item.completedAt ? new Date(item.completedAt).toLocaleDateString('ru-RU') : ''}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
