import type { SpaceObjectStatus } from '../../types'
import clsx from 'clsx'

const statusClasses: Record<SpaceObjectStatus, string> = {
  Completed: 'bg-emerald-900/40 text-emerald-400 border-emerald-800',
  InProgress: 'bg-indigo-900/40 text-indigo-300 border-indigo-800',
  Available: 'bg-white/5 text-white/50 border-white/10',
  Locked: 'bg-white/3 text-white/20 border-white/5',
}

const statusLabels: Record<SpaceObjectStatus, string> = {
  Completed: 'Изучено',
  InProgress: 'В процессе',
  Available: 'Доступно',
  Locked: 'Заблокировано',
}

interface BadgeProps {
  status: SpaceObjectStatus
  className?: string
}

export function Badge({ status, className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        statusClasses[status],
        className
      )}
    >
      {statusLabels[status]}
    </span>
  )
}
