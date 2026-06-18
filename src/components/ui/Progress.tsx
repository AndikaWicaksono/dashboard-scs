import { cn } from '@/utils/formatters'

interface ProgressProps {
  value: number
  max?: number
  color?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
  showLabel?: boolean
  animated?: boolean
}

const sizeMap = { sm: 'h-1', md: 'h-1.5', lg: 'h-2.5' }

export function Progress({ value, max = 100, color = '#9333EA', size = 'md', className, showLabel = false, animated = true }: ProgressProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))

  return (
    <div className={cn('w-full', className)}>
      <div className={cn('w-full bg-zinc-800 rounded-full overflow-hidden', sizeMap[size])}>
        <div
          className={cn('h-full rounded-full transition-all duration-700', animated && 'ease-out')}
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      {showLabel && (
        <span className="text-xs text-zinc-500 mt-1">{pct.toFixed(0)}%</span>
      )}
    </div>
  )
}
