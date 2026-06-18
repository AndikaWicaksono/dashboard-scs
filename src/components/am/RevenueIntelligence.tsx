import { motion } from 'framer-motion'
import { TrendingUp } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer } from 'recharts'
import { AM_METRICS, TOTAL_AM_REVENUE } from './_amMetrics'
import { formatCurrency, cn } from '@/utils/formatters'
import { CHART_COLORS } from '@/constants/colors'

const chartData = AM_METRICS.map(am => ({
  name: am.name.length > 10 ? am.name.slice(0, 9) + '…' : am.name,
  fullName: am.name,
  revenue: am.totalRevenue2026,
  share: am.revShare,
  contracts: am.contractCount,
  divisionId: am.divisionId,
}))

export function RevenueIntelligence() {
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
            <TrendingUp size={14} className="text-green-400" />
            Revenue Intelligence
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">Revenue managed and contribution share by Account Manager</p>
        </div>
        <div className="text-right text-xs font-bold text-white shrink-0">
          {formatCurrency(TOTAL_AM_REVENUE, true)}
          <p className="text-[10px] font-normal text-zinc-500">total</p>
        </div>
      </div>

      <div className="px-2 pb-4">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 100, left: 8, bottom: 0 }} barCategoryGap="18%">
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
              formatter={(v: unknown) => [formatCurrency(Number(v), true), 'Revenue']}
              contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 12, fontSize: 11 }}
              labelStyle={{ color: '#A1A1AA' }}
              itemStyle={{ color: '#FFF' }}
              cursor={{ fill: 'rgba(147,51,234,0.08)' }}
            />
            <Bar
              dataKey="revenue"
              radius={[0, 6, 6, 0]}
              label={{
                position: 'right',
                formatter: (v: unknown) => formatCurrency(Number(v), true),
                fontSize: 10,
                fill: '#71717A',
              }}
            >
              {chartData.map((_, i) => (
                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Summary table */}
      <div className="border-t border-zinc-800/60">
        <div className="grid grid-cols-[2.5fr_1fr_1fr_1fr] gap-3 px-5 py-2 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider">
          <div>Account Manager</div>
          <div className="text-right">Revenue</div>
          <div className="text-right">Share %</div>
          <div className="text-right">Contracts</div>
        </div>
        {chartData.map((row, i) => (
          <div
            key={row.fullName}
            className={cn('grid grid-cols-[2.5fr_1fr_1fr_1fr] gap-3 px-5 py-2.5 items-center hover:bg-zinc-800/20 transition-colors', i % 2 === 0 ? 'bg-zinc-800/10' : '')}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="size-2 rounded-full shrink-0" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
              <span className="text-xs text-zinc-300 truncate">{row.fullName}</span>
            </div>
            <div className="text-xs font-semibold text-white text-right">{formatCurrency(row.revenue, true)}</div>
            <div className="text-xs text-zinc-400 text-right">{row.share.toFixed(1)}%</div>
            <div className="text-xs text-zinc-500 text-right">{row.contracts}</div>
          </div>
        ))}
        <div className="grid grid-cols-[2.5fr_1fr_1fr_1fr] gap-3 px-5 py-2.5 border-t border-zinc-800/40 bg-zinc-800/10">
          <div className="text-xs font-semibold text-zinc-500">TOTAL</div>
          <div className="text-xs font-bold text-white text-right">{formatCurrency(TOTAL_AM_REVENUE, true)}</div>
          <div className="text-xs font-bold text-zinc-400 text-right">100%</div>
          <div className="text-xs font-bold text-zinc-500 text-right">{AM_METRICS.reduce((s, a) => s + a.contractCount, 0)}</div>
        </div>
      </div>
    </motion.div>
  )
}
