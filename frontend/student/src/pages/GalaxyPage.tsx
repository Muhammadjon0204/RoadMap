import { useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  ZoomIn,
  ZoomOut,
  Home,
  Menu,
  Map,
  Lock,
  CheckCircle,
  PlayCircle,
  CircleDot,
  ChevronDown,
  ChevronUp,
  Rocket,
  CalendarDays,
} from 'lucide-react'
import { spaceObjectsApi } from '../api/spaceObjects'
import { useGalaxyStore } from '../store/galaxy'
import { Sidebar } from '../components/layout/Sidebar'
import { GalaxyScene, type GalaxySceneHandle } from '../components/galaxy/GalaxyScene'
import { DetailPanel } from '../components/galaxy/DetailPanel'
import { LoadingScreen } from '../components/ui/LoadingScreen'
import type { SpaceObject } from '../types'

const TEST_NODES: SpaceObject[] = []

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

function getStatusIcon(status: SpaceObject['status']) {
  if (status === 'Completed') return CheckCircle
  if (status === 'InProgress') return PlayCircle
  if (status === 'Locked') return Lock
  return CircleDot
}

function getStatusLabel(status: SpaceObject['status']) {
  if (status === 'Completed') return 'Изучено'
  if (status === 'InProgress') return 'В процессе'
  if (status === 'Locked') return 'Закрыто'
  return 'Доступно'
}

