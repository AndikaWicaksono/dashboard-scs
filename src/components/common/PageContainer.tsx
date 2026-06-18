import { type ReactNode } from 'react'
import { cn } from '@/utils/formatters'

interface PageContainerProps {
  children: ReactNode
  className?: string
  title?: string
  subtitle?: string
  action?: ReactNode
}

export function PageContainer({ children, className, title, subtitle, action }: PageContainerProps) {
  return (
    <div className={cn('p-6 space-y-6', className)}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-4">
          <div>
            {title && <h1 className="text-xl font-bold text-white">{title}</h1>}
            {subtitle && <p className="text-sm text-zinc-500 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="flex-shrink-0 flex items-center gap-2">{action}</div>}
        </div>
      )}
      {children}
    </div>
  )
}
