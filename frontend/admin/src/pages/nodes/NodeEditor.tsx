import { useState, useEffect } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { spaceObjectsApi } from '../../api/spaceObjects'
import type { SpaceObject, ContentType, SpaceObjectType } from '../../types'
import { Plus, Video, FileText, Link, Save } from 'lucide-react'
import clsx from 'clsx'

const TYPES: SpaceObjectType[] = ['Planet','Star','BlackHole','NeutronStar','Nebula']
const TYPE_LABELS: Record<string, string> = {
  Planet:'Планета', Star:'Звезда', BlackHole:'Чёрная дыра', NeutronStar:'Нейтронная звезда', Nebula:'Туманность'
}
const MAT_ICONS: Record<ContentType, React.ReactNode> = {
  Video: <Video size={13}/>,
  Markdown: <FileText size={13}/>,
  Link: <Link size={13}/>,
  Quiz: <FileText size={13}/>
}
const MAT_COLORS: Record<ContentType, string> = {
  Video:    'bg-red-50 text-red-500 border-red-100',
  Markdown: 'bg-indigo-50 text-indigo-500 border-indigo-100',
  Link:     'bg-sky-50 text-sky-500 border-sky-100',
  Quiz:     'bg-amber-50 text-amber-500 border-amber-100',
}

interface Props {
  node: SpaceObject | null
  onSaved: () => void
}

