import { motion } from 'framer-motion'
import { type ReactNode } from 'react'
import { Construction, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui'
import { Button } from '@/components/ui'
import { PageContainer } from './PageContainer'

interface ComingSoonProps {
  title: string
  description?: string
  icon?: ReactNode
  features?: string[]
}

export function ComingSoon({ title, description, icon, features }: ComingSoonProps) {
  const navigate = useNavigate()

  return (
    <PageContainer>
      <div className="flex items-center gap-2 mb-2">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={14} />
          Back
        </Button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center justify-center py-20 text-center"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="relative mb-8"
        >
          <div className="size-24 rounded-3xl bg-gradient-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-4">
            {icon ?? <Construction size={36} />}
          </div>
          <div className="absolute -inset-3 rounded-3xl bg-purple-500/5 blur-xl" />
        </motion.div>

        <Badge variant="primary" size="md" className="mb-4">Phase 2 Feature</Badge>

        <h2 className="text-2xl font-bold text-white mb-3">{title}</h2>
        <p className="text-sm text-zinc-500 max-w-sm mb-8">
          {description ?? 'This module is currently under development and will be available in Phase 2 of the SCS CRM Analytics platform.'}
        </p>

        {features && features.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full text-left"
          >
            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">Planned Features</p>
            <ul className="space-y-2">
              {features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-zinc-400">
                  <span className="size-1.5 rounded-full bg-purple-500 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </motion.div>
    </PageContainer>
  )
}
