import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, Search, Menu, ChevronDown, Check, Settings, LogOut, User, X } from 'lucide-react'
import { useNavigation } from '@/hooks/useNavigation'
import { useSidebar } from '@/hooks/useSidebar'
import { MOCK_NOTIFICATIONS } from '@/data/mockData'
import { Avatar } from '@/components/ui'
import { Badge } from '@/components/ui'
import { Button } from '@/components/ui'
import { cn } from '@/utils/formatters'

interface NavbarProps {
  sidebar: ReturnType<typeof useSidebar>
}

const notifVariantMap = {
  info: 'primary',
  warning: 'warning',
  danger: 'danger',
  success: 'success',
} as const

export function Navbar({ sidebar }: NavbarProps) {
  const { getCurrentPageTitle, getCurrentPageBreadcrumb } = useNavigation()
  const [showNotif, setShowNotif] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const unreadCount = MOCK_NOTIFICATIONS.filter((n) => !n.read).length
  const breadcrumb = getCurrentPageBreadcrumb()

  return (
    <header className="h-16 flex-shrink-0 flex items-center px-4 md:px-6 border-b border-zinc-800/80 bg-[#111118]/95 backdrop-blur-md sticky top-0 z-30 gap-3">
      {/* Mobile menu toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={sidebar.toggleMobile}
      >
        <Menu size={18} />
      </Button>

      {/* Breadcrumb / Title */}
      <div className="flex items-center gap-2 min-w-0">
        {breadcrumb.length > 1 ? (
          <div className="flex items-center gap-1.5 text-sm">
            <span className="text-zinc-500">{breadcrumb[0]}</span>
            <span className="text-zinc-700">/</span>
            <span className="font-semibold text-white truncate">{breadcrumb[breadcrumb.length - 1]}</span>
          </div>
        ) : (
          <h1 className="text-base font-bold text-white truncate">{getCurrentPageTitle()}</h1>
        )}
      </div>

      <div className="flex-1" />

      {/* Search */}
      <div className="hidden md:flex items-center">
        <AnimatePresence>
          {showSearch ? (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="relative"
            >
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search customers, contracts..."
                className="w-full h-9 bg-zinc-800/80 border border-zinc-700 rounded-lg pl-9 pr-9 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/20"
              />
              <button onClick={() => { setShowSearch(false); setSearchQuery('') }} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300">
                <X size={14} />
              </button>
            </motion.div>
          ) : (
            <Button variant="ghost" size="icon" onClick={() => setShowSearch(true)}>
              <Search size={18} />
            </Button>
          )}
        </AnimatePresence>
      </div>

      {/* Notifications */}
      <div className="relative">
        <Button variant="ghost" size="icon" onClick={() => { setShowNotif(!showNotif); setShowProfile(false) }}>
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 size-2 bg-pink-500 rounded-full ring-2 ring-[#111118]" />
          )}
        </Button>

        <AnimatePresence>
          {showNotif && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-2 w-[360px] bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden z-50"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-white">Notifications</span>
                  {unreadCount > 0 && <Badge variant="danger" size="sm">{unreadCount}</Badge>}
                </div>
                <button className="text-xs text-purple-400 hover:text-purple-300">Mark all read</button>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {MOCK_NOTIFICATIONS.map((notif) => (
                  <div key={notif.id} className={cn('px-4 py-3 border-b border-zinc-800/60 hover:bg-zinc-800/50 cursor-pointer transition-colors', !notif.read && 'bg-zinc-800/30')}>
                    <div className="flex items-start gap-3">
                      <Badge variant={notifVariantMap[notif.type]} size="sm" dot>{notif.type}</Badge>
                      <div className="flex-1 min-w-0">
                        <p className={cn('text-xs font-semibold', notif.read ? 'text-zinc-300' : 'text-white')}>{notif.title}</p>
                        <p className="text-xs text-zinc-500 mt-0.5 line-clamp-2">{notif.message}</p>
                        <p className="text-[10px] text-zinc-600 mt-1">{notif.time}</p>
                      </div>
                      {!notif.read && <span className="size-1.5 bg-purple-500 rounded-full flex-shrink-0 mt-1" />}
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2.5 text-center">
                <button className="text-xs text-purple-400 hover:text-purple-300">View all notifications</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Profile */}
      <div className="relative">
        <button
          onClick={() => { setShowProfile(!showProfile); setShowNotif(false) }}
          className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-zinc-800/70 transition-colors"
        >
          <Avatar name="Christy Maramis" size="sm" />
          <div className="hidden md:flex flex-col items-start">
            <span className="text-xs font-semibold text-white leading-tight">Christy Maramis</span>
            <span className="text-[10px] text-zinc-500">Dev Head CRM</span>
          </div>
          <ChevronDown size={14} className="hidden md:block text-zinc-500" />
        </button>

        <AnimatePresence>
          {showProfile && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-2 w-56 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden z-50"
            >
              <div className="px-4 py-3 border-b border-zinc-800">
                <p className="text-sm font-semibold text-white">Christy Maramis</p>
                <p className="text-xs text-zinc-500">andikadwi103@gmail.com</p>
                <Badge variant="primary" size="sm" className="mt-1.5">Dev Head CRM</Badge>
              </div>
              <div className="py-1.5">
                {[
                  { icon: User, label: 'My Profile' },
                  { icon: Settings, label: 'Settings' },
                  { icon: Check, label: 'Theme: Dark' },
                ].map(({ icon: Icon, label }) => (
                  <button key={label} className="w-full flex items-center gap-3 px-4 py-2 text-sm text-zinc-300 hover:text-white hover:bg-zinc-800/70 transition-colors">
                    <Icon size={15} className="text-zinc-500" />
                    {label}
                  </button>
                ))}
              </div>
              <div className="border-t border-zinc-800 py-1.5">
                <button className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-zinc-800/70 transition-colors">
                  <LogOut size={15} />
                  Sign Out
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Click outside handler */}
      {(showNotif || showProfile) && (
        <div className="fixed inset-0 z-40" onClick={() => { setShowNotif(false); setShowProfile(false) }} />
      )}
    </header>
  )
}
