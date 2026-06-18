import { motion } from 'framer-motion'
import { Package2, TrendingUp, TrendingDown } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer, Legend, Cell,
} from 'recharts'
import { PRODUCT_FORECAST } from './_forecastMetrics'
import { formatCurrency, cn } from '@/utils/formatters'

const TIER_STYLE: Record<string, { bg: string; text: string }> = {
  Champion: { bg: 'bg-amber-500/15', text: 'text-amber-400' },
  Growth:   { bg: 'bg-green-500/15', text: 'text-green-400' },
  Emerging: { bg: 'bg-blue-500/15',  text: 'text-blue-400' },
  'At Risk':{ bg: 'bg-red-500/15',   text: 'text-red-400' },
}

const MAX_FORECAST = Math.max(...PRODUCT_FORECAST.map(p => p.forecastRevenue))

export function ProductForecast() {
  const chartData = PRODUCT_FORECAST.map(p => ({
    name: p.productName,
    current: p.currentRevenue,
    forecast: p.forecastRevenue,
    color: p.color,
  }))

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Package2 size={14} className="text-amber-400" />
          Product Revenue Forecast
        </h3>
        <p className="text-xs text-zinc-500 mt-0.5">
          Jan–May actual · Jun–Dec forecast by product (expected scenario)
        </p>
      </div>

      {/* Chart */}
      <div className="px-2 pb-4">
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false}
              tickFormatter={(v: unknown) => formatCurrency(Number(v), true)} width={72} />
            <RechartsTooltip
              contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 8, fontSize: 11 }}
              formatter={(v: unknown) => [formatCurrency(Number(v), true), '']}
            />
            <Legend
              formatter={(value: unknown) => <span style={{ color: '#A1A1AA', fontSize: 11 }}>{String(value)}</span>}
            />
            <Bar dataKey="current" name="YTD Actual" radius={[4, 4, 0, 0]} opacity={0.6}>
              {chartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
            </Bar>
            <Bar dataKey="forecast" name="Year-End Forecast" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Leaderboard table */}
      <div className="px-5 pb-5">
        <div className="rounded-xl border border-zinc-800/60 overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-zinc-900/40">
                <th className="text-left px-4 py-2.5 text-zinc-500 font-medium">#</th>
                <th className="text-left px-4 py-2.5 text-zinc-500 font-medium">Product</th>
                <th className="text-right px-4 py-2.5 text-zinc-500 font-medium">YTD Actual</th>
                <th className="text-right px-4 py-2.5 text-zinc-500 font-medium">Forecast</th>
                <th className="text-right px-4 py-2.5 text-zinc-500 font-medium">Range</th>
                <th className="text-right px-4 py-2.5 text-zinc-500 font-medium">Growth</th>
                <th className="text-right px-4 py-2.5 text-zinc-500 font-medium">Tier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {PRODUCT_FORECAST.map((p, i) => {
                const tierStyle = TIER_STYLE[p.tier] ?? TIER_STYLE['Emerging']
                const widthPct = MAX_FORECAST > 0 ? (p.forecastRevenue / MAX_FORECAST) * 100 : 0
                return (
                  <tr key={p.productId} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="px-4 py-3 text-zinc-600">{i + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
                        <span className="font-medium text-zinc-200">{p.productName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right text-zinc-400">{formatCurrency(p.currentRevenue, true)}</td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-semibold text-white">{formatCurrency(p.forecastRevenue, true)}</span>
                      <div className="mt-1 h-1 rounded-full bg-zinc-800">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ backgroundColor: p.color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${widthPct}%` }}
                          transition={{ duration: 0.7, ease: 'easeOut', delay: i * 0.05 }}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right text-[10px] text-zinc-500">
                      <span className="text-green-400">{formatCurrency(p.forecastBest, true)}</span>
                      {' / '}
                      <span className="text-red-400">{formatCurrency(p.forecastWorst, true)}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className={cn('flex items-center gap-1 justify-end', p.growthPct >= 0 ? 'text-green-400' : 'text-red-400')}>
                        {p.growthPct >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                        <span className="font-semibold">{p.growthPct.toFixed(1)}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={cn('px-2 py-0.5 rounded text-[10px] font-semibold', tierStyle.bg, tierStyle.text)}>
                        {p.tier}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  )
}
