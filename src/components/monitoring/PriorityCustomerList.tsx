import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { ExternalLink, AlertTriangle, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import { Badge } from '@/components/ui'
import { cn, formatCurrency } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'
import {
  ALERT_CUSTOMERS, WATCH_CUSTOMERS, GREEN_CUSTOMERS, CRITICAL_CUSTOMERS,
  STATUS_COLOR, STATUS_BG, MONITORING_KPIS,
} from './_monitoringMetrics'
import type { CustomerMonitoring, MonitoringStatus } from '@/types'

// ─── Sparkline ────────────────────────────────────────────────────────────────

function Sparkline({ data, color }: { data: number[], color: string }) {
  if (!data.length) return null
  const max = Math.max(...data, 1)
  const W = 56, H = 18
  const pts = data.map((v, i) =>
    `${(i / (data.length - 1)) * W},${H - (v / max) * H}`
  ).join(' ')
  return (
    <svg width={W} height={H} className="overflow-visible flex-shrink-0">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// ─── Customer Row ─────────────────────────────────────────────────────────────

function CustomerRow({ c, idx }: { c: CustomerMonitoring; idx: number }) {
  const navigate = useNavigate()
  const statusColor = STATUS_COLOR[c.monitoringStatus]
  const dtHours = Math.round(c.totalDowntimeMinutes / 60)

  const handleClick = () => {
    if (c.customerId) navigate(`/customer-analytics/overview?id=${c.customerId}`)
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: idx * 0.04, duration: 0.3 }}
      onClick={handleClick}
      className={cn(
        'flex items-center gap-3 px-4 py-3 border-b border-zinc-800/40 last:border-0 transition-colors',
        c.customerId ? 'cursor-pointer hover:bg-zinc-800/40' : 'cursor-default opacity-80'
      )}
    >
      {/* Rank */}
      <span className="text-xs font-bold text-zinc-700 w-5 shrink-0 text-right">{idx + 1}</span>

      {/* Score badge */}
      <div
        className="size-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0"
        style={{ background: STATUS_BG[c.monitoringStatus], color: statusColor }}
      >
        {c.monitoringScore}
      </div>

      {/* Name block */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-semibold text-white truncate max-w-[220px]">{c.customerName}</p>
          {!c.isInCRM && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-700/60 text-zinc-500 font-medium">NOT IN CRM</span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          {c.hasHighComplaint && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-red-500/10 text-red-400 font-medium">HIGH COMPLAINT</span>}
          {c.hasHighDowntime   && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-orange-500/10 text-orange-400 font-medium">HIGH DT</span>}
          {c.isIPLC            && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-pink-500/10 text-pink-400 font-medium">IPLC</span>}
          {c.hasExpiringContract && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-yellow-500/10 text-yellow-400 font-medium">EXPIRING</span>}
        </div>
      </div>

      {/* Sparkline */}
      <div className="hidden lg:flex items-center">
        <Sparkline data={c.monthlyComplaintTrend} color={statusColor} />
      </div>

      {/* Stats */}
      <div className="hidden md:flex flex-col items-end gap-0.5 shrink-0 min-w-[80px]">
        <span className="text-xs font-semibold text-white">{c.complaintCount} tickets</span>
        <span className="text-[10px] text-zinc-500">{dtHours}h downtime</span>
      </div>

      {/* Revenue */}
      {c.totalRevenue2026 > 0 && (
        <div className="hidden xl:flex flex-col items-end shrink-0 min-w-[80px]">
          <span className="text-xs font-medium text-zinc-300">{formatCurrency(c.totalRevenue2026, true)}</span>
          <span className="text-[10px] text-zinc-600">2026 YTD</span>
        </div>
      )}

      {/* Link icon */}
      {c.customerId && (
        <ExternalLink size={13} className="text-zinc-600 group-hover:text-purple-400 shrink-0" />
      )}
    </motion.div>
  )
}

// ─── Tab definition ───────────────────────────────────────────────────────────

type Tab = MonitoringStatus

const TABS: { id: Tab; label: string; icon: typeof AlertCircle; count: number }[] = [
  { id: 'Alert',  label: 'Alert',  icon: AlertCircle, count: MONITORING_KPIS.alert },
  { id: 'Watch',  label: 'Watch',  icon: Clock,       count: MONITORING_KPIS.watch },
  { id: 'Green',  label: 'Green',  icon: CheckCircle, count: MONITORING_KPIS.green },
  { id: 'Critical', label: 'Critical', icon: AlertTriangle, count: MONITORING_KPIS.critical },
]

const TAB_DATA: Record<Tab, typeof ALERT_CUSTOMERS> = {
  Alert:    ALERT_CUSTOMERS,
  Watch:    WATCH_CUSTOMERS,
  Green:    GREEN_CUSTOMERS,
  Critical: CRITICAL_CUSTOMERS,
}

// ─── Component ────────────────────────────────────────────────────────────────

export function PriorityCustomerList() {
  const [active, setActive] = useState<Tab>('Alert')
  const data = TAB_DATA[active]

  return (
    <div className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden">
      {/* Tab bar */}
      <div className="flex items-center border-b border-zinc-800/80 px-2 pt-2 gap-1">
        {TABS.map(tab => {
          const Icon = tab.icon
          const color = STATUS_COLOR[tab.id]
          const isActive = active === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActive(tab.id)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 rounded-t-lg text-xs font-semibold transition-all duration-200 border-b-2 -mb-px',
                isActive
                  ? 'border-b-2 text-white bg-zinc-800/60'
                  : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/30'
              )}
              style={{ borderBottomColor: isActive ? color : undefined }}
            >
              <Icon size={12} style={{ color: isActive ? color : undefined }} />
              {tab.label}
              <span
                className="text-[10px] px-1.5 py-0.5 rounded-full font-bold"
                style={{
                  background: isActive ? `${color}20` : '#27272A',
                  color: isActive ? color : '#71717A',
                }}
              >
                {tab.count}
              </span>
            </button>
          )
        })}

        <div className="flex-1" />
        <span className="text-[10px] text-zinc-600 pr-3 pb-2">Click row to view Customer 360</span>
      </div>

      {/* Customer rows */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          {data.length === 0 ? (
            <div className="py-12 text-center">
              <CheckCircle size={32} className="text-green-500/40 mx-auto mb-2" />
              <p className="text-sm text-zinc-500">No customers in {active} status</p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-800/0 max-h-[520px] overflow-y-auto">
              {data.map((c, i) => <CustomerRow key={c.id} c={c} idx={i} />)}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
