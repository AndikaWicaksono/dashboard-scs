import { useState } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp } from 'lucide-react'
import {
  PieChart, Pie, Cell, Tooltip as RechartTooltip, ResponsiveContainer, Legend,
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
} from 'recharts'
import { PRODUCT_METRICS, TOTAL_PRODUCT_REVENUE } from './_productMetrics'
import { formatCurrency, cn } from '@/utils/formatters'

type View = 'donut' | 'trend' | 'bars'

const donutData = PRODUCT_METRICS.map(p => ({
  name: p.name,
  value: p.totalRevenue,
  color: p.color,
  share: p.revShare,
}))

const trendData = (() => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May']
  return months.map((label, idx) => {
    const m = idx + 1
    const obj: Record<string, number | string> = { label }
    PRODUCT_METRICS.forEach(p => {
      obj[p.name] = p.monthlyRevenue.find(r => r.month === m)?.revenue ?? 0
    })
    return obj
  })
})()

export function RevenueByProduct() {
  const [view, setView] = useState<View>('donut')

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
            <TrendingUp size={14} className="text-green-400" />
            Revenue by Product
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">Revenue contribution, distribution, and monthly trend</p>
        </div>
        <div className="flex gap-1">
          {(['donut', 'trend', 'bars'] as View[]).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={cn(
                'text-[10px] font-semibold px-2.5 py-1 rounded-lg capitalize transition-colors',
                view === v ? 'bg-purple-500/20 text-purple-400' : 'text-zinc-500 hover:text-zinc-300'
              )}
            >
              {v === 'donut' ? 'Share' : v === 'trend' ? 'Trend' : 'Bars'}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pb-4">
        {view === 'donut' && (
          <div className="flex gap-6 items-center">
            <div className="shrink-0" style={{ width: 220, height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {donutData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} stroke="transparent" />
                    ))}
                  </Pie>
                  <RechartTooltip
                    formatter={(v: unknown) => [formatCurrency(Number(v), true), 'Revenue']}
                    contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 12, fontSize: 11 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-2">
              {donutData.map(item => (
                <div key={item.name} className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full shrink-0" style={{ background: item.color }} />
                  <span className="text-xs text-zinc-300 flex-1 truncate">{item.name}</span>
                  <span className="text-xs font-semibold text-white">{formatCurrency(item.value, true)}</span>
                  <span className="text-[10px] text-zinc-500 w-10 text-right">{item.share.toFixed(1)}%</span>
                </div>
              ))}
              <div className="border-t border-zinc-800/60 pt-2 mt-2 flex items-center justify-between">
                <span className="text-xs text-zinc-500">Total</span>
                <span className="text-xs font-bold text-white">{formatCurrency(TOTAL_PRODUCT_REVENUE, true)}</span>
              </div>
            </div>
          </div>
        )}

        {view === 'trend' && (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trendData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                {PRODUCT_METRICS.map(p => (
                  <linearGradient key={p.id} id={`grad-${p.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={p.color} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={p.color} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#52525B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#52525B' }} axisLine={false} tickLine={false} tickFormatter={(v: number) => formatCurrency(v, true)} width={70} />
              <RechartTooltip
                formatter={(v: unknown, name: unknown) => [formatCurrency(Number(v), true), String(name)]}
                contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 12, fontSize: 11 }}
              />
              <Legend wrapperStyle={{ fontSize: 10, paddingTop: 8 }} />
              {PRODUCT_METRICS.map(p => (
                <Area
                  key={p.id}
                  type="monotone"
                  dataKey={p.name}
                  stroke={p.color}
                  strokeWidth={2}
                  fill={`url(#grad-${p.id})`}
                  dot={false}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        )}

        {view === 'bars' && (
          <div className="space-y-3 pt-2">
            {PRODUCT_METRICS.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3"
              >
                <div className="w-20 text-xs text-zinc-400 font-medium shrink-0 text-right">{p.name}</div>
                <div className="flex-1 h-5 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${p.revShare}%` }}
                    transition={{ duration: 0.7, delay: i * 0.06 }}
                    className="h-full rounded-full flex items-center justify-end pr-2"
                    style={{ background: p.color, minWidth: 4 }}
                  >
                    {p.revShare > 8 && (
                      <span className="text-[9px] font-bold text-white">{p.revShare.toFixed(1)}%</span>
                    )}
                  </motion.div>
                </div>
                <div className="w-24 text-xs font-semibold text-white text-right shrink-0">
                  {formatCurrency(p.totalRevenue, true)}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Summary table */}
      <div className="border-t border-zinc-800/60">
        <div className="grid grid-cols-[2fr_1fr_0.8fr_0.8fr_1fr] gap-2 px-5 py-2 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider">
          <div>Product</div>
          <div className="text-right">Revenue</div>
          <div className="text-right">Share</div>
          <div className="text-right">Growth</div>
          <div className="text-right">MRC/mo</div>
        </div>
        {PRODUCT_METRICS.map((p, i) => (
          <div
            key={p.id}
            className={cn('grid grid-cols-[2fr_1fr_0.8fr_0.8fr_1fr] gap-2 items-center px-5 py-2.5 hover:bg-zinc-800/20 transition-colors', i % 2 === 0 ? 'bg-zinc-800/5' : '')}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="size-2 rounded-full shrink-0" style={{ background: p.color }} />
              <span className="text-xs text-zinc-300 truncate">{p.name}</span>
            </div>
            <div className="text-xs font-semibold text-white text-right">{formatCurrency(p.totalRevenue, true)}</div>
            <div className="text-xs text-zinc-400 text-right">{p.revShare.toFixed(1)}%</div>
            <div className={cn('text-xs font-semibold text-right', p.growthPct >= 0 ? 'text-green-400' : 'text-red-400')}>
              {p.growthPct > 0 ? '+' : ''}{p.growthPct.toFixed(1)}%
            </div>
            <div className="text-xs text-zinc-400 text-right">{formatCurrency(p.mrcTotal, true)}</div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
