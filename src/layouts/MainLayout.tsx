import { Outlet } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { Sidebar } from '@/components/layout/Sidebar'
import { Navbar } from '@/components/layout/Navbar'
import { useSidebar } from '@/hooks/useSidebar'

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  enter: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
}

export function MainLayout() {
  const sidebar = useSidebar()
  const location = useLocation()

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0F0F23]">
      <Sidebar sidebar={sidebar} />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Navbar sidebar={sidebar} />

        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              variants={pageVariants}
              initial="initial"
              animate="enter"
              exit="exit"
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
