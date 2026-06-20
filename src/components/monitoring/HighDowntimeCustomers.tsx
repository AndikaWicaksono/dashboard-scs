import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { ExternalLink, Clock } from 'lucide-react'
import { cn } from '@/utils/formatters'
import { HIGH_DOWNTIME_CUSTOMERS, STATUS_COLOR } from './_monitoringMetrics'

const DT_CLASS_COLOR: Record<string, string> = {
  Critical: '#DC2626',
  High:     '#F97316',
  Medium:   '#F59E0B',
  Low:      '#22C55E',
}

function DowntimeBar({ minutes, maxMinutes }: { minutes: number, maxMinutes: number }) {
  const pct = maxMinutes > 0 ? (minutes / maxMinutes) * 100 : 0
  const color = minutes > 43200 ? '#DC2626' : minutes > 14400 ? '#F97316' : '#F59E0B'
  return (
    <div className="flex items-center gap-2 flex-1 min-w-0">
      <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
      <span className="text-[10px] text-zinc-500 shrink-0 w-12 text-right">
        {minutes >= 1440 ? `${Math.round(minutes / 60)}h` : `${minutes}m`}
      </span>
    </div>
  )
}

const maxMinutes = HIGH_DOWNTIME_CUSTOMERS[0]?.totalDowntimeMinutes ?? 1

export function HighDowntimeCustomers() {
  const navigate = useNavigate()

  return (
    <div className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="grid grid-cols-[2rem_1fr_1fr_5rem_2rem] gap-3 px-4 py-2.5 border-b border-zinc-800/60 bg-zinc-900/40">
        <span className="text-[10px] text-zinc-600 font-semibold uppercase">#</span>
        <span className="text-[10px] text-zinc-600 font-semibold uppercase">Customer</span>
        <span className="text-[10px] text-zinc-600 font-semibold uppercase">Downtime Bar</span>
        <span className="text-[10px] text-zinc-600 font-semibold uppercase text-right">Avg/Ticket</span>
        <span />
      </div>

      <div className="divide-y divide-zinc-800/40 max-h-[480px] overflow-y-auto">
        {HIGH_DOWNTIME_CUSTOMERS.map((c, idx) => {
          const statusColor = STATUS_COLOR[c.monitoringStatus]
          const dtColor     = DT_CLASS_COLOR[c.downtimeClass]
          const avgH        = c.avgDowntimeMinutes != null ? (c.avgDowntimeMinutes / 60).toFixed(1) : '—'

          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.04 }}
              onClick={() => c.customerId && navigate(`/customer-analytics/overview?id=${c.customerId}`)}
              className={cn(
                'grid grid-cols-[2rem_1fr_1fr_5rem_2rem] gap-3 px-4 py-3 items-center transition-colors',
                c.customerId ? 'cursor-pointer hover:bg-zinc-800/40' : 'cursor-default'
              )}
            >
              <span className="text-xs font-bold text-zinc-700 text-right">{idx + 1}</span>

              {/* Name */}
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-semibold text-white truncate">{c.customerName}</p>
                  {!c.isInCRM && <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-700/60 text-zinc-500 shrink-0">NOT IN CRM</span>}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full" style={{ background: `${dtColor}18`, color: dtColor }}>
                    {c.downtimeClass}
                  </span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full font-semibold" style={{ background: `${statusColor}18`, color: statusColor }}>
                    {c.monitoringStatus}
                  </span>
                  <span className="text-[9px] text-zinc-600">{c.complaintCount} tickets</span>
                </div>
              </div>

              {/* Bar */}
              <DowntimeBar minutes={c.totalDowntimeMinutes} maxMinutes={maxMinutes} />

              {/* Avg per ticket */}
              <div className="text-right">
                <p className="text-xs font-semibold text-orange-300">{avgH}h</p>
                <p className="text-[9px] text-zinc-600">avg/ticket</p>
              </div>

              {c.customerId
                ? <ExternalLink size={13} className="text-zinc-600 hover:text-purple-400" />
                : <span />
              }
            </motion.div>
          )
        })}
      </div>

      {/* Footer */}
      <div className="px-4 py-2.5 border-t border-zinc-800/60 bg-zinc-900/30 flex items-center gap-2">
        <Clock size={13} className="text-orange-400 shrink-0" />
        <p className="text-[10px] text-zinc-500">
          Showing top {HIGH_DOWNTIME_CUSTOMERS.length} high-downtime customers · Total: {Math.round(HIGH_DOWNTIME_CUSTOMERS.reduce((s,c)=>s+c.totalDowntimeMinutes,0)/60).toLocaleString()}h accumulated downtime
        </p>
      </div>
    </div>
  )
}
