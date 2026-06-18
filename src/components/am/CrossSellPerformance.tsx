import { motion } from 'framer-motion'
import { Shuffle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer } from 'recharts'
import { AM_METRICS } from './_amMetrics'
import { formatCurrency, cn } from '@/utils/formatters'
import { CHART_COLORS, COLORS } from '@/constants/colors'
import { crossSellTargets } from '@/data'

const sorted = [...AM_METRICS].sort((a, b) => b.crossSellMRCUplift - a.crossSellMRCUplift).filter(a => a.crossSellCount > 0)
const totalMRCUplift = sorted.reduce((s, a) => s + a.crossSellMRCUplift, 0)
const maxUplift = Math.max(0, ...sorted.map(a => a.crossSellMRCUplift))

const chartData = sorted.map(am => ({
  name: am.name.length > 10 ? am.name.slice(0, 9) + '…' : am.name,
  fullName: am.name,
  uplift: am.crossSellMRCUplift,
  opportunities: am.crossSellCount,
}))

// Priority distribution
function priorityCount(amId: string, priority: string) {
  return crossSellTargets.filter(t => t.accountManagerId === amId && t.priority === priority).length
}

export function CrossSellPerformance() {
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
            Cross-Sell Performance
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">Estimated MRC uplift potential by Account Manager</p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-xs font-bold text-cyan-400">{formatCurrency(totalMRCUplift, true)}/mo</p>
          <p className="text-[10px] text-zinc-500">total MRC uplift</p>
        </div>
      </div>

      <div className="px-2 pb-4">
        <ResponsiveContainer width="100%" height={Math.max(160, sorted.length * 36)}>
          <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 100, left: 8, bottom: 0 }} barCategoryGap="20%">
            <CartesianGrid strokeDasharray="3 3" stroke="#27272A" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fontSize: 10, fill: '#52525B' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => formatCurrency(v, true)}
            />
            <YAxis
              dataKey="name"
              type="category"
              tick={{ fontSize: 11, fill: '#A1A1AA' }}
              axisLine={false}
              tickLine={false}
              width={84}
            />
            <Tooltip
              formatter={(v: unknown) => [`${formatCurrency(Number(v), true)}/mo`, 'Est. MRC Uplift']}
              contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 12, fontSize: 11 }}
              labelStyle={{ color: '#A1A1AA' }}
              cursor={{ fill: 'rgba(6,182,212,0.06)' }}
            />
            <Bar
              dataKey="uplift"
              radius={[0, 6, 6, 0]}
              label={{ position: 'right', formatter: (v: unknown) => formatCurrency(Number(v), true), fontSize: 10, fill: '#71717A' }}
            >
              {chartData.map((_, i) => (
                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Detail table */}
      <div className="border-t border-zinc-800/60">
        <div className="grid grid-cols-[2fr_0.8fr_1.2fr_1fr_1fr_1fr] gap-2 px-5 py-2 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider">
          <div>Account Manager</div>
          <div className="text-right">Opps</div>
          <div className="text-right">MRC Uplift</div>
          <div className="text-center">High</div>
          <div className="text-center">Med</div>
          <div className="text-center">Low</div>
        </div>
        <div className="divide-y divide-zinc-800/30">
          {sorted.map((am, i) => {
            const highPct = maxUplift > 0 ? (am.crossSellMRCUplift / maxUplift) * 100 : 0
            const high = priorityCount(am.id, 'High')
            const med = priorityCount(am.id, 'Medium')
            const low = priorityCount(am.id, 'Low')

            return (
              <motion.div
                key={am.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.04 }}
                className="grid grid-cols-[2fr_0.8fr_1.2fr_1fr_1fr_1fr] gap-2 items-center px-5 py-3 hover:bg-zinc-800/20 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{am.name}</p>
                  <div className="mt-1 h-1 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${highPct}%` }}
                      transition={{ duration: 0.6, delay: 0.1 + i * 0.04 }}
                      className="h-full rounded-full bg-cyan-500/70"
                    />
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-white">{am.crossSellCount}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-cyan-400">{formatCurrency(am.crossSellMRCUplift, true)}</p>
                </div>
                <div className="text-center">
                  {high > 0 ? <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-500/15 text-red-400">{high}</span> : <span className="text-zinc-700">—</span>}
                </div>
                <div className="text-center">
                  {med > 0 ? <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400">{med}</span> : <span className="text-zinc-700">—</span>}
                </div>
                <div className="text-center">
                  {low > 0 ? <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-zinc-700/60 text-zinc-400">{low}</span> : <span className="text-zinc-700">—</span>}
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}