function StarPathPanel({
  allNodes,
  selectedPhase,
  onSelectPhase,
}: {
  allNodes: SpaceObject[]
  selectedPhase: number
  onSelectPhase: (phase: number) => void
}) {
  const [collapsed, setCollapsed] = useState(false)
  const selectNode = useGalaxyStore((s) => s.selectNode)

  const phases = useMemo(() => {
    const map: Record<number, SpaceObject[]> = {}

    for (const node of allNodes) {
      if (!map[node.phaseNumber]) map[node.phaseNumber] = []
      map[node.phaseNumber].push(node)
    }

    return Object.entries(map)
      .map(([phase, items]) => ({
        phase: Number(phase),
        items: items.sort((a, b) => a.orderInPhase - b.orderInPhase),
      }))
      .sort((a, b) => a.phase - b.phase)
  }, [allNodes])

  const selectedItems = useMemo(() => {
    return phases.find((x) => x.phase === selectedPhase)?.items ?? []
  }, [phases, selectedPhase])

  const total = allNodes.length
  const completed = allNodes.filter((n) => n.status === 'Completed').length
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0

  return (
    <div
      className="absolute left-4 top-4 z-20 w-[330px] max-h-[calc(100%-32px)] overflow-hidden rounded-2xl"
      style={{
        background: 'linear-gradient(180deg, rgba(10,15,35,0.94), rgba(5,7,20,0.86))',
        border: '1px solid rgba(148,163,184,0.18)',
        boxShadow: '0 24px 80px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)',
        backdropFilter: 'blur(22px)',
      }}
    >
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-white font-semibold text-sm">
              <Rocket size={16} style={{ color: '#a78bfa' }} />
              Star Path
            </div>
            <div className="text-white/40 text-xs mt-1">Выбери неделю и проходи систему</div>
          </div>

          <button
            onClick={() => setCollapsed((v) => !v)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors"
          >
            {collapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
          </button>
        </div>

        <div className="mt-4">
          <div className="flex justify-between text-xs mb-2">
            <span className="text-white/45">Общий прогресс</span>
            <span className="text-white/80 font-semibold">{progress}%</span>
          </div>

          <div className="h-1.5 rounded-full overflow-hidden bg-white/10">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #7c3aed, #22d3ee, #34d399)',
              }}
            />
          </div>
        </div>
      </div>

      {!collapsed && (
        <div className="overflow-y-auto max-h-[calc(100vh-230px)] p-3">
          <div className="mb-4">
            <div className="flex items-center gap-2 px-1 mb-2 text-white/40 text-[11px] uppercase tracking-wider font-bold">
              <CalendarDays size={13} />
              Недели
            </div>

            <div className="grid grid-cols-2 gap-2">
              {phases.map(({ phase, items }) => {
                const phaseColor = PHASE_COLORS[phase] || '#818CF8'
                const phaseCompleted = items.filter((x) => x.status === 'Completed').length
                const phaseProgress = items.length > 0 ? Math.round((phaseCompleted / items.length) * 100) : 0
                const active = phase === selectedPhase

                return (
                  <button
                    key={phase}
                    onClick={() => onSelectPhase(phase)}
                    className="rounded-xl px-3 py-2 text-left transition-all"
                    style={{
                      background: active ? `${phaseColor}22` : 'rgba(255,255,255,0.035)',
                      border: active ? `1px solid ${phaseColor}77` : '1px solid rgba(255,255,255,0.06)',
                      boxShadow: active ? `0 0 18px ${phaseColor}22` : 'none',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-white text-xs font-bold">Неделя {phase}</span>
                      <span className="text-white/40 text-[10px]">{phaseProgress}%</span>
                    </div>
                    <div className="mt-1 text-[10px] truncate" style={{ color: phaseColor }}>
                      {PHASE_NAMES[phase] || `Фаза ${phase}`}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2 px-1">
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{
                    background: PHASE_COLORS[selectedPhase] || '#818CF8',
                    boxShadow: `0 0 12px ${PHASE_COLORS[selectedPhase] || '#818CF8'}`,
                  }}
                />
                <span
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: PHASE_COLORS[selectedPhase] || '#818CF8' }}
                >
                  Неделя {selectedPhase}. {PHASE_NAMES[selectedPhase] || `Фаза ${selectedPhase}`}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              {selectedItems.map((node) => {
                const Icon = getStatusIcon(node.status)
                const locked = node.status === 'Locked'
                const active = node.status === 'InProgress'
                const done = node.status === 'Completed'
                const phaseColor = PHASE_COLORS[node.phaseNumber] || '#818CF8'

                return (
                  <button
                    key={node.id}
                    onClick={() => selectNode(node.id)}
                    className="w-full group flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all"
                    style={{
                      background: active
                        ? `${phaseColor}22`
                        : done
                          ? 'rgba(52,211,153,0.08)'
                          : 'rgba(255,255,255,0.035)',
                      border: active
                        ? `1px solid ${phaseColor}66`
                        : '1px solid rgba(255,255,255,0.06)',
                      opacity: locked ? 0.58 : 1,
                      cursor: 'pointer',
                    }}
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{
                        background: locked ? 'rgba(255,255,255,0.06)' : `${phaseColor}20`,
                        color: locked ? 'rgba(255,255,255,0.35)' : phaseColor,
                      }}
                    >
                      <Icon size={15} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="text-white/85 text-sm font-medium truncate">
                        {node.phaseNumber}.{node.orderInPhase} {node.title}
                      </div>
                      <div className="text-white/35 text-[11px] mt-0.5">
                        {getStatusLabel(node.status)} · {node.materialCount ?? 0} материалов
                      </div>
                    </div>

                    <div
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{
                        background: locked ? 'rgba(255,255,255,0.18)' : phaseColor,
                        boxShadow: locked ? 'none' : `0 0 12px ${phaseColor}`,
                      }}
                    />
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function FloatingControls({
  sceneRef,
}: {
  sceneRef: React.RefObject<GalaxySceneHandle | null>
}) {
  return (
    <div className="absolute left-1/2 -translate-x-1/2 top-4 z-20 flex items-center gap-2">
      <button
        onClick={() => sceneRef.current?.zoomIn()}
        className="w-10 h-10 flex items-center justify-center rounded-xl text-white/55 hover:text-white transition-colors"
        style={{
          background: 'rgba(10,15,35,0.7)',
          border: '1px solid rgba(255,255,255,0.1)',
          backdropFilter: 'blur(16px)',
        }}
        title="Приблизить"
      >
        <ZoomIn size={17} />
      </button>

      <button
        onClick={() => sceneRef.current?.zoomOut()}
        className="w-10 h-10 flex items-center justify-center rounded-xl text-white/55 hover:text-white transition-colors"
        style={{
          background: 'rgba(10,15,35,0.7)',
          border: '1px solid rgba(255,255,255,0.1)',
          backdropFilter: 'blur(16px)',
        }}
        title="Отдалить"
      >
        <ZoomOut size={17} />
      </button>

      <button
        onClick={() => sceneRef.current?.reset()}
        className="w-10 h-10 flex items-center justify-center rounded-xl text-white/55 hover:text-white transition-colors"
        style={{
          background: 'rgba(10,15,35,0.7)',
          border: '1px solid rgba(255,255,255,0.1)',
          backdropFilter: 'blur(16px)',
        }}
        title="Сбросить камеру"
      >
        <Home size={17} />
      </button>
    </div>
  )
}

export default function GalaxyPage() {
  const sceneRef = useRef<GalaxySceneHandle>(null)
  const { toggleMobileMenu } = useGalaxyStore()

  const { data: apiNodes = [], isLoading } = useQuery({
    queryKey: ['space-objects-spiral'],
    queryFn: spaceObjectsApi.getSpiral,
    staleTime: 1000 * 60,
  })

  const sourceNodes = apiNodes.length > 0 ? apiNodes : TEST_NODES

  const phases = useMemo(() => {
    return Array.from(new Set(sourceNodes.map((x) => x.phaseNumber))).sort((a, b) => a - b)
  }, [sourceNodes])

  const [selectedPhase, setSelectedPhase] = useState<number>(1)

  const activePhase = phases.includes(selectedPhase) ? selectedPhase : phases[0] ?? 1

  const visibleNodes = useMemo(() => {
    return sourceNodes.filter((x) => x.phaseNumber === activePhase)
  }, [sourceNodes, activePhase])

  if (isLoading) return <LoadingScreen />

  const usingTestData = apiNodes.length === 0

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#03040d' }}>
      <Sidebar />

      <div className="flex-1 relative min-w-0">
        <button
          onClick={toggleMobileMenu}
          className="md:hidden absolute left-4 top-4 z-30 w-10 h-10 flex items-center justify-center rounded-xl text-white/70 hover:text-white"
          style={{
            background: 'rgba(10,15,35,0.78)',
            border: '1px solid rgba(255,255,255,0.1)',
            backdropFilter: 'blur(16px)',
          }}
        >
          <Menu size={18} />
        </button>

        {usingTestData && (
          <div
            className="absolute left-1/2 -translate-x-1/2 top-4 z-30 text-xs px-3 py-1 rounded-full"
            style={{
              background: 'rgba(251,191,36,0.15)',
              color: '#fbbf24',
              border: '1px solid rgba(251,191,36,0.3)',
              backdropFilter: 'blur(16px)',
            }}
          >
            тест-данные
          </div>
        )}

        <GalaxyScene ref={sceneRef} nodes={visibleNodes} />

        <StarPathPanel
          allNodes={sourceNodes}
          selectedPhase={activePhase}
          onSelectPhase={setSelectedPhase}
        />

        <FloatingControls sceneRef={sceneRef} />
        <DetailPanel />

        <div
          className="absolute left-1/2 -translate-x-1/2 bottom-4 z-20 hidden md:flex items-center gap-2 px-4 py-2 rounded-full text-xs text-white/45"
          style={{
            background: 'rgba(10,15,35,0.55)',
            border: '1px solid rgba(255,255,255,0.08)',
            backdropFilter: 'blur(14px)',
          }}
        >
          <Map size={14} />
          Выбери неделю в Star Path, затем урок внутри системы
        </div>
      </div>
    </div>
  )
}