import { motion } from 'framer-motion'
import { Layers } from 'lucide-react'
import { AM_METRICS } from './_amMetrics'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

const DIV_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  'div-eam': { bg: 'bg-blue-500/10', text: 'text-blue-400', label: 'EAM' },
  'div-gsam': { bg: 'bg-purple-500/10', text: 'text-purple-400', label: 'GSAM' },
}

export function PortfolioIntelligence() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Layers size={14} className="text-purple-400" />
          <p className="text-sm font-semibold text-white">Portfolio Intelligence</p>
        </div>
        <p className="text-xs text-zinc-500">Per-AM customer portfolio breakdown</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {AM_METRICS.map((am, i) => {
          const ds = DIV_STYLE[am.divisionId] ?? { bg: 'bg-zinc-800', text: 'text-zinc-400', label: '—' }
          const healthColor = am.avgHealth >= 70 ? COLORS.success : am.avgHealth >= 50 ? COLORS.warning : COLORS.danger
          const riskPct = am.customerCount > 0 ? ((am.criticalCount + am.highRiskCount) / am.customerCount) * 100 : 0

          return (
            <motion.div
              key={am.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
              whileHover={{ y: -2 }}
              className="bg-[#18181B] border border-zinc-800/80 rounded-2xl p-5 hover:border-zinc-700/60 transition-all"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="size-9 rounded-xl bg-gradient-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/20 flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-purple-300">{am.code.slice(0, 2).toUpperCase()}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white leading-tight">{am.name}</p>
                    <span className={cn('text-[9px] font-bold px-1.5 py-0.5 rounded mt-0.5 inline-block', ds.bg, ds.text)}>{ds.label}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-bold text-white">{formatCurrency(am.totalRevenue2026, true)}</p>
                  <p className="text-[10px] text-zinc-500">{am.revShare.toFixed(1)}% share</p>
                </div>
              </div>

              {/* Stats grid */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                <div className="bg-zinc-900/60 rounded-xl p-2.5 text-center">
                  <p className="text-sm font-bold text-white">{am.customerCount}</p>
                  <p className="text-[10px] text-zinc-500">customers</p>
                </div>
                <div className="bg-zinc-900/60 rounded-xl p-2.5 text-center">
                  <p className="text-sm font-bold" style={{ color: healthColor }}>{am.avgHealth}</p>
                  <p className="text-[10px] text-zinc-500">avg health</p>
                </div>
                <div className="bg-zinc-900/60 rounded-xl p-2.5 text-center">
                  <p className="text-sm font-bold" style={{ color: (am.criticalCount + am.highRiskCount) > 0 ? COLORS.danger : COLORS.success }}>
                    {am.criticalCount + am.highRiskCount}
                  </p>
                  <p className="text-[10px] text-zinc-500">at risk</p>
                </div>
              </div>

              {/* Risk exposure bar */}
              <div className="mb-4">
                <div className="flex justify-between text-[10px] text-zinc-500 mb-1">
                  <span>Risk Exposure</span>
                  <span>{riskPct.toFixed(0)}% of portfolio</span>
                </div>
                <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${riskPct}%` }}
                    transition={{ duration: 0.6, delay: 0.2 + i * 0.05 }}
                    className="h-full rounded-full"
                    style={{ background: riskPct >= 50 ? COLORS.danger : riskPct >= 25 ? COLORS.warning : COLORS.success }}
                  />
                </div>
              </div>

              {/* Health distribution mini bars */}
              <div className="mb-4">
                <p className="text-[10px] text-zinc-600 mb-1.5">Health Distribution</p>
                <div className="flex h-2 rounded-full overflow-hidden gap-0.5">
                  {am.excellentCount > 0 && (
                    <div className="h-full rounded-full" style={{ flex: am.excellentCount, background: COLORS.success }} />
                  )}
                  {am.goodCount > 0 && (
                    <div className="h-full rounded-full" style={{ flex: am.goodCount, background: '#3B82F6' }} />
                  )}
                  {am.warningCount > 0 && (
                    <div className="h-full rounded-full" style={{ flex: am.warningCount, background: COLORS.warning }} />
                  )}
                  {am.criticalHealthCount > 0 && (
                    <div className="h-full rounded-full" style={{ flex: am.criticalHealthCount, background: COLORS.danger }} />
                  )}
                </div>
                <div className="flex gap-3 mt-1.5">
                  {[
                    { label: 'Excellent', count: am.excellentCount, color: COLORS.success },
                    { label: 'Good', count: am.goodCount, color: '#3B82F6' },
                    { label: 'Warning', count: am.warningCount, color: COLORS.warning },
                    { label: 'Critical', count: am.criticalHealthCount, color: COLORS.danger },
                  ].filter(b => b.count > 0).map(b => (
                    <span key={b.label} className="text-[9px] text-zinc-500">
                      <span style={{ color: b.color }}>{b.count}</span> {b.label.slice(0, 3)}
                    </span>
                  ))}
                </div>
              </div>

              {/* Top industries */}
              {am.topIndustries.length > 0 && (
                <div>
                  <p className="text-[10px] text-zinc-600 mb-1.5">Top Industries</p>
                  <div className="flex flex-wrap gap-1.5">
                    {am.topIndustries.map(ind => (
                      <span key={ind.name} className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800/80 text-zinc-400">
                        {ind.name} <span className="text-zinc-600">({ind.count})</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
