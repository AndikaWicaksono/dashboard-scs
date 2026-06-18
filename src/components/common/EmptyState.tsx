import { type ReactNode } from 'react'
import { Construction } from 'lucide-react'
import { cn } from '@/utils/formatters'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-16 text-center', className)}>
      <div className="size-14 rounded-2xl bg-zinc-800/80 flex items-center justify-center mb-4 text-zinc-600">
        {icon ?? <Construction size={24} />}
      </div>
      <h3 className="text-sm font-semibold text-zinc-300 mb-1">{title}</h3>
      {description && <p className="text-xs text-zinc-600 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
