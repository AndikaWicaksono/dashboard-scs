import { motion } from 'framer-motion'
import { ArrowRight, Shuffle } from 'lucide-react'
import { PRODUCT_METRICS, CROSS_SELL_FLOWS, TOTAL_CROSS_SELL_UPLIFT } from './_productMetrics'
import { formatCurrency, cn } from '@/utils/formatters'

const PRIORITY_COLORS: Record<string, { bg: string; text: string }> = {
  High:   { bg: 'bg-red-500/15',    text: 'text-red-400' },
  Medium: { bg: 'bg-amber-500/15',  text: 'text-amber-400' },
  Low:    { bg: 'bg-zinc-700/60',   text: 'text-zinc-400' },
}

// Build matrix: products as rows (from) and columns (to)
const productIds = PRODUCT_METRICS.map(p => p.id)
function getFlow(fromId: string, toId: string) {
  return CROSS_SELL_FLOWS.find(f => f.fromProductId === fromId && f.toProductId === toId) ?? null
}

export function ProductCrossSellMatrix() {
  const maxUplift = CROSS_SELL_FLOWS[0]?.totalUplift ?? 1

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Shuffle size={14} className="text-cyan-400" />
            Cross-Sell Intelligence Matrix
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">Product-to-product upsell flow — count and MRC uplift potential</p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-xs font-bold text-cyan-400">{formatCurrency(TOTAL_CROSS_SELL_UPLIFT, true)}/mo</p>
          <p className="text-[10px] text-zinc-500">total MRC potential</p>
        </div>
      </div>

      {/* Matrix header row */}
      <div className="px-5 pb-4">
        <div className="overflow-x-auto">
          <table className="w-full text-[11px] border-collapse">
            <thead>
              <tr>
                <th className="text-left pr-3 py-2 text-zinc-600 font-semibold text-[10px] uppercase tracking-wider w-24">From → To</th>
                {PRODUCT_METRICS.map(p => (
                  <th key={p.id} className="text-center py-2 px-2 font-semibold" style={{ color: p.color }}>
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {productIds.map((fromId, ri) => {
                const fromProd = PRODUCT_METRICS.find(p => p.id === fromId)!
                return (
                  <tr key={fromId} className="border-t border-zinc-800/40">
                    <td className="pr-3 py-2 font-semibold" style={{ color: fromProd.color }}>
                      {fromProd.name}
                    </td>
                    {productIds.map((toId, ci) => {
                      if (fromId === toId) {
                        return (
                          <td key={toId} className="text-center py-2 px-2">
                            <span className="text-zinc-800 text-xs">—</span>
                          </td>
                        )
                      }
                      const flow = getFlow(fromId, toId)
                      if (!flow) {
                        return (
                          <td key={toId} className="text-center py-2 px-2">
                            <span className="text-zinc-800 text-xs">·</span>
                          </td>
                        )
                      }
                      const intensity = maxUplift > 0 ? flow.totalUplift / maxUplift : 0
                      const toProd = PRODUCT_METRICS.find(p => p.id === toId)!
                      return (
                        <motion.td
                          key={toId}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: (ri * productIds.length + ci) * 0.02 }}
                          className="text-center py-2 px-1"
                        >
                          <div
                            className="rounded-lg px-1.5 py-1 inline-flex flex-col items-center gap-0.5 min-w-[52px] cursor-default"
                            style={{ background: `${toProd.color}${Math.round(intensity * 30).toString(16).padStart(2, '0')}` }}
                            title={`${fromProd.name} → ${toProd.name}: ${flow.count} opportunities, ${formatCurrency(flow.totalUplift, true)}/mo`}
                          >
                            <span className="font-bold text-white text-xs">{flow.count}</span>
                            <span className="text-[9px] text-zinc-400">{formatCurrency(flow.totalUplift, true)}</span>
                          </div>
                        </motion.td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="text-[10px] text-zinc-600 mt-2 italic">Cell = # opportunities · MRC uplift/mo. Darker = higher potential.</p>
      </div>

      {/* Top flows list */}
      <div className="border-t border-zinc-800/60">
        <div className="px-5 py-3">
          <p className="text-xs font-semibold text-zinc-400 mb-3">Top Cross-Sell Flows by Revenue Potential</p>
          <div className="space-y-2">
            {CROSS_SELL_FLOWS.slice(0, 6).map((flow, i) => (
              <motion.div
                key={`${flow.fromProductId}-${flow.toProductId}`}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className="flex items-center gap-3 py-2 px-3 rounded-xl bg-zinc-900/60 hover:bg-zinc-800/40 transition-colors"
              >
                <div className="flex items-center gap-1.5 flex-1 min-w-0">
                  <span className="text-xs font-semibold" style={{ color: flow.fromColor }}>{flow.fromProductName}</span>
                  <ArrowRight size={10} className="text-zinc-600 shrink-0" />
                  <span className="text-xs font-semibold" style={{ color: flow.toColor }}>{flow.toProductName}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[10px] text-zinc-500">{flow.count} opps</span>
                  <span className="text-xs font-bold text-cyan-400">{formatCurrency(flow.totalUplift, true)}/mo</span>
                </div>
                <div className="w-20 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${maxUplift > 0 ? (flow.totalUplift / maxUplift) * 100 : 0}%` }}
                    transition={{ duration: 0.6, delay: 0.1 + i * 0.05 }}
                    className="h-full rounded-full bg-cyan-500"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Priority summary */}
      <div className="border-t border-zinc-800/60 px-5 py-3 flex items-center gap-4">
        <span className="text-[10px] text-zinc-600">Priority:</span>
        {Object.entries(PRIORITY_COLORS).map(([label, cls]) => (
          <span key={label} className={cn('text-[10px] font-semibold px-2 py-0.5 rounded', cls.bg, cls.text)}>
            {label}
          </span>
        ))}
      </div>
    </motion.div>
  )
}
