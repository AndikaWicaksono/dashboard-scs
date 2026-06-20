import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { ExternalLink, AlertCircle } from 'lucide-react'
import { cn, formatCurrency } from '@/utils/formatters'
import { HIGH_COMPLAINT_CUSTOMERS, STATUS_COLOR } from './_monitoringMetrics'
import { COLORS } from '@/constants/colors'

function Sparkline({ data, color }: { data: number[], color: string }) {
  const max = Math.max(...data, 1)
  const W = 52, H = 16
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * W},${H - (v / max) * H}`).join(' ')
  return (
    <svg width={W} height={H} className="overflow-visible">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function HighComplaintCustomers() {
  const navigate = useNavigate()

  if (HIGH_COMPLAINT_CUSTOMERS.length === 0) {
    return (
      <div className="bg-[#18181B] border border-zinc-800/80 rounded-2xl p-8 text-center">
        <p className="text-zinc-500 text-sm">No high complaint customers (threshold: &gt;30 tickets)</p>
      </div>
    )
  }

  return (
    <div className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden">
      {/* Table header */}
      <div className="grid grid-cols-[2rem_1fr_6rem_5rem_5rem_4rem_2rem] gap-3 px-4 py-2.5 border-b border-zinc-800/60 bg-zinc-900/40">
        <span className="text-[10px] text-zinc-600 font-semibold uppercase">#</span>
        <span className="text-[10px] text-zinc-600 font-semibold uppercase">Customer</span>
        <span className="text-[10px] text-zinc-600 font-semibold uppercase text-right">Tickets</span>
        <span className="text-[10px] text-zinc-600 font-semibold uppercase text-right hidden md:block">Downtime</span>
        <span className="text-[10px] text-zinc-600 font-semibold uppercase text-right hidden lg:block">Revenue</span>
        <span className="text-[10px] text-zinc-600 font-semibold uppercase text-center hidden md:block">Trend</span>
        <span />
      </div>

      <div className="divide-y divide-zinc-800/40 max-h-[480px] overflow-y-auto">
        {HIGH_COMPLAINT_CUSTOMERS.map((c, idx) => {
          const color = STATUS_COLOR[c.monitoringStatus]
          const dtH   = Math.round(c.totalDowntimeMinutes / 60)
          const rfoRate = c.complaintCount > 0 ? Math.round((c.rfoCount / c.complaintCount) * 100) : 0

          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => c.customerId && navigate(`/customer-analytics/overview?id=${c.customerId}`)}
              className={cn(
                'grid grid-cols-[2rem_1fr_6rem_5rem_5rem_4rem_2rem] gap-3 px-4 py-3 items-center transition-colors',
                c.customerId ? 'cursor-pointer hover:bg-zinc-800/40' : 'cursor-default'
              )}
            >
              {/* Rank */}
              <span className="text-xs font-bold text-zinc-700 text-right">{idx + 1}</span>

              {/* Name */}
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-semibold text-white truncate">{c.customerName}</p>
                  {!c.isInCRM && <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-700/60 text-zinc-500 shrink-0">NOT IN CRM</span>}
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[9px] text-zinc-500">RFO {rfoRate}%</span>
                  {c.isIPLC && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-pink-500/10 text-pink-400">IPLC</span>}
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full font-semibold" style={{ background: `${color}18`, color }}>
                    {c.monitoringStatus}
                  </span>
                </div>
              </div>

              {/* Tickets */}
              <div className="text-right">
                <p className="text-sm font-bold" style={{ color: COLORS.danger }}>{c.complaintCount}</p>
                <p className="text-[9px] text-zinc-600">tickets</p>
              </div>

              {/* Downtime */}
              <div className="text-right hidden md:block">
                <p className="text-xs font-semibold text-orange-400">{dtH}h</p>
                <p className="text-[9px] text-zinc-600">total</p>
              </div>

              {/* Revenue */}
              <div className="text-right hidden lg:block">
                {c.totalRevenue2026 > 0
                  ? <p className="text-xs font-medium text-zinc-300">{formatCurrency(c.totalRevenue2026, true)}</p>
                  : <p className="text-xs text-zinc-700">—</p>
                }
              </div>

              {/* Trend */}
              <div className="hidden md:flex items-center justify-center">
                <Sparkline data={c.monthlyComplaintTrend} color={color} />
              </div>

              {/* Link */}
              {c.customerId
                ? <ExternalLink size={13} className="text-zinc-600 hover:text-purple-400" />
                : <span />
              }
            </motion.div>
          )
        })}
      </div>

      {/* Footer summary */}
      <div className="px-4 py-2.5 border-t border-zinc-800/60 bg-zinc-900/30 flex items-center gap-4">
        <AlertCircle size={13} className="text-red-400 shrink-0" />
        <p className="text-[10px] text-zinc-500">
          {HIGH_COMPLAINT_CUSTOMERS.length} customers exceed 30-ticket threshold · Highest: {HIGH_COMPLAINT_CUSTOMERS[0]?.complaintCount} tickets ({HIGH_COMPLAINT_CUSTOMERS[0]?.customerName})
        </p>
      </div>
    </div>
  )
}
