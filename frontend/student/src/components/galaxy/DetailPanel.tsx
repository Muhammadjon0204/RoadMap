import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { X, Lock, Play, CheckCircle, BookOpen, ExternalLink, Video, FileText, Link2 } from 'lucide-react'
import { useGalaxyStore } from '../../store/galaxy'
import { spaceObjectsApi } from '../../api/spaceObjects'
import { progressApi } from '../../api/progress'
import { useToast } from '../ui/Toast'
import { Badge } from '../ui/Badge'
import type { ContentType } from '../../types'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type IconComponent = React.ComponentType<any>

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

const CONTENT_ICONS: Record<ContentType, IconComponent> = {
  Video,
  Markdown: FileText,
  Link: Link2,
  Quiz: BookOpen,
}

export function DetailPanel() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { showToast } = useToast()
  const { selectedNodeId, isPanelOpen, closePanel } = useGalaxyStore()

  const { data: node, isLoading } = useQuery({
    queryKey: ['space-object', selectedNodeId],
    queryFn: () => spaceObjectsApi.getById(selectedNodeId!),
    enabled: !!selectedNodeId && isPanelOpen,
  })

  const startMutation = useMutation({
    mutationFn: () => progressApi.start(selectedNodeId!),
    onSuccess: () => {
      showToast('Узел начат! Удачи 🚀', 'info')
      queryClient.invalidateQueries({ queryKey: ['space-objects-spiral'] })
      navigate(`/node/${selectedNodeId}`)
    },
  })

  const completeMutation = useMutation({
    mutationFn: () => progressApi.complete(selectedNodeId!),
    onSuccess: () => {
      showToast('Узел изучен! +XP 🎉', 'success')
      queryClient.invalidateQueries({ queryKey: ['space-objects-spiral'] })
      queryClient.invalidateQueries({ queryKey: ['space-object', selectedNodeId] })
    },
  })

  const phaseColor = node ? PHASE_COLORS[node.phaseNumber] ?? '#818CF8' : '#818CF8'
  const phaseName = node ? PHASE_NAMES[node.phaseNumber] ?? `Фаза ${node.phaseNumber}` : ''

  return (
    <div
      className="absolute right-0 top-0 bottom-0 w-[300px] flex flex-col transition-transform duration-300 ease-in-out"
      style={{
        transform: isPanelOpen ? 'translateX(0)' : 'translateX(100%)',
        background: 'rgba(7,8,24,0.96)',
        borderLeft: '1px solid rgba(99,102,241,0.3)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Close button */}
      <button
        onClick={closePanel}
        className="absolute top-3 right-3 z-10 text-white/40 hover:text-white transition-colors"
      >
        <X size={16} />
      </button>

      {isLoading && (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
        </div>
      )}

      {node && !isLoading && (
        <>
          {/* Header */}
          <div className="p-5 pt-6 flex-shrink-0">
            <div
              className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium mb-3"
              style={{ background: `${phaseColor}20`, color: phaseColor, border: `1px solid ${phaseColor}40` }}
            >
              Фаза {node.phaseNumber} — {phaseName}
            </div>

            <div className="flex items-start gap-3 mb-2">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                style={{ background: `${phaseColor}20` }}
              >
                {node.iconCode || '⭐'}
              </div>
              <h2 className="text-white font-semibold text-base leading-tight mt-1">{node.title}</h2>
            </div>

            {node.description && (
              <p className="text-sm leading-relaxed mb-4" style={{ color: 'rgba(255,255,255,0.45)' }}>
                {node.description}
              </p>
            )}

            <Badge status={node.status} className="mb-4" />

            {/* Action button */}
            <div className="mt-3">
              {node.status === 'Locked' && (
                <button
                  disabled
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium"
                  style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.3)' }}
                >
                  <Lock size={14} /> Заблокировано
                </button>
              )}
              {node.status === 'Available' && (
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => startMutation.mutate()}
                    disabled={startMutation.isPending}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium text-white transition-colors"
                    style={{ background: '#4f46e5' }}
                  >
                    {startMutation.isPending ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Play size={14} />
                    )}
                    Начать изучение
                  </button>
                  <button
                    onClick={() => navigate(`/node/${selectedNodeId}`)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium text-white/60 hover:text-white transition-colors"
                    style={{ border: '1px solid rgba(255,255,255,0.1)' }}
                  >
                    <BookOpen size={14} /> Открыть материалы
                  </button>
                </div>
              )}

              {node.status === 'InProgress' && (
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => navigate(`/node/${node.id}`)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium text-white transition-colors"
                    style={{ background: '#4f46e5' }}
                  >
                    <BookOpen size={14} /> Продолжить учёбу
                  </button>
                  <button
                    onClick={() => completeMutation.mutate()}
                    disabled={completeMutation.isPending}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors"
                    style={{ background: 'transparent', border: '1px solid rgba(52,211,153,0.4)', color: '#34d399' }}
                  >
                    {completeMutation.isPending ? (
                      <div className="w-4 h-4 border-2 border-emerald-500/30 border-t-emerald-400 rounded-full animate-spin" />
                    ) : (
                      <CheckCircle size={14} />
                    )}
                    Отметить готовым
                  </button>
                </div>
              )}
              {node.status === 'Completed' && (
                <div className="flex flex-col gap-2">
                  <div
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium"
                    style={{ background: 'rgba(52,211,153,0.15)', color: '#34d399', border: '1px solid rgba(52,211,153,0.3)' }}
                  >
                    <CheckCircle size={14} /> Изучено
                  </div>
                  <button
                    onClick={() => navigate(`/node/${node.id}`)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium text-white/60 hover:text-white transition-colors"
                    style={{ border: '1px solid rgba(255,255,255,0.1)' }}
                  >
                    <BookOpen size={14} /> Повторить
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto px-5 pb-5">
            {/* Materials */}
            {node.materials && node.materials.length > 0 && (
              <div className="mb-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'rgba(255,255,255,0.4)' }}>
                  Материалы
                </h3>
                <div className="flex flex-col gap-2">
                  {node.materials
                    .slice()
                    .sort((a, b) => a.order - b.order)
                    .map((mat) => {
                      const Icon = CONTENT_ICONS[mat.contentType] || FileText
                      return (
                        <button
                          key={mat.id}
                          onClick={() => navigate(`/node/${node.id}`)}
                          className="flex items-center gap-3 p-3 rounded-lg text-left transition-colors hover:bg-white/5"
                          style={{ border: '1px solid rgba(255,255,255,0.08)' }}
                        >
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                            style={{ background: `${phaseColor}20` }}
                          >
                            <Icon size={14} style={{ color: phaseColor }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-white text-sm font-medium truncate">{mat.title}</div>
                            <div className="text-white/40 text-xs">
                              {mat.contentType} · {mat.durationMinutes} мин
                            </div>
                          </div>
                          <ExternalLink size={12} className="text-white/20 shrink-0" />
                        </button>
                      )
                    })}
                </div>
              </div>
            )}

            {/* Phase progress */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'rgba(255,255,255,0.4)' }}>
                Прогресс фазы
              </h3>
              <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: node.status === 'Completed' ? '100%' : node.status === 'InProgress' ? '50%' : '0%',
                    background: phaseColor,
                  }}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
