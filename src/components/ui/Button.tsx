import { type ReactNode, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/utils/formatters'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  icon?: ReactNode
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_16px_rgba(147,51,234,0.35)] hover:shadow-[0_0_24px_rgba(147,51,234,0.5)]',
  secondary: 'bg-pink-600 hover:bg-pink-500 text-white shadow-[0_0_16px_rgba(236,72,153,0.35)] hover:shadow-[0_0_24px_rgba(236,72,153,0.5)]',
  ghost: 'hover:bg-zinc-800 text-zinc-300 hover:text-white',
  outline: 'border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white hover:bg-zinc-800/50',
  danger: 'bg-red-600 hover:bg-red-500 text-white',
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-7 px-3 text-xs rounded-md gap-1.5',
  md: 'h-9 px-4 text-sm rounded-lg gap-2',
  lg: 'h-11 px-6 text-sm rounded-lg gap-2',
  icon: 'size-9 rounded-lg',
}

export function Button({ children, variant = 'ghost', size = 'md', loading, icon, className, disabled, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/50 disabled:opacity-50 disabled:pointer-events-none',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="size-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        icon
      )}
      {children}
    </button>
  )
}
