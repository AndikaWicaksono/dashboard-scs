import { motion } from 'framer-motion'
import { ShieldAlert } from 'lucide-react'
import { PRODUCT_METRICS } from './_productMetrics'
import { formatCurrency, cn } from '@/utils/formatters'

function riskColor(concentrationPct: number) {
  if (concentrationPct >= 80) return { bg: 'bg-red-500/15', text: 'text-red-400', label: 'Critical' }
  if (concentrationPct >= 60) return { bg: 'bg-orange-500/15', text: 'text-orange-400', label: 'High' }
  if (concentrationPct >= 40) return { bg: 'bg-amber-500/15', text: 'text-amber-400', label: 'Medium' }
  return { bg: 'bg-green-500/15', text: 'text-green-400', label: 'Low' }
}

export function ProductRiskAnalytics() {
  const sorted = [...PRODUCT_METRICS].sort((a, b) => b.concentrationRisk - a.concentrationRisk)
  const maxConc = sorted[0]?.concentrationRisk ?? 100

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <ShieldAlert size={14} className="text-red-400" />
          Product Risk Analytics
        </h3>
        <p className="text-xs text-zinc-500 mt-0.5">Revenue concentration risk — dependency on top customers per product</p>
      </div>

      {/* Heatmap rows */}
      <div className="border-t border-zinc-800/60">
        <div className="grid grid-cols-[2fr_0.8fr_2.5fr_0.8fr] gap-3 px-5 py-2 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider">
          <div>Product</div>
          <div className="text-right">Top-3 Share</div>
          <div>Concentration Heatmap</div>
          <div className="text-center">Risk Level</div>
        </div>
        <div className="divide-y divide-zinc-800/30">
          {sorted.map((product, i) => {
            const risk = riskColor(product.concentrationRisk)
            const barPct = maxConc > 0 ? (product.concentrationRisk / maxConc) * 100 : 0
            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.06 }}
                className="grid grid-cols-[2fr_0.8fr_2.5fr_0.8fr] gap-3 items-center px-5 py-4 hover:bg-zinc-800/20 transition-colors"
              >
                <div>
                  <p className="text-xs font-semibold text-white">{product.name}</p>
                  <p className="text-[10px] text-zinc-500">{product.customerCount} customers</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold" style={{ color: product.color }}>{product.concentrationRisk.toFixed(1)}%</p>
                </div>
                <div>
                  <div className="h-3 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${barPct}%` }}
                      transition={{ duration: 0.7, delay: 0.1 + i * 0.06 }}
                      className="h-full rounded-full"
                      style={{
                        background: product.concentrationRisk >= 80 ? '#EF4444' :
                                    product.concentrationRisk >= 60 ? '#F97316' :
                                    product.concentrationRisk >= 40 ? '#F59E0B' : '#22C55E'
                      }}
                    />
                  </div>
                </div>
                <div className="text-center">
                  <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded', risk.bg, risk.text)}>
                    {risk.label}
                  </span>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Top customers detail */}
      <div className="border-t border-zinc-800/60 px-5 py-4">
        <p className="text-xs font-semibold text-zinc-400 mb-3">Top Revenue Dependencies per Product</p>
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {PRODUCT_METRICS.map(product => (
            product.topCustomers.length > 0 && (
              <div key={product.id} className="bg-zinc-900/60 rounded-xl p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="size-2 rounded-full" style={{ background: product.color }} />
                  <span className="text-xs font-semibold text-white">{product.name}</span>
                  <span className={cn('text-[9px] font-semibold px-1.5 py-0.5 rounded ml-auto', riskColor(product.concentrationRisk).bg, riskColor(product.concentrationRisk).text)}>
                    {riskColor(product.concentrationRisk).label}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {product.topCustomers.slice(0, 3).map((cust, j) => (
                    <div key={cust.customerId} className="flex items-center gap-2">
                      <span className="text-[9px] text-zinc-600 w-3">{j + 1}.</span>
                      <span className="text-[10px] text-zinc-400 flex-1 truncate">{cust.name}</span>
                      <span className="text-[10px] font-semibold text-white shrink-0">{cust.revShare.toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
                <div className="mt-2 pt-2 border-t border-zinc-800/60">
                  <p className="text-[10px] text-zinc-600">
                    Top 3 = <span className={riskColor(product.concentrationRisk).text}>{product.concentrationRisk.toFixed(1)}%</span> of product revenue
                  </p>
                </div>
              </div>
            )
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="border-t border-zinc-800/60 px-5 py-3 flex items-center gap-4">
        <span className="text-[10px] text-zinc-600">Concentration Risk:</span>
        {[['≥80% Critical', 'bg-red-500/15 text-red-400'], ['60-80% High', 'bg-orange-500/15 text-orange-400'], ['40-60% Medium', 'bg-amber-500/15 text-amber-400'], ['<40% Low', 'bg-green-500/15 text-green-400']].map(([label, cls]) => (
          <span key={label} className={`text-[10px] font-semibold px-2 py-0.5 rounded ${cls}`}>{label}</span>
        ))}
      </div>
    </motion.div>
  )
}