export default function NodeEditor({ node, onSaved }: Props) {
  const qc = useQueryClient()
  const isNew = !node

  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'Planet' as SpaceObjectType,
    phaseNumber: 1,
    orderInPhase: 1,
    coordinateX: 0,
    coordinateY: 0,
    coordinateZ: 0,
    iconCode: '◎',
    color: '#818CF8',
    glowColor: '#818CF8',
  })

  const [addMat, setAddMat] = useState(false)
  const [matForm, setMatForm] = useState({
    title: '',
    contentType: 'Video' as ContentType,
    url: '',
    durationMinutes: 0
  })

  useEffect(() => {
    if (node) {
      setForm({
        title:        node.title,
        description:  node.description,
        type:         node.type,
        phaseNumber:  node.phaseNumber,
        orderInPhase: node.orderInPhase,
        coordinateX:  node.coordinateX,
        coordinateY:  node.coordinateY,
        coordinateZ:  node.coordinateZ,
        iconCode:     node.iconCode  || '◎',
        color:        node.color     || '#818CF8',
        glowColor:    node.glowColor || '#818CF8',
      })
    }
  }, [node])

  const saveMutation = useMutation({
    mutationFn: () =>
      isNew
        ? spaceObjectsApi.create(form)
        : spaceObjectsApi.update(node!.id, form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['space-objects'] })
      onSaved()
    },
  })

  const matMutation = useMutation({
    mutationFn: () => spaceObjectsApi.addMaterial(node!.id, matForm),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['space-objects'] })
      setAddMat(false)
      setMatForm({ title: '', contentType: 'Video', url: '', durationMinutes: 0 })
    },
  })

  const set = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="flex-1 flex overflow-hidden">

      {/* ── EDITOR ── */}
      <div className="flex-1 overflow-y-auto p-6 space-y-5">

        {/* Title */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex gap-3 mb-4">
            <input
              className="w-10 h-10 text-xl border border-gray-200 rounded-lg text-center focus:outline-none focus:border-indigo-400"
              value={form.iconCode}
              onChange={e => set('iconCode', e.target.value)}
              maxLength={2}
            />
            <input
              className="flex-1 text-xl font-bold text-gray-800 border-none outline-none placeholder-gray-300"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder="Название узла..."
            />
          </div>
          <textarea
            className="w-full text-sm text-gray-600 border border-gray-100 rounded-lg p-3 resize-none focus:outline-none focus:border-indigo-400 min-h-[80px]"
            value={form.description}
            onChange={e => set('description', e.target.value)}
            placeholder="Описание — что студент изучит в этом узле..."
          />
        </div>

        {/* Type + Phase + Coords */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Тип и позиция
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Тип объекта</label>
              <select
                className="w-full border border-gray-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-400"
                value={form.type}
                onChange={e => set('type', e.target.value)}
              >
                {TYPES.map(t => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Номер фазы</label>
              <input
                type="number" min={1}
                className="w-full border border-gray-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-400"
                value={form.phaseNumber}
                onChange={e => set('phaseNumber', +e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Порядок в фазе</label>
              <input
                type="number" min={1}
                className="w-full border border-gray-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-400"
                value={form.orderInPhase}
                onChange={e => set('orderInPhase', +e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Цвет</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  className="w-9 h-9 border border-gray-100 rounded-lg cursor-pointer p-0.5"
                  value={form.color}
                  onChange={e => { set('color', e.target.value); set('glowColor', e.target.value) }}
                />
                <input
                  className="flex-1 border border-gray-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-400"
                  value={form.color}
                  onChange={e => set('color', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="mt-4">
            <label className="text-xs text-gray-500 mb-2 block">Координаты (X / Y / Z)</label>
            <div className="grid grid-cols-3 gap-3">
              {(['coordinateX', 'coordinateY', 'coordinateZ'] as const).map(k => (
                <div key={k}>
                  <div className="text-[10px] text-gray-400 mb-1 uppercase">{k.slice(-1)}</div>
                  <input
                    type="number"
                    className="w-full border border-gray-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-400"
                    value={form[k]}
                    onChange={e => set(k, +e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Materials — only for existing nodes */}
        {!isNew && (
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Материалы
              </div>
              <button
                onClick={() => setAddMat(true)}
                className="flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-700 transition"
              >
                <Plus size={12}/> Добавить
              </button>
            </div>

            {/* Add form */}
            {addMat && (
              <div className="border border-indigo-100 bg-indigo-50/40 rounded-lg p-4 mb-3">
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <input
                    className="col-span-2 border border-indigo-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-400 bg-white"
                    placeholder="Название материала..."
                    value={matForm.title}
                    onChange={e => setMatForm(f => ({ ...f, title: e.target.value }))}
                  />
                  <select
                    className="border border-indigo-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-400 bg-white"
                    value={matForm.contentType}
                    onChange={e => setMatForm(f => ({ ...f, contentType: e.target.value as ContentType }))}
                  >
                    <option value="Video">Видео</option>
                    <option value="Markdown">Статья</option>
                    <option value="Link">Ссылка</option>
                  </select>
                  <input
                    type="number" min={0}
                    className="border border-indigo-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-400 bg-white"
                    placeholder="Минут"
                    value={matForm.durationMinutes}
                    onChange={e => setMatForm(f => ({ ...f, durationMinutes: +e.target.value }))}
                  />
                  <input
                    className="col-span-2 border border-indigo-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-400 bg-white"
                    placeholder="URL..."
                    value={matForm.url}
                    onChange={e => setMatForm(f => ({ ...f, url: e.target.value }))}
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => setAddMat(false)}
                    className="px-3 py-1.5 text-xs text-gray-500 hover:text-gray-700 transition"
                  >
                    Отмена
                  </button>
                  <button
                    onClick={() => matMutation.mutate()}
                    disabled={!matForm.title || matMutation.isPending}
                    className="px-4 py-1.5 bg-indigo-600 text-white text-xs rounded-lg hover:bg-indigo-500 disabled:opacity-50 transition"
                  >
                    {matMutation.isPending ? 'Сохранение...' : 'Добавить'}
                  </button>
                </div>
              </div>
            )}

            {/* List */}
            {node?.materials && node.materials.length > 0 ? (
              <div className="space-y-2">
                {node.materials.map(m => (
                  <div
                    key={m.id}
                    className={clsx('flex items-center gap-3 p-3 rounded-lg border', MAT_COLORS[m.contentType])}
                  >
                    <div className="flex-shrink-0">{MAT_ICONS[m.contentType]}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{m.title}</div>
                      {m.durationMinutes > 0 && (
                        <div className="text-xs opacity-60">{m.durationMinutes} мин.</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : !addMat && (
              <div className="text-center py-6 text-sm text-gray-400">
                Нет материалов — нажми «Добавить»
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── RIGHT PANEL ── */}
      <div className="w-52 border-l border-gray-100 bg-gray-50 p-4 flex flex-col gap-4 flex-shrink-0">
        <div>
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Статус
          </div>
          <span className={clsx(
            'text-xs font-semibold px-2.5 py-1 rounded-full',
            node?.isPublished
              ? 'bg-emerald-50 text-emerald-600'
              : 'bg-amber-50 text-amber-600'
          )}>
            {node?.isPublished ? 'Опубликован' : 'Черновик'}
          </span>
        </div>

        <div>
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Статистика
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Материалов</span>
              <span className="font-medium">{node?.materialCount ?? 0}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Фаза</span>
              <span className="font-medium">{form.phaseNumber}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Позиция</span>
              <span className="font-medium">{form.orderInPhase}</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => saveMutation.mutate()}
          disabled={!form.title || saveMutation.isPending}
          className="mt-auto flex items-center justify-center gap-2 w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition"
        >
          <Save size={14}/>
          {saveMutation.isPending ? 'Сохранение...' : isNew ? 'Создать' : 'Сохранить'}
        </button>

        {saveMutation.isError && (
          <div className="text-xs text-red-500 text-center">Ошибка сохранения</div>
        )}
        {saveMutation.isSuccess && (
          <div className="text-xs text-emerald-600 text-center">Сохранено ✓</div>
        )}
      </div>
    </div>
  )
}