import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { ExternalLink, Network, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react'
import { cn } from '@/utils/formatters'
import { SERVICE_GROUPS, STATUS_COLOR } from './_monitoringMetrics'
import { COLORS } from '@/constants/colors'

const SVC_COLOR: Record<string, string> = {
  DPLC:       COLORS.primary,
  IPLC:       COLORS.secondary,
  'IP Transit': '#3B82F6',
  Mixed:      '#F59E0B',
  Access:     '#22C55E',
  IEPL:       '#06B6D4',
  Wireless:   '#A855F7',
  Other:      '#71717A',
}

export function SimilarServiceCustomers() {
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState<string | null>(SERVICE_GROUPS[0]?.category ?? null)

  if (SERVICE_GROUPS.length === 0) {
    return (
      <div className="bg-[#18181B] border border-zinc-800/80 rounded-2xl p-10 text-center">
        <p className="text-sm text-zinc-500">No service groups with multiple complaint customers</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {SERVICE_GROUPS.map((group, gIdx) => {
        const color = SVC_COLOR[group.category] ?? '#71717A'
        const isOpen = expanded === group.category
        const alertCount = group.customers.filter(c => c.monitoringStatus === 'Alert' || c.monitoringStatus === 'Critical').length

        return (
          <motion.div
            key={group.category}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: gIdx * 0.07 }}
            className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
          >
            {/* Group header */}
            <button
              onClick={() => setExpanded(isOpen ? null : group.category)}
              className="w-full flex items-center gap-4 px-4 py-3.5 hover:bg-zinc-800/30 transition-colors text-left"
            >
              {/* Icon */}
              <div className="size-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}18` }}>
                <Network size={15} style={{ color }} />
              </div>

              {/* Name & stats */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-white">{group.category}</p>
                  {alertCount > 0 && (
                    <span className="flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded-full bg-red-500/10 text-red-400 font-semibold">
                      <AlertCircle size={9} /> {alertCount} Alert
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-0.5 text-[10px] text-zinc-500">
                  <span>{group.customers.length} customers</span>
                  <span>{group.totalTickets} total tickets</span>
                  <span>{group.totalDowntimeH.toLocaleString()}h downtime</span>
                </div>
              </div>

              {/* Bar */}
              <div className="hidden md:flex items-center gap-2 shrink-0 w-28">
                <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((group.totalTickets / (SERVICE_GROUPS[0]?.totalTickets ?? 1)) * 100, 100)}%` }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{ background: color }}
                  />
                </div>
                <span className="text-[10px] text-zinc-400 font-semibold w-8 text-right">{group.totalTickets}</span>
              </div>

              {isOpen ? <ChevronUp size={15} className="text-zinc-500 shrink-0" /> : <ChevronDown size={15} className="text-zinc-500 shrink-0" />}
            </button>

            {/* Expanded customer list */}
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-zinc-800/60 divide-y divide-zinc-800/40">
                    {/* Sub-header */}
                    <div className="grid grid-cols-[1fr_6rem_5rem_5rem] gap-3 px-4 py-2 bg-zinc-900/40">
                      <span className="text-[10px] text-zinc-600 font-semibold uppercase">Customer</span>
                      <span className="text-[10px] text-zinc-600 font-semibold uppercase text-right">Tickets</span>
                      <span className="text-[10px] text-zinc-600 font-semibold uppercase text-right hidden md:block">Downtime</span>
                      <span className="text-[10px] text-zinc-600 font-semibold uppercase text-center">Status</span>
                    </div>
                    {group.customers.map((c, cIdx) => {
                      const sc = STATUS_COLOR[c.monitoringStatus]
                      return (
                        <motion.div
                          key={c.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: cIdx * 0.03 }}
                          onClick={() => c.customerId && navigate(`/customer-analytics/overview?id=${c.customerId}`)}
                          className={cn(
                            'grid grid-cols-[1fr_6rem_5rem_5rem] gap-3 px-4 py-2.5 items-center transition-colors',
                            c.customerId ? 'cursor-pointer hover:bg-zinc-800/40' : 'cursor-default'
                          )}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <p className="text-xs font-medium text-zinc-200 truncate">{c.customerName}</p>
                            {!c.isInCRM && <span className="text-[8px] px-1 py-0.5 rounded bg-zinc-700/50 text-zinc-600 shrink-0">NOT IN CRM</span>}
                            {c.customerId && <ExternalLink size={10} className="text-zinc-700 shrink-0" />}
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-semibold text-white">{c.complaintCount}</span>
                          </div>
                          <div className="text-right hidden md:block">
                            <span className="text-xs text-zinc-400">{Math.round(c.totalDowntimeMinutes/60)}h</span>
                          </div>
                          <div className="flex justify-center">
                            <span className="text-[9px] px-1.5 py-0.5 rounded-full font-semibold" style={{ background: `${sc}18`, color: sc }}>
                              {c.monitoringStatus}
                            </span>
                          </div>
                        </motion.div>
                      )
                    })}
                    {/* Shared risk callout */}
                    <div className="px-4 py-2.5 bg-zinc-900/30 flex items-center gap-2">
                      <div className="size-1.5 rounded-full shrink-0" style={{ background: color }} />
                      <p className="text-[10px] text-zinc-600">
                        These {group.customers.length} {group.category} customers share infrastructure segments. A common network fault could affect all simultaneously.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )
      })}
    </div>
  )
}
