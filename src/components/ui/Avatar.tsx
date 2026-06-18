import { cn } from '@/utils/formatters'

interface AvatarProps {
  name: string
  src?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizeMap = {
  sm: 'size-7 text-xs',
  md: 'size-9 text-sm',
  lg: 'size-11 text-base',
  xl: 'size-14 text-lg',
}

const GRADIENT_PAIRS = [
  ['#9333EA', '#EC4899'],
  ['#3B82F6', '#9333EA'],
  ['#22C55E', '#3B82F6'],
  ['#F59E0B', '#EF4444'],
  ['#EC4899', '#F59E0B'],
  ['#06B6D4', '#3B82F6'],
]

function getGradient(name: string) {
  const index = name.charCodeAt(0) % GRADIENT_PAIRS.length
  const [from, to] = GRADIENT_PAIRS[index]
  return `linear-gradient(135deg, ${from}, ${to})`
}

function getInitials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
}

export function Avatar({ name, src, size = 'md', className }: AvatarProps) {
  return (
    <div
      className={cn('rounded-full flex items-center justify-center font-semibold text-white flex-shrink-0 overflow-hidden', sizeMap[size], className)}
      style={{ background: src ? undefined : getGradient(name) }}
    >
      {src ? (
        <img src={src} alt={name} className="size-full object-cover" />
      ) : (
        getInitials(name)
      )}
    </div>
  )
}
