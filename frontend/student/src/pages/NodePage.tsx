import { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Video, FileText, Link2, BookOpen, CheckCircle } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { spaceObjectsApi } from '../api/spaceObjects'
import { progressApi } from '../api/progress'
import { useToast } from '../components/ui/Toast'
import type { Material, ContentType } from '../types'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type IconComponent = React.ComponentType<any>

const CONFETTI_COLORS = ['#818CF8', '#67E8F9', '#86EFAC', '#FCD34D', '#FCA5A5', '#C084FC']

function Confetti() {
  const particles = useMemo(() =>
    Array.from({ length: 40 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      delay: `${(Math.random() * 0.8).toFixed(2)}s`,
      duration: `${(1.2 + Math.random() * 1.2).toFixed(2)}s`,
      size: Math.random() > 0.5 ? 6 : 4,
      isCircle: Math.random() > 0.5,
    }))
  , [])

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            left: p.left,
            top: '-12px',
            width: p.size,
            height: p.size,
            background: p.color,
            borderRadius: p.isCircle ? '50%' : '2px',
            animation: `confettiFall ${p.duration} ${p.delay} ease-in forwards, confettiSway ${p.duration} ${p.delay} ease-in-out forwards`,
          }}
        />
      ))}
    </div>
  )
}

const CONTENT_ICONS: Record<ContentType, IconComponent> = {
  Video,
  Markdown: FileText,
  Link: Link2,
  Quiz: BookOpen,
}

const PHASE_COLORS: Record<number, string> = {
  1: '#818CF8',
  2: '#67E8F9',
  3: '#86EFAC',
  4: '#FCA5A5',
  5: '#FCD34D',
}

