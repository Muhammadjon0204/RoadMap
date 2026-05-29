import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { spaceObjectsApi } from '../../api/spaceObjects'
import type { SpaceObject } from '../../types'
import { Plus, Eye, EyeOff, Trash2, ChevronDown, ChevronRight, Globe, Star, Zap, Circle, Cloud } from 'lucide-react'
import clsx from 'clsx'
import NodeEditor from './NodeEditor'

const TYPE_ICON: Record<string, React.ReactNode> = {
  Planet:      <Globe size={14} />,
  Star:        <Star size={14} />,
  BlackHole:   <Zap size={14} />,
  NeutronStar: <Circle size={14} />,
  Nebula:      <Cloud size={14} />,
}

const TYPE_COLOR: Record<string, string> = {
  Planet:      '#818CF8',
  Star:        '#FCD34D',
  BlackHole:   '#F87171',
  NeutronStar: '#67E8F9',
  Nebula:      '#86EFAC',
}

const PHASE_COLORS = ['#7C3AED','#0891B2','#059669','#DC2626','#D97706','#DB2777']

type View = 'list' | 'editor-new' | 'editor-edit'

export default function NodesPage() {
  const qc = useQueryClient()
  const [selId, setSelId] = useState<string | null>(null)
  const [view, setView] = useState<View>('list')
  const [openPhases, setOpenPhases] = useState<Set<number>>(new Set([1, 2]))

  const { data: nodes = [], isLoading, error } = useQuery({
    queryKey: ['space-objects'],
    queryFn: spaceObjectsApi.getAll,
  })

  const publishMutation = useMutation({
    mutationFn: spaceObjectsApi.publish,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['space-objects'] }),
  })

  const deleteMutation = useMutation({
    mutationFn: spaceObjectsApi.delete,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['space-objects'] })
      setSelId(null)
      setView('list')
    },
  })

  const phases = [...new Set(nodes.map(n => n.phaseNumber))].sort((a,b) => a-b)
  const grouped: Record<number, SpaceObject[]> = {}
  phases.forEach(p => {
    grouped[p] = nodes.filter(n => n.phaseNumber === p).sort((a,b) => a.orderInPhase - b.orderInPhase)
  })

  const selected = nodes.find(n => n.id === selId) ?? null
  const published = nodes.filter(n => n.isPublished).length

  const togglePhase = (ph: number) => {
    setOpenPhases(prev => {
      const next = new Set(prev)
      next.has(ph) ? next.delete(ph) : next.add(ph)
      return next
    })
  }

  const openNew = () => { setSelId(null); setView('editor-new') }
  const openEdit = (id: string) => { setSelId(id); setView('editor-edit') }
  const backToList = () => { setSelId(null); setView('list') }

  return (
    <div className="flex h-full overflow-hidden">

      {/* ── SIDEBAR ── */}
      <div className="w-60 bg-[#1E1B4B] flex flex-col flex-shrink-0 border-r border-white/5 overflow-hidden">
        {/* Stats */}
        <div className="p-3 border-b border-white/8 flex-shrink-0">
          <div className="grid grid-cols-3 gap-2">
            {[
              { val: nodes.length, lbl: 'узлов' },
              { val: published, lbl: 'публ.' },
              { val: phases.length, lbl: 'фаз' },
            ].map(s => (
              <div key={s.lbl} className="bg-white/5 rounded-lg p-2 text-center">
                <div className="text-white font-bold text-base">{s.val}</div>
                <div className="text-indigo-400 text-[10px]">{s.lbl}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Tree */}
        <div className="flex-1 overflow-y-auto p-2">
          <div className="text-[10px] font-semibold text-indigo-500 uppercase tracking-widest px-2 py-1.5">
            Фазы и узлы
          </div>

          {isLoading && (
            <div className="flex items-center justify-center py-8">
              <div className="w-5 h-5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {error && (
            <div className="text-red-400 text-xs px-2 py-2">
              Ошибка загрузки
            </div>
          )}

          {phases.map((ph, pi) => (
            <div key={ph} className="mb-1">
              <div
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer text-indigo-200 hover:bg-white/5 transition select-none"
                onClick={() => togglePhase(ph)}
              >
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: PHASE_COLORS[pi % PHASE_COLORS.length] }}
                />
                <span className="text-xs font-semibold flex-1">Фаза {ph}</span>
                <span className="text-[10px] text-indigo-500 bg-indigo-900/40 px-1.5 rounded-full">
                  {grouped[ph]?.length ?? 0}
                </span>
                {openPhases.has(ph)
                  ? <ChevronDown size={12} className="text-indigo-500" />
                  : <ChevronRight size={12} className="text-indigo-500" />}
              </div>

              {openPhases.has(ph) && (
                <div className="ml-3 border-l border-indigo-900/50 pl-2 mt-0.5 space-y-0.5">
                  {(grouped[ph] ?? []).map(node => (
                    <div
                      key={node.id}
                      onClick={() => openEdit(node.id)}
                      className={clsx(
                        'flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer text-xs transition',
                        node.id === selId && view === 'editor-edit'
                          ? 'bg-indigo-600/30 text-white'
                          : 'text-indigo-300 hover:bg-white/5 hover:text-white'
                      )}
                    >
                      <div
                        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{
                          background: node.isPublished
                            ? '#4ADE80'
                            : node.materialCount > 0 ? '#FCD34D' : '#4B5563'
                        }}
                      />
                      <span className="flex-1 truncate">{node.title}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          <button
            onClick={openNew}
            className="flex items-center justify-center gap-2 w-full mt-3 py-2 border border-dashed border-indigo-800/60 rounded-lg text-indigo-500 hover:text-indigo-300 hover:border-indigo-600 text-xs transition"
          >
            <Plus size={12} /> Новый узел
          </button>
        </div>
      </div>

      {/* ── MAIN ── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Topbar */}
        <div className="h-13 bg-white border-b border-gray-100 flex items-center px-5 gap-3 flex-shrink-0 min-h-[52px]">
          <div>
            <div className="font-semibold text-gray-800 text-sm">
              {view === 'editor-new' ? 'Новый узел'
                : view === 'editor-edit' && selected ? selected.title
                : 'Все узлы'}
            </div>
            <div className="text-xs text-gray-400">
              {view === 'list'
                ? `${nodes.length} узлов · ${published} опубликовано`
                : view === 'editor-edit' && selected
                ? `Фаза ${selected.phaseNumber} · Позиция ${selected.orderInPhase}`
                : 'Заполни поля и сохрани'}
            </div>
          </div>
          <div className="flex-1" />

          {view !== 'list' && (
            <button
              onClick={backToList}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition"
            >
              ← Назад
            </button>
          )}

          {view === 'editor-edit' && selected && (
            <>
              <button
                onClick={() => publishMutation.mutate(selected.id)}
                disabled={publishMutation.isPending}
                className={clsx(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition',
                  selected.isPublished
                    ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    : 'bg-emerald-600 text-white hover:bg-emerald-500'
                )}
              >
                {selected.isPublished
                  ? <><EyeOff size={13} /> Снять</>
                  : <><Eye size={13} /> Опубликовать</>}
              </button>
              <button
                onClick={() => {
                  if (confirm(`Удалить "${selected.title}"?`)) deleteMutation.mutate(selected.id)
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-50 text-red-500 hover:bg-red-100 transition"
              >
                <Trash2 size={13} /> Удалить
              </button>
            </>
          )}

          <button
            onClick={openNew}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500 transition"
          >
            <Plus size={13} /> Новый узел
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex">
          {view === 'editor-new' && (
            <NodeEditor
              node={null}
              onSaved={() => {
                qc.invalidateQueries({ queryKey: ['space-objects'] })
                setView('list')
              }}
            />
          )}

          {view === 'editor-edit' && selected && (
            <NodeEditor
              node={selected}
              onSaved={() => {
                qc.invalidateQueries({ queryKey: ['space-objects'] })
              }}
            />
          )}

          {view === 'list' && (
            <div className="flex-1 overflow-y-auto p-6">
              {isLoading ? (
                <div className="flex items-center justify-center h-40">
                  <div className="w-8 h-8 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                </div>
              ) : nodes.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 gap-3">
                  <div className="text-gray-400 text-sm">Узлов пока нет</div>
                  <button
                    onClick={openNew}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-500 transition"
                  >
                    <Plus size={14} /> Создать первый узел
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {nodes.map(node => (
                    <div
                      key={node.id}
                      onClick={() => openEdit(node.id)}
                      className="bg-white rounded-xl border border-gray-100 p-4 cursor-pointer hover:border-indigo-200 hover:shadow-md transition group"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div
                          className="w-9 h-9 rounded-lg flex items-center justify-center"
                          style={{
                            background: (TYPE_COLOR[node.type] || '#818CF8') + '22',
                            color: TYPE_COLOR[node.type] || '#818CF8'
                          }}
                        >
                          {node.iconCode
                            ? <span className="text-base">{node.iconCode}</span>
                            : TYPE_ICON[node.type]}
                        </div>
                        <span className={clsx(
                          'text-[10px] font-semibold px-2 py-0.5 rounded-full',
                          node.isPublished
                            ? 'bg-emerald-50 text-emerald-600'
                            : 'bg-amber-50 text-amber-600'
                        )}>
                          {node.isPublished ? 'Опубликован' : 'Черновик'}
                        </span>
                      </div>
                      <div className="font-semibold text-gray-800 text-sm mb-1 truncate">
                        {node.title}
                      </div>
                      <div className="text-xs text-gray-400 line-clamp-2 mb-3">
                        {node.description || 'Нет описания'}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-400">
                        <span>Фаза {node.phaseNumber}</span>
                        <span>·</span>
                        <span>{node.materialCount} матер.</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}