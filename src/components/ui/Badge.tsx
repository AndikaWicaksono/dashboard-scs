import { type ReactNode } from 'react'
import { cn } from '@/utils/formatters'

type BadgeVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'accent' | 'neutral'
type BadgeSize = 'sm' | 'md'

interface BadgeProps {
  children: ReactNode
  variant?: BadgeVariant
  size?: BadgeSize
  className?: string
  dot?: boolean
}

const variantStyles: Record<BadgeVariant, string> = {
  primary: 'bg-purple-500/15 text-purple-400 border border-purple-500/25',
  secondary: 'bg-pink-500/15 text-pink-400 border border-pink-500/25',
  success: 'bg-green-500/15 text-green-400 border border-green-500/25',
  warning: 'bg-amber-500/15 text-amber-400 border border-amber-500/25',
  danger: 'bg-red-500/15 text-red-400 border border-red-500/25',
  accent: 'bg-violet-400/15 text-violet-300 border border-violet-400/25',
  neutral: 'bg-zinc-700/50 text-zinc-400 border border-zinc-600/25',
}

const dotColors: Record<BadgeVariant, string> = {
  primary: 'bg-purple-400',
  secondary: 'bg-pink-400',
  success: 'bg-green-400',
  warning: 'bg-amber-400',
  danger: 'bg-red-400',
  accent: 'bg-violet-300',
  neutral: 'bg-zinc-400',
}

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-[10px] font-semibold',
  md: 'px-2.5 py-1 text-xs font-semibold',
}

export function Badge({ children, variant = 'neutral', size = 'md', className, dot = false }: BadgeProps) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full', variantStyles[variant], sizeStyles[size], className)}>
      {dot && <span className={cn('size-1.5 rounded-full', dotColors[variant])} />}
      {children}
    </span>
  )
}
