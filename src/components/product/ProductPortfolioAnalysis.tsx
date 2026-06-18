import { motion } from 'framer-motion'
import { Package2, MapPin, Factory } from 'lucide-react'
import { PRODUCT_METRICS } from './_productMetrics'
import { formatCurrency, cn } from '@/utils/formatters'

export function ProductPortfolioAnalysis() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Package2 size={14} className="text-purple-400" />
          Product Portfolio Analysis
        </h3>
        <p className="text-xs text-zinc-500 mt-0.5">Per-product profile: revenue, customers, contracts, top areas & industries</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 px-5 pb-5">
        {PRODUCT_METRICS.map((product, i) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            whileHover={{ y: -2, transition: { duration: 0.2 } }}
            className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-4 hover:border-zinc-700/60 transition-colors"
            style={{ borderTop: `3px solid ${product.color}` }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-sm font-bold text-white">{product.name}</span>
                  <span
                    className="text-[9px] font-semibold px-1.5 py-0.5 rounded"
                    style={{ background: `${product.color}20`, color: product.color }}
                  >
                    {product.code}
                  </span>
                </div>
                <p className="text-[10px] text-zinc-500 leading-tight">{product.fullName}</p>
              </div>
              <span className={cn(
                'text-[9px] font-semibold px-2 py-0.5 rounded-full shrink-0',
                product.scorecard.tier === 'Champion' ? 'bg-amber-500/15 text-amber-400' :
                product.scorecard.tier === 'Growth' ? 'bg-green-500/15 text-green-400' :
                product.scorecard.tier === 'Emerging' ? 'bg-blue-500/15 text-blue-400' :
                'bg-red-500/15 text-red-400'
              )}>
                {product.scorecard.tier}
              </span>
            </div>

            {/* KPI grid */}
            <div className="grid grid-cols-3 gap-2 mb-3">
              {[
                { label: 'Revenue', value: formatCurrency(product.totalRevenue, true), color: 'text-white' },
                { label: 'Customers', value: String(product.customerCount), color: 'text-cyan-400' },
                { label: 'Contracts', value: String(product.contractCount), color: 'text-purple-400' },
              ].map(kpi => (
                <div key={kpi.label} className="bg-zinc-800/40 rounded-xl p-2 text-center">
                  <p className={`text-xs font-bold ${kpi.color}`}>{kpi.value}</p>
                  <p className="text-[9px] text-zinc-600">{kpi.label}</p>
                </div>
              ))}
            </div>

            {/* Revenue share bar */}
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-zinc-500">Revenue share</span>
                <span className="text-[10px] font-semibold" style={{ color: product.color }}>{product.revShare.toFixed(1)}%</span>
              </div>
              <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${product.revShare}%` }}
                  transition={{ duration: 0.7, delay: 0.1 + i * 0.06 }}
                  className="h-full rounded-full"
                  style={{ background: product.color }}
                />
              </div>
            </div>

            {/* Top Areas */}
            {product.areaBreakdown.length > 0 && (
              <div className="mb-3">
                <p className="text-[10px] text-zinc-500 flex items-center gap-1 mb-1.5">
                  <MapPin size={9} /> Top Areas
                </p>
                <div className="flex flex-wrap gap-1">
                  {product.areaBreakdown.slice(0, 3).map(a => (
                    <span key={a.areaId} className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
                      {a.areaName} ({a.customerCount})
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Top Industries */}
            {product.industryBreakdown.length > 0 && (
              <div>
                <p className="text-[10px] text-zinc-500 flex items-center gap-1 mb-1.5">
                  <Factory size={9} /> Top Industries
                </p>
                <div className="flex flex-wrap gap-1">
                  {product.industryBreakdown.slice(0, 3).map(ind => (
                    <span key={ind.industryId} className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
                      {ind.industryName}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Sub-products */}
            <div className="mt-3 pt-3 border-t border-zinc-800/60">
              <p className="text-[10px] text-zinc-600 mb-1">Category: <span className="text-zinc-400">{product.category}</span></p>
              <p className="text-[10px] text-zinc-600">Line: <span className="text-zinc-400">{product.lineOfBusiness}</span></p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
