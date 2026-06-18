import { type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { cn } from '@/utils/formatters'

interface KpiCardProps {
  title: string
  value: string | number
  change?: number
  changeLabel?: string
  icon: ReactNode
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'accent'
  index?: number
  subtitle?: string
  isNegativeGood?: boolean
}

const colorMap = {
  primary: {
    iconBg: 'bg-purple-500/15',
    iconColor: 'text-purple-400',
    glow: 'hover:shadow-[0_0_32px_rgba(147,51,234,0.2)]',
    accent: 'bg-purple-500',
  },
  secondary: {
    iconBg: 'bg-pink-500/15',
    iconColor: 'text-pink-400',
    glow: 'hover:shadow-[0_0_32px_rgba(236,72,153,0.2)]',
    accent: 'bg-pink-500',
  },
  success: {
    iconBg: 'bg-green-500/15',
    iconColor: 'text-green-400',
    glow: 'hover:shadow-[0_0_32px_rgba(34,197,94,0.2)]',
    accent: 'bg-green-500',
  },
  warning: {
    iconBg: 'bg-amber-500/15',
    iconColor: 'text-amber-400',
    glow: 'hover:shadow-[0_0_32px_rgba(245,158,11,0.2)]',
    accent: 'bg-amber-500',
  },
  danger: {
    iconBg: 'bg-red-500/15',
    iconColor: 'text-red-400',
    glow: 'hover:shadow-[0_0_32px_rgba(239,68,68,0.2)]',
    accent: 'bg-red-500',
  },
  accent: {
    iconBg: 'bg-violet-400/15',
    iconColor: 'text-violet-300',
    glow: 'hover:shadow-[0_0_32px_rgba(192,132,252,0.2)]',
    accent: 'bg-violet-400',
  },
}

export function KpiCard({ title, value, change, changeLabel, icon, color = 'primary', index = 0, subtitle, isNegativeGood = false }: KpiCardProps) {
  const colors = colorMap[color]
  const isPositive = (change ?? 0) > 0
  const isNeutral = change === 0 || change === undefined

  const trendPositive = isNegativeGood ? !isPositive : isPositive
  const trendColor = isNeutral ? 'text-zinc-500' : trendPositive ? 'text-green-400' : 'text-red-400'
  const TrendIcon = isNeutral ? Minus : isPositive ? TrendingUp : TrendingDown

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07, ease: 'easeOut' }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className={cn(
        'relative bg-[#18181B] border border-zinc-800/80 rounded-2xl p-5 cursor-default transition-all duration-300 overflow-hidden group',
        colors.glow
      )}
    >
      {/* Top accent bar */}
      <div className={cn('absolute top-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300', colors.accent)} />

      {/* Background gradient blob */}
      <div className={cn('absolute -top-6 -right-6 size-24 rounded-full opacity-5 blur-2xl transition-opacity duration-300 group-hover:opacity-10', colors.accent)} />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">{title}</p>
          <p className="text-2xl font-bold text-white leading-none mb-1.5 truncate">{value}</p>
          {subtitle && <p className="text-xs text-zinc-500">{subtitle}</p>}
        </div>
        <div className={cn('size-11 rounded-xl flex items-center justify-center flex-shrink-0', colors.iconBg)}>
          <span className={colors.iconColor}>{icon}</span>
        </div>
      </div>

      {change !== undefined && (
        <div className="relative flex items-center gap-1.5 mt-3 pt-3 border-t border-zinc-800/60">
          <div className={cn('flex items-center gap-1', trendColor)}>
            <TrendIcon size={13} />
            <span className="text-xs font-semibold">
              {change > 0 ? '+' : ''}{change.toFixed(1)}%
            </span>
          </div>
          <span className="text-xs text-zinc-600">{changeLabel}</span>
        </div>
      )}
    </motion.div>
  )
}
