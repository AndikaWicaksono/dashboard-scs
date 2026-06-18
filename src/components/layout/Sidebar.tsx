import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { NAV_ITEMS, BOTTOM_NAV_ITEMS } from '@/constants/navigation'
import type { NavItem } from '@/constants/navigation'
import { useSidebar } from '@/hooks/useSidebar'
import { useNavigation } from '@/hooks/useNavigation'
import { Icon } from '@/utils/icons'
import { cn } from '@/utils/formatters'
import { Badge } from '@/components/ui'
import { Tooltip } from '@/components/ui'

interface SidebarProps {
  sidebar: ReturnType<typeof useSidebar>
}

function NavItemRow({ item, sidebar, depth = 0 }: { item: NavItem; sidebar: ReturnType<typeof useSidebar>; depth?: number }) {
  const navigate = useNavigate()
  const { isActive, isParentActive } = useNavigation()
  const hasChildren = item.children && item.children.length > 0
  const active = hasChildren ? isParentActive(item) : isActive(item.path)
  const expanded = sidebar.expandedItems.has(item.id)

  const handleClick = () => {
    if (hasChildren) {
      sidebar.toggleItem(item.id)
      if (sidebar.isCollapsed) {
        // expand sidebar when clicking a parent in collapsed mode
      }
    } else {
      navigate(item.path)
      if (window.innerWidth < 768) sidebar.toggleMobile()
    }
  }

  const rowContent = (
    <motion.button
      onClick={handleClick}
      whileTap={{ scale: 0.98 }}
      className={cn(
        'w-full flex items-center gap-3 rounded-lg transition-all duration-200 text-left group relative',
        sidebar.isCollapsed && depth === 0 ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5',
        depth > 0 && 'pl-10 py-2',
        active
          ? 'bg-purple-600/20 text-purple-300'
          : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70',
      )}
    >
      {active && !sidebar.isCollapsed && (
        <motion.div
          layoutId="active-indicator"
          className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-purple-500 rounded-r-full"
        />
      )}

      {depth === 0 && (
        <span className={cn('flex-shrink-0', active ? 'text-purple-400' : 'text-zinc-500 group-hover:text-zinc-300')}>
          <Icon name={item.icon} size={18} />
        </span>
      )}

      {depth > 0 && (
        <span className={cn('size-1.5 rounded-full flex-shrink-0', active ? 'bg-purple-400' : 'bg-zinc-600 group-hover:bg-zinc-400')} />
      )}

      <AnimatePresence>
        {!sidebar.isCollapsed && (
          <motion.span
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto' }}
            exit={{ opacity: 0, width: 0 }}
            className={cn('flex-1 text-sm font-medium truncate', active ? 'text-purple-200' : '')}
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>

      {!sidebar.isCollapsed && (
        <>
          {item.badge && (
            <Badge variant="danger" size="sm">{item.badge}</Badge>
          )}
          {hasChildren && (
            <motion.span
              animate={{ rotate: expanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
              className="flex-shrink-0 text-zinc-600"
            >
              <ChevronDown size={14} />
            </motion.span>
          )}
        </>
      )}
    </motion.button>
  )

  return (
    <div>
      {sidebar.isCollapsed && depth === 0 ? (
        <Tooltip content={item.label} side="right">
          {rowContent}
        </Tooltip>
      ) : rowContent}

      {hasChildren && !sidebar.isCollapsed && (
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="mt-0.5 space-y-0.5">
                {item.children!.map((child) => (
                  <NavItemRow key={child.id} item={child} sidebar={sidebar} depth={depth + 1} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  )
}

export function Sidebar({ sidebar }: SidebarProps) {
  // Auto-expand active parent on mount
  const { isParentActive } = useNavigation()
  useEffect(() => {
    NAV_ITEMS.forEach((item) => {
      if (item.children && isParentActive(item)) sidebar.expandItem(item.id)
    })
    BOTTOM_NAV_ITEMS.forEach((item) => {
      if (item.children && isParentActive(item)) sidebar.expandItem(item.id)
    })
  }, [])

  const sidebarWidth = sidebar.isCollapsed ? 68 : 280

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebar.isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            onClick={sidebar.toggleMobile}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        animate={{ width: sidebarWidth }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className={cn(
          'fixed md:relative z-50 md:z-auto inset-y-0 left-0 flex flex-col h-full bg-[#111118] border-r border-zinc-800/80',
          'md:translate-x-0',
          sidebar.isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        )}
        style={{ width: sidebarWidth, minWidth: sidebarWidth, maxWidth: sidebarWidth }}
      >
        {/* Logo */}
        <div className={cn('flex items-center h-16 px-4 border-b border-zinc-800/80 flex-shrink-0', sidebar.isCollapsed && 'justify-center px-2')}>
          <motion.div
            className="flex items-center gap-3"
            animate={{ justifyContent: sidebar.isCollapsed ? 'center' : 'flex-start' }}
          >
            <div className="size-9 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center flex-shrink-0 shadow-[0_0_16px_rgba(147,51,234,0.4)]">
              <span className="text-white font-black text-sm">PG</span>
            </div>
            <AnimatePresence>
              {!sidebar.isCollapsed && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex flex-col"
                >
                  <span className="text-sm font-bold text-white leading-tight">PGNCOM</span>
                  <span className="text-[10px] text-zinc-500 font-medium">SCS CRM Analytics</span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Mobile close */}
          {sidebar.isMobileOpen && !sidebar.isCollapsed && (
            <button onClick={sidebar.toggleMobile} className="ml-auto text-zinc-500 hover:text-zinc-300 md:hidden">
              <X size={18} />
            </button>
          )}
        </div>

        {/* Nav */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2 space-y-0.5 no-scrollbar">
          {NAV_ITEMS.map((item) => (
            <NavItemRow key={item.id} item={item} sidebar={sidebar} />
          ))}
        </div>

        {/* Bottom nav */}
        <div className="py-3 px-2 border-t border-zinc-800/80 space-y-0.5 flex-shrink-0">
          {BOTTOM_NAV_ITEMS.map((item) => (
            <NavItemRow key={item.id} item={item} sidebar={sidebar} />
          ))}

          {/* Collapse toggle - desktop only */}
          <Tooltip content={sidebar.isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'} side="right">
            <button
              onClick={sidebar.toggleCollapsed}
              className="hidden md:flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/70 transition-all duration-200"
            >
              <span className="flex-shrink-0">
                {sidebar.isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
              </span>
              <AnimatePresence>
                {!sidebar.isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-sm font-medium"
                  >
                    Collapse
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </Tooltip>
        </div>
      </motion.aside>
    </>
  )
}
