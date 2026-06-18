import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Trophy, TrendingDown, AlertCircle } from 'lucide-react'
import type { RiskLevel } from '@/types'
import { customers, contracts, industryMap } from '@/data'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

const NOW = new Date('2026-06-17')

function nearestExpiry(customerId: string): number | null {
  const expiring = contracts.filter(c => {
    if (c.customerId !== customerId) return false
    if (c.status === 'Terminated' || c.status === 'Autorenewed' || c.status === 'Expired') return false
    if (!c.endDate || c.endDate === 'Autorenewed') return false
    const d = Math.ceil((new Date(c.endDate).getTime() - NOW.getTime()) / 86400000)
    return d > 0 && d <= 365
  }).map(c => Math.ceil((new Date(c.endDate as string).getTime() - NOW.getTime()) / 86400000))
  return expiring.length > 0 ? Math.min(...expiring) : null
}

function mrcAtRisk(customerId: string): number {
  return contracts
    .filter(c => {
      if (c.customerId !== customerId) return false
      if (c.status === 'Terminated' || c.status === 'Autorenewed' || c.status === 'Expired') return false
      if (!c.endDate || c.endDate === 'Autorenewed') return false
      const d = Math.ceil((new Date(c.endDate).getTime() - NOW.getTime()) / 86400000)
      return d > 0 && d <= 90
    })
    .reduce((s, c) => s + (c.mrc ?? 0), 0)
}

const RISK_COLOR: Record<RiskLevel, string> = {
  Low: COLORS.success,
  Medium: COLORS.warning,
  High: '#F97316',
  Critical: COLORS.danger,
}

type PriorityTier = 'P1' | 'P2' | 'P3' | 'Std'

function tierStyle(score: number): { tier: PriorityTier; color: string; bg: string } {
  if (score >= 70) return { tier: 'P1', color: COLORS.danger, bg: 'bg-red-500/15' }
  if (score >= 50) return { tier: 'P2', color: '#F97316', bg: 'bg-orange-500/15' }
  if (score >= 30) return { tier: 'P3', color: COLORS.warning, bg: 'bg-amber-500/15' }
  return { tier: 'Std', color: COLORS.primary, bg: 'bg-purple-500/10' }
}

export function RenewalPriorityTable() {
  const [showAll, setShowAll] = useState(false)

  const ranked = useMemo(() => {
    const maxRev = Math.max(...customers.map(c => c.totalRevenue2026), 1)

    return customers
      .map(c => {
        const revScore = (c.totalRevenue2026 / maxRev) * 100
        const days = nearestExpiry(c.id)
        const expiryScore = days === null ? 0
          : days <= 30 ? 100
          : days <= 60 ? 80
          : days <= 90 ? 60
          : days <= 180 ? 35
          : 15
        const healthUrgency = 100 - c.healthScore
        const priorityScore = Math.round(0.40 * revScore + 0.35 * expiryScore + 0.25 * healthUrgency)
        const mrc = mrcAtRisk(c.id)
        const industry = industryMap.get(c.industryId)
        return { customer: c, days, priorityScore, mrc, industry }
      })
      .sort((a, b) => b.priorityScore - a.priorityScore)
  }, [])

  const displayed = showAll ? ranked : ranked.slice(0, 15)

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Trophy size={14} className="text-amber-400" />
            Renewal Priority Engine
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Score = 40% Revenue + 35% Expiry Urgency + 25% Health Risk
          </p>
        </div>
        <div className="flex gap-2 text-[10px]">
          {(['P1', 'P2', 'P3'] as PriorityTier[]).map(p => {
            const colors = { P1: COLORS.danger, P2: '#F97316', P3: COLORS.warning }
            return (
              <span key={p} className="px-2 py-0.5 rounded font-bold" style={{ background: `${colors[p as keyof typeof colors]}20`, color: colors[p as keyof typeof colors] }}>
                {p}
              </span>
            )
          })}
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[780px]">
          {/* Header */}
          <div className="grid grid-cols-[0.5fr_2.5fr_1.2fr_1.2fr_0.9fr_0.9fr_0.9fr] gap-2 px-5 py-2 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider border-b border-zinc-800/60">
            <div>Rank</div>
            <div>Customer</div>
            <div>Revenue YTD</div>
            <div>MRC at Risk</div>
            <div>Days Left</div>
            <div>Health</div>
            <div>Priority</div>
          </div>

          <div className="divide-y divide-zinc-800/40">
            {displayed.map(({ customer, days, priorityScore, mrc }, i) => {
              const ts = tierStyle(priorityScore)
              return (
                <motion.div
                  key={customer.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.02 }}
                  className="grid grid-cols-[0.5fr_2.5fr_1.2fr_1.2fr_0.9fr_0.9fr_0.9fr] gap-2 items-center px-5 py-3 hover:bg-zinc-800/30 transition-colors"
                >
                  <div>
                    <span className="text-xs font-bold text-zinc-500">#{i + 1}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white truncate">{customer.name}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span
                        className="text-[9px] font-semibold px-1.5 py-0.5 rounded"
                        style={{ background: `${RISK_COLOR[customer.riskLevel]}15`, color: RISK_COLOR[customer.riskLevel] }}
                      >
                        {customer.riskLevel}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">{formatCurrency(customer.totalRevenue2026, true)}</p>
                  </div>
                  <div>
                    <p className={cn('text-xs font-semibold', mrc > 0 ? 'text-red-400' : 'text-zinc-500')}>
                      {mrc > 0 ? formatCurrency(mrc, true) + '/mo' : '—'}
                    </p>
                  </div>
                  <div>
                    {days !== null ? (
                      <span className={cn('text-xs font-bold px-2 py-0.5 rounded-lg',
                        days <= 30 ? 'bg-red-500/15 text-red-400' :
                        days <= 60 ? 'bg-orange-500/15 text-orange-400' :
                        days <= 90 ? 'bg-amber-500/15 text-amber-400' :
                        'bg-purple-500/10 text-purple-400'
                      )}>
                        {days}d
                      </span>
                    ) : (
                      <span className="text-xs text-zinc-500">Auto</span>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${customer.healthScore}%`,
                            background: customer.healthScore >= 60 ? COLORS.success : customer.healthScore >= 40 ? COLORS.warning : COLORS.danger,
                          }}
                        />
                      </div>
                      <span className="text-[10px] text-zinc-400 w-7 text-right">{customer.healthScore}</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded', ts.bg)} style={{ color: ts.color }}>
                        {ts.tier}
                      </span>
                      <span className="text-xs font-bold text-white">{priorityScore}</span>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>

      {!showAll && ranked.length > 15 && (
        <div className="px-5 py-3 border-t border-zinc-800/60 text-center">
          <button
            onClick={() => setShowAll(true)}
            className="text-xs text-purple-400 hover:text-purple-300 font-medium"
          >
            Show all {ranked.length} customers
          </button>
        </div>
      )}
      {showAll && (
        <div className="px-5 py-3 border-t border-zinc-800/60 text-center">
          <button
            onClick={() => setShowAll(false)}
            className="text-xs text-zinc-500 hover:text-zinc-300 font-medium"
          >
            Show less
          </button>
        </div>
      )}
    </motion.div>
  )
}
