import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { ExternalLink, Globe, Wifi } from 'lucide-react'
import { cn, formatCurrency } from '@/utils/formatters'
import { IPLC_CUSTOMERS, IEPL_CUSTOMERS, STATUS_COLOR } from './_monitoringMetrics'
import { COLORS } from '@/constants/colors'
import type { CustomerMonitoring } from '@/types'

function ServiceCard({ c, idx, accentColor }: { c: CustomerMonitoring; idx: number; accentColor: string }) {
  const navigate = useNavigate()
  const statusColor = STATUS_COLOR[c.monitoringStatus]
  const dtH = Math.round(c.totalDowntimeMinutes / 60)
  const avgH = c.avgDowntimeMinutes != null ? (c.avgDowntimeMinutes / 60).toFixed(1) : '—'

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.06 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      onClick={() => c.customerId && navigate(`/customer-analytics/overview?id=${c.customerId}`)}
      className={cn(
        'bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-4 group transition-colors relative overflow-hidden',
        c.customerId ? 'cursor-pointer hover:border-zinc-700/80' : 'cursor-default'
      )}
    >
      {/* Accent line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-xl opacity-60" style={{ background: accentColor }} />

      {/* Score pill */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <p className="text-sm font-semibold text-white truncate pr-2">{c.customerName}</p>
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            {!c.isInCRM && <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-700/60 text-zinc-500">NOT IN CRM</span>}
            <span className="text-[9px] px-1.5 py-0.5 rounded-full font-semibold" style={{ background: `${statusColor}18`, color: statusColor }}>
              {c.monitoringStatus}
            </span>
          </div>
        </div>
        <div
          className="size-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
          style={{ background: `${accentColor}18`, color: accentColor }}
        >
          {c.monitoringScore}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2">
        <div className="text-center">
          <p className="text-sm font-bold text-white">{c.complaintCount}</p>
          <p className="text-[9px] text-zinc-600">tickets</p>
        </div>
        <div className="text-center">
          <p className="text-sm font-bold text-orange-400">{dtH}h</p>
          <p className="text-[9px] text-zinc-600">total DT</p>
        </div>
        <div className="text-center">
          <p className="text-sm font-bold text-zinc-300">{avgH}h</p>
          <p className="text-[9px] text-zinc-600">avg/ticket</p>
        </div>
      </div>

      {/* Revenue */}
      {c.totalRevenue2026 > 0 && (
        <div className="mt-3 pt-3 border-t border-zinc-800/60 flex items-center justify-between">
          <span className="text-[10px] text-zinc-500">2026 YTD Revenue</span>
          <span className="text-xs font-semibold text-zinc-200">{formatCurrency(c.totalRevenue2026, true)}</span>
        </div>
      )}

      {c.customerId && (
        <ExternalLink size={12} className="absolute bottom-3 right-3 text-zinc-700 group-hover:text-purple-400 transition-colors" />
      )}
    </motion.div>
  )
}

// ─── Panel wrapper ─────────────────────────────────────────────────────────────

function ServicePanel({
  title,
  subtitle,
  icon: Icon,
  color,
  customers,
}: {
  title: string
  subtitle: string
  icon: typeof Wifi
  color: string
  customers: CustomerMonitoring[]
}) {
  return (
    <div className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-800/60">
        <div className="size-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${color}18` }}>
          <Icon size={15} style={{ color }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-white">{title}</p>
            <span className="text-[10px] px-2 py-0.5 rounded-full font-bold" style={{ background: `${color}18`, color }}>
              {customers.length}
            </span>
          </div>
          <p className="text-[10px] text-zinc-500">{subtitle}</p>
        </div>
      </div>
      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {customers.length > 0
          ? customers.map((c, i) => <ServiceCard key={c.id} c={c} idx={i} accentColor={color} />)
          : <p className="text-sm text-zinc-600 col-span-full py-6 text-center">No customers in this category</p>
        }
      </div>
    </div>
  )
}

// ─── Main export ───────────────────────────────────────────────────────────────

export function IPLCIEPLCustomers() {
  return (
    <div className="space-y-4">
      <ServicePanel
        title="IPLC Customers"
        subtitle="International Private Leased Circuit · High-SLA · High-priority monitoring"
        icon={Globe}
        color={COLORS.secondary}
        customers={IPLC_CUSTOMERS}
      />
      <ServicePanel
        title="IEPL Customers"
        subtitle="International Ethernet Private Line · Carrier-grade SLA"
        icon={Wifi}
        color="#06B6D4"
        customers={IEPL_CUSTOMERS}
      />
    </div>
  )
}
