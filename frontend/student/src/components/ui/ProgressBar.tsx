interface ProgressBarProps {
  value: number
  color?: string
  label?: string
  showPercent?: boolean
}

export function ProgressBar({ value, color = '#818CF8', label, showPercent }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value))

  return (
    <div className="w-full">
      {(label || showPercent) && (
        <div className="flex justify-between items-center mb-1">
          {label && <span className="text-xs text-white/60">{label}</span>}
          {showPercent && <span className="text-xs text-white/60">{clamped}%</span>}
        </div>
      )}
      <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${clamped}%`, backgroundColor: color }}
        />
      </div>
    </div>
  )
}
