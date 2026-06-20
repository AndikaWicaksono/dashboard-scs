import { motion } from 'framer-motion'
import { AlertCircle, Clock, Monitor, Wifi, FileWarning, TrendingDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { MONITORING_KPIS, STATUS_COLOR } from './_monitoringMetrics'
import { COLORS } from '@/constants/colors'

interface KpiProps {
  title: string
  value: string
  sub: string
  icon: ReactNode
  color: string
  index: number
  urgent?: boolean
}

function KpiCard({ title, value, sub, icon, color, index, urgent }: KpiProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="relative bg-[#18181B] border border-zinc-800/80 rounded-2xl p-4 overflow-hidden group cursor-default"
      style={{ boxShadow: urgent ? `0 0 0 1px ${color}30` : undefined }}
    >
      <div
        className="absolute top-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-t-2xl"
        style={{ background: color }}
      />
      <div
        className="absolute -top-6 -right-6 size-20 rounded-full opacity-[0.06] blur-2xl group-hover:opacity-[0.12] transition-opacity"
        style={{ background: color }}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider mb-1.5">{title}</p>
          <p className="text-xl font-bold leading-none mb-1 truncate" style={{ color: urgent ? color : '#fff' }}>{value}</p>
          <p className="text-[10px] text-zinc-600">{sub}</p>
        </div>
        <div className="size-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}18`, color }}>
          {icon}
        </div>
      </div>
    </motion.div>
  )
}

export function MonitoringKPIs() {
  const kpis = MONITORING_KPIS
  const urgent = kpis.alert > 0 || kpis.critical > 0

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      <KpiCard
        index={0}
        title="Monitored Customers"
        value={String(kpis.total)}
        sub={`${kpis.inCRM} in CRM · ${kpis.notInCRM} unlinked`}
        icon={<Monitor size={15} />}
        color={COLORS.primary}
      />
      <KpiCard
        index={1}
        title="Alert Status"
        value={String(kpis.alert)}
        sub="Score ≥51 — immediate action"
        icon={<AlertCircle size={15} />}
        color={STATUS_COLOR.Alert}
        urgent={kpis.alert > 0}
      />
      <KpiCard
        index={2}
        title="Watch Status"
        value={String(kpis.watch)}
        sub="Score 26–50 — active monitoring"
        icon={<Clock size={15} />}
        color={STATUS_COLOR.Watch}
        urgent={false}
      />
      <KpiCard
        index={3}
        title="High Complaint"
        value={String(kpis.highComplaint)}
        sub=">30 tickets Jan–May 2026"
        icon={<FileWarning size={15} />}
        color={COLORS.danger}
        urgent={kpis.highComplaint > 0}
      />
      <KpiCard
        index={4}
        title="High Downtime"
        value={String(kpis.highDowntime)}
        sub={`${kpis.totalDowntimeH.toLocaleString()}h total accumulated`}
        icon={<TrendingDown size={15} />}
        color='#F97316'
        urgent={false}
      />
      <KpiCard
        index={5}
        title="IPLC / IEPL"
        value={`${kpis.iplcCount} / ${kpis.ieplCount}`}
        sub="International service customers"
        icon={<Wifi size={15} />}
        color={COLORS.secondary}
        urgent={false}
      />
    </div>
  )
}
