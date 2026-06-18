import { motion } from 'framer-motion'
import { Factory } from 'lucide-react'
import { PRODUCT_METRICS } from './_productMetrics'
import { formatCurrency, cn } from '@/utils/formatters'
import { industries } from '@/data'

// Build industry × product matrix
const allIndustryIds = Array.from(new Set(
  PRODUCT_METRICS.flatMap(p => p.industryBreakdown.map(i => i.industryId))
))

interface MatrixCell {
  revenue: number
  customerCount: number
}

const matrix: Record<string, Record<string, MatrixCell>> = {}
PRODUCT_METRICS.forEach(product => {
  product.industryBreakdown.forEach(ind => {
    if (!matrix[ind.industryId]) matrix[ind.industryId] = {}
    matrix[ind.industryId][product.id] = {
      revenue: ind.revenue,
      customerCount: ind.customerCount,
    }
  })
})

const industryList = industries.filter(i => allIndustryIds.includes(i.id))
  .sort((a, b) => {
    const aRev = PRODUCT_METRICS.reduce((s, p) => s + (matrix[a.id]?.[p.id]?.revenue ?? 0), 0)
    const bRev = PRODUCT_METRICS.reduce((s, p) => s + (matrix[b.id]?.[p.id]?.revenue ?? 0), 0)
    return bRev - aRev
  })

const maxCellRevenue = Math.max(
  1,
  ...industryList.flatMap(ind =>
    PRODUCT_METRICS.map(p => matrix[ind.id]?.[p.id]?.revenue ?? 0)
  )
)

export function IndustryProductMatrix() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Factory size={14} className="text-orange-400" />
          Industry × Product Matrix
        </h3>
        <p className="text-xs text-zinc-500 mt-0.5">Which industries buy which products — revenue and customer count</p>
      </div>

      <div className="px-5 pb-5 overflow-x-auto">
        <table className="w-full text-[11px] border-collapse min-w-[600px]">
          <thead>
            <tr>
              <th className="text-left pr-4 py-2.5 text-zinc-600 font-semibold text-[10px] uppercase tracking-wider w-32 border-b border-zinc-800/60">
                Industry
              </th>
              {PRODUCT_METRICS.map(p => (
                <th key={p.id} className="text-center py-2.5 px-2 font-semibold border-b border-zinc-800/60" style={{ color: p.color }}>
                  {p.name}
                </th>
              ))}
              <th className="text-right pr-0 py-2.5 px-3 text-zinc-600 font-semibold text-[10px] uppercase tracking-wider border-b border-zinc-800/60">
                Total Rev
              </th>
            </tr>
          </thead>
          <tbody>
            {industryList.map((ind, ri) => {
              const rowTotal = PRODUCT_METRICS.reduce((s, p) => s + (matrix[ind.id]?.[p.id]?.revenue ?? 0), 0)
              return (
                <motion.tr
                  key={ind.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: ri * 0.05 }}
                  className="border-b border-zinc-800/30 hover:bg-zinc-800/20 transition-colors"
                >
                  <td className="pr-4 py-3 text-zinc-300 font-medium text-[11px]">{ind.subName}</td>
                  {PRODUCT_METRICS.map(p => {
                    const cell = matrix[ind.id]?.[p.id]
                    const intensity = cell ? cell.revenue / maxCellRevenue : 0
                    return (
                      <td key={p.id} className="text-center py-3 px-2">
                        {cell ? (
                          <div
                            className="inline-flex flex-col items-center gap-0.5 rounded-lg px-2 py-1.5 min-w-[60px]"
                            style={{ background: `${p.color}${Math.round(intensity * 35 + 8).toString(16).padStart(2, '0')}` }}
                            title={`${ind.subName} × ${p.name}: ${formatCurrency(cell.revenue, true)}, ${cell.customerCount} customers`}
                          >
                            <span className="font-semibold text-white text-[10px]">{formatCurrency(cell.revenue, true)}</span>
                            <span className="text-zinc-400 text-[9px]">{cell.customerCount} cust</span>
                          </div>
                        ) : (
                          <span className="text-zinc-800">·</span>
                        )}
                      </td>
                    )
                  })}
                  <td className="text-right px-3 py-3">
                    <span className="text-xs font-semibold text-white">{formatCurrency(rowTotal, true)}</span>
                  </td>
                </motion.tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr className="border-t border-zinc-700/60">
              <td className="pr-4 py-3 text-xs font-semibold text-zinc-500">TOTAL</td>
              {PRODUCT_METRICS.map(p => {
                const colTotal = industryList.reduce((s, ind) => s + (matrix[ind.id]?.[p.id]?.revenue ?? 0), 0)
                return (
                  <td key={p.id} className="text-center py-3 px-2">
                    <span className="text-xs font-bold" style={{ color: p.color }}>{formatCurrency(colTotal, true)}</span>
                  </td>
                )
              })}
              <td className="text-right px-3 py-3">
                <span className="text-xs font-bold text-white">
                  {formatCurrency(industryList.reduce((s, ind) => s + PRODUCT_METRICS.reduce((r, p) => r + (matrix[ind.id]?.[p.id]?.revenue ?? 0), 0), 0), true)}
                </span>
              </td>
            </tr>
          </tfoot>
        </table>
        <p className="text-[10px] text-zinc-600 mt-2 italic">Cell color intensity = revenue scale. Hover for detail.</p>
      </div>
    </motion.div>
  )
}