function VideoViewer({ url }: { url: string }) {
  const isYoutube = url.includes('youtube') || url.includes('youtu.be')
  let embedUrl = url

  if (isYoutube) {
    const match = url.match(/(?:v=|youtu\.be\/)([^&?]+)/)
    if (match) embedUrl = `https://www.youtube.com/embed/${match[1]}`
  }

  if (isYoutube) {
    return (
      <div className="relative w-full" style={{ paddingTop: '56.25%' }}>
        <iframe
          className="absolute inset-0 w-full h-full rounded-xl"
          src={embedUrl}
          allowFullScreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center h-64 gap-4" style={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}>
      <Video size={48} className="text-white/20" />
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="text-indigo-400 hover:text-indigo-300 transition-colors"
      >
        Открыть видео →
      </a>
    </div>
  )
}

function MarkdownViewer({ content }: { content: string }) {
  return (
    <div className="prose prose-invert max-w-none">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  )
}

function LinkViewer({ material }: { material: Material }) {
  return (
    <div
      className="flex flex-col items-center justify-center h-64 gap-4 rounded-xl"
      style={{ border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.02)' }}
    >
      <Link2 size={48} className="text-white/20" />
      <div className="text-center">
        <div className="text-white font-medium mb-1">{material.title}</div>
        <div className="text-white/40 text-sm mb-3 truncate max-w-xs">{material.url}</div>
        <a
          href={material.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-white"
          style={{ background: '#4f46e5' }}
        >
          Открыть →
        </a>
      </div>
    </div>
  )
}

export default function NodePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { showToast } = useToast()
  const [activeMaterialId, setActiveMaterialId] = useState<string | null>(null)
  const [completed, setCompleted] = useState(false)

  const { data: node, isLoading } = useQuery({
    queryKey: ['space-object', id],
    queryFn: () => spaceObjectsApi.getById(id!),
    enabled: !!id,
  })

  const completeMutation = useMutation({
    mutationFn: () => progressApi.complete(id!),
    onSuccess: () => {
      setCompleted(true)
      showToast('Узел изучен! 🎉', 'success')
      queryClient.invalidateQueries({ queryKey: ['space-objects-spiral'] })
      setTimeout(() => navigate('/galaxy'), 1500)
    },
  })

  const materials = node?.materials?.slice().sort((a, b) => a.order - b.order) ?? []
  const activeMaterial = materials.find((m) => m.id === activeMaterialId) ?? materials[0] ?? null
  const phaseColor = node ? PHASE_COLORS[node.phaseNumber] ?? '#818CF8' : '#818CF8'
  const totalDuration = materials.reduce((sum, m) => sum + m.durationMinutes, 0)

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center" style={{ background: '#070818' }}>
        <div className="w-10 h-10 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    )
  }

  if (!node) {
    return (
      <div className="flex h-screen items-center justify-center" style={{ background: '#070818' }}>
        <p className="text-white/50">Узел не найден</p>
      </div>
    )
  }

  function renderContent(mat: Material) {
    switch (mat.contentType) {
      case 'Video': return <VideoViewer url={mat.url} />
      case 'Markdown': return <MarkdownViewer content={mat.markdownContent} />
      case 'Link': return <LinkViewer material={mat} />
      default: return <div className="text-white/50">Неизвестный тип контента</div>
    }
  }

  return (
    <div className="flex flex-col h-screen" style={{ background: '#070818' }}>
      {completed && <Confetti />}
      {/* Header */}
      <div
        className="h-16 flex items-center gap-4 px-6 flex-shrink-0"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}
      >
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm"
        >
          <ArrowLeft size={16} /> Назад
        </button>

        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0"
            style={{ background: `${phaseColor}20` }}
          >
            {node.iconCode || '⭐'}
          </div>
          <span className="text-white font-semibold truncate">{node.title}</span>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="text-white/40 text-sm">{totalDuration} мин</span>
          <div className="w-32 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
            <div
              className="h-full rounded-full"
              style={{
                width: node.status === 'Completed' ? '100%' : node.status === 'InProgress' ? '40%' : '0%',
                background: phaseColor,
              }}
            />
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 flex min-h-0">
        {/* Sidebar material list */}
        <div
          className="w-[280px] flex-shrink-0 flex flex-col overflow-y-auto"
          style={{ borderRight: '1px solid rgba(255,255,255,0.08)' }}
        >
          <div className="p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'rgba(255,255,255,0.4)' }}>
              Материалы ({materials.length})
            </h3>
            <div className="flex flex-col gap-1">
              {materials.map((mat) => {
                const isActive = (activeMaterialId ?? materials[0]?.id) === mat.id
                const Icon = CONTENT_ICONS[mat.contentType] || FileText
                return (
                  <button
                    key={mat.id}
                    onClick={() => setActiveMaterialId(mat.id)}
                    className="flex items-center gap-3 p-3 rounded-lg text-left transition-colors"
                    style={{
                      background: isActive ? `${phaseColor}20` : 'transparent',
                      border: isActive ? `1px solid ${phaseColor}40` : '1px solid transparent',
                    }}
                  >
                    <Icon
                      size={14}
                      style={{ color: isActive ? phaseColor : 'rgba(255,255,255,0.3)', flexShrink: 0 }}
                    />
                    <div className="flex-1 min-w-0">
                      <div
                        className="text-sm font-medium truncate"
                        style={{ color: isActive ? 'white' : 'rgba(255,255,255,0.6)' }}
                      >
                        {mat.title}
                      </div>
                      <div className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
                        {mat.durationMinutes} мин
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Content area */}
        <div className="flex-1 overflow-y-auto p-8">
          {activeMaterial ? (
            <div>
              <h2 className="text-white text-xl font-semibold mb-6">{activeMaterial.title}</h2>
              {renderContent(activeMaterial)}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full">
              <BookOpen size={48} className="text-white/10 mb-4" />
              <p className="text-white/30">Выберите материал для изучения</p>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      {node.status !== 'Completed' && !completed && (
        <div
          className="flex-shrink-0 flex items-center justify-center py-4"
          style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}
        >
          <button
            onClick={() => completeMutation.mutate()}
            disabled={completeMutation.isPending}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-medium text-white transition-all disabled:opacity-50"
            style={{ background: '#059669' }}
          >
            {completeMutation.isPending ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <CheckCircle size={16} />
            )}
            Отметить узел как изученный
          </button>
        </div>
      )}

      {completed && (
        <div
          className="flex-shrink-0 flex items-center justify-center py-4 gap-2 text-emerald-400 text-sm font-medium"
          style={{ borderTop: '1px solid rgba(52,211,153,0.2)', background: 'rgba(52,211,153,0.05)' }}
        >
          <CheckCircle size={16} /> Изучено! Возвращаемся на карту...
        </div>
      )}
    </div>
  )
}
