import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { ExternalLink, FileClock, Calendar, AlertTriangle } from 'lucide-react'
import { cn, formatCurrency } from '@/utils/formatters'
import { EXPIRING_CONTRACT_CUSTOMERS, STATUS_COLOR } from './_monitoringMetrics'
import { customers, contracts } from '@/data'
import { COLORS } from '@/constants/colors'

const NOW = new Date('2026-06-19')

function daysUntil(dateStr: string | null): number | null {
  if (!dateStr || dateStr === 'Autorenewed' || dateStr === 'Kontrak Baru') return null
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return null
  return Math.ceil((d.getTime() - NOW.getTime()) / 86400000)
}

function urgencyColor(days: number | null): string {
  if (days == null) return '#71717A'
  if (days <= 30)  return '#DC2626'
  if (days <= 60)  return '#F97316'
  if (days <= 90)  return '#F59E0B'
  return '#22C55E'
}

export function ExpiringContractCustomers() {
  const navigate = useNavigate()

  if (EXPIRING_CONTRACT_CUSTOMERS.length === 0) {
    return (
      <div className="bg-[#18181B] border border-zinc-800/80 rounded-2xl p-10 text-center">
        <Calendar size={32} className="text-zinc-700 mx-auto mb-2" />
        <p className="text-sm text-zinc-500">No monitored customers with contracts expiring within 90 days</p>
      </div>
    )
  }

  return (
    <div className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-zinc-800/60 flex items-center gap-3">
        <FileClock size={15} className="text-yellow-400" />
        <div>
          <p className="text-sm font-semibold text-white">Monitored Customers with Expiring Contracts</p>
          <p className="text-[10px] text-zinc-500">Customers flagged for both complaint risk AND contract expiry — highest churn vulnerability</p>
        </div>
        <span className="ml-auto text-[10px] px-2 py-1 rounded-full font-bold bg-yellow-500/10 text-yellow-400 shrink-0">
          {EXPIRING_CONTRACT_CUSTOMERS.length} at risk
        </span>
      </div>

      <div className="divide-y divide-zinc-800/40">
        {EXPIRING_CONTRACT_CUSTOMERS.map((mon, idx) => {
          const crmCust = mon.customerId ? customers.find(c => c.id === mon.customerId) : null
          const custContracts = crmCust
            ? contracts.filter(c => c.customerId === crmCust.id && (c.status === 'Active' || c.status === 'Expiring'))
            : []
          const statusColor = STATUS_COLOR[mon.monitoringStatus]
          const nearestExpiry = custContracts
            .map(c => ({ days: daysUntil(c.endDate), contract: c }))
            .filter(x => x.days != null && x.days <= 90)
            .sort((a, b) => (a.days ?? 999) - (b.days ?? 999))

          const expiryEntry = nearestExpiry[0]
          const days = expiryEntry?.days ?? null
          const urg  = urgencyColor(days)

          return (
            <motion.div
              key={mon.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="p-4"
            >
              {/* Customer header */}
              <div className="flex items-start gap-3 mb-4">
                {/* Score */}
                <div
                  className="size-10 rounded-xl flex items-center justify-center text-sm font-bold shrink-0"
                  style={{ background: `${statusColor}18`, color: statusColor }}
                >
                  {mon.monitoringScore}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-bold text-white">{mon.customerName}</p>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full font-semibold" style={{ background: `${statusColor}18`, color: statusColor }}>
                      {mon.monitoringStatus}
                    </span>
                    {days != null && days <= 30 && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-red-500/10 text-red-400 font-semibold flex items-center gap-1">
                        <AlertTriangle size={9} /> URGENT
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-0.5 text-[10px] text-zinc-500">
                    <span>{mon.complaintCount} tickets</span>
                    <span>{Math.round(mon.totalDowntimeMinutes / 60)}h downtime</span>
                    {mon.totalRevenue2026 > 0 && <span>{formatCurrency(mon.totalRevenue2026, true)} 2026 YTD</span>}
                  </div>
                </div>
                {mon.customerId && (
                  <button
                    onClick={() => navigate(`/customer-analytics/overview?id=${mon.customerId}`)}
                    className="flex items-center gap-1 text-[10px] text-purple-400 hover:text-purple-300 shrink-0"
                  >
                    <ExternalLink size={12} /> View 360
                  </button>
                )}
              </div>

              {/* Expiring contracts */}
              {nearestExpiry.length > 0 ? (
                <div className="space-y-2">
                  {nearestExpiry.map(({ days: d, contract: ct }) => (
                    <div key={ct.id} className="flex items-center gap-3 px-3 py-2 bg-zinc-900/50 rounded-xl border border-zinc-800/60">
                      <div className="size-2 rounded-full shrink-0" style={{ background: urgencyColor(d) }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-white truncate">{ct.projectName ?? ct.id}</p>
                        <p className="text-[9px] text-zinc-500">
                          Expires: {ct.endDate}
                          {ct.mrc && <span> · MRC {formatCurrency(ct.mrc, true)}</span>}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-bold" style={{ color: urgencyColor(d) }}>
                          {d === 0 ? 'TODAY' : d != null && d < 0 ? `${Math.abs(d)}d ago` : `${d}d`}
                        </p>
                        <p className="text-[9px] text-zinc-600">remaining</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="px-3 py-2 bg-yellow-500/5 border border-yellow-500/20 rounded-xl">
                  <p className="text-[10px] text-yellow-400/80">Contract expiry data flagged from monitoring. Review in Customer 360 for full contract timeline.</p>
                </div>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* Footer */}
      <div className="px-4 py-2.5 border-t border-zinc-800/60 bg-zinc-900/30 flex items-center gap-2">
        <AlertTriangle size={12} className="text-yellow-400 shrink-0" />
        <p className="text-[10px] text-zinc-500">
          Customers with both high complaint activity and expiring contracts are at highest churn risk — prioritise renewal outreach immediately
        </p>
      </div>
    </div>
  )
}
