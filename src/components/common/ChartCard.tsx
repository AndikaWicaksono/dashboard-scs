import { type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { MoreHorizontal, Expand } from 'lucide-react'
import { cn } from '@/utils/formatters'
import { Button } from '@/components/ui'

interface ChartCardProps {
  title: string
  subtitle?: string
  children: ReactNode
  className?: string
  action?: ReactNode
  index?: number
  minHeight?: number
  badge?: ReactNode
}

export function ChartCard({ title, subtitle, children, className, action, index = 0, minHeight = 280, badge }: ChartCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08, ease: 'easeOut' }}
      className={cn('bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden group hover:border-zinc-700/80 transition-colors duration-300', className)}
    >
      <div className="flex items-start justify-between px-5 pt-5 pb-0 gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-white truncate">{title}</h3>
            {badge}
          </div>
          {subtitle && <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          {action}
          <Button variant="ghost" size="icon" className="size-7 opacity-0 group-hover:opacity-100 transition-opacity">
            <MoreHorizontal size={15} />
          </Button>
          <Button variant="ghost" size="icon" className="size-7 opacity-0 group-hover:opacity-100 transition-opacity">
            <Expand size={13} />
          </Button>
        </div>
      </div>
      <div className="p-5 pt-4" style={{ minHeight }}>
        {children}
      </div>
    </motion.div>
  )
}
