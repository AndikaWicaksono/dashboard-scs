import { type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/utils/formatters'

interface AnalyticsCardProps {
  children: ReactNode
  className?: string
  index?: number
  onClick?: () => void
  hoverable?: boolean
}

export function AnalyticsCard({ children, className, index = 0, onClick, hoverable = false }: AnalyticsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06, ease: 'easeOut' }}
      whileHover={hoverable ? { y: -1 } : undefined}
      onClick={onClick}
      className={cn(
        'bg-[#18181B] border border-zinc-800/80 rounded-xl p-4',
        hoverable && 'cursor-pointer hover:border-zinc-700 hover:bg-[#1F1F28] transition-all duration-200',
        className
      )}
    >
      {children}
    </motion.div>
  )
}
