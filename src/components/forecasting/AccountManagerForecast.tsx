import { motion } from 'framer-motion'
import { Briefcase, TrendingUp, ShieldAlert, Shuffle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from 'recharts'
import { AM_FORECAST } from './_forecastMetrics'
import { formatCurrency, cn } from '@/utils/formatters'

const TIER_COLORS: Record<string, string> = {
  Elite:               '#F59E0B',
  Strong:              '#22C55E',
  Developing:          '#3B82F6',
  'Attention Required':'#EF4444',
}

const TIER_BG: Record<string, string> = {
  Elite:               'bg-amber-500/15 text-amber-400',
  Strong:              'bg-green-500/15 text-green-400',
  Developing:          'bg-blue-500/15 text-blue-400',
  'Attention Required':'bg-red-500/15 text-red-400',
}

const MAX_FORECAST = Math.max(...AM_FORECAST.map(a => a.forecastRevenue))

const DIV_COLORS: Record<string, string> = {
  'div-eam':  '#9333EA',
  'div-gsam': '#EC4899',
}

export function AccountManagerForecast() {
  const chartData = AM_FORECAST.map(am => ({
    name: am.amCode,
    current: am.currentRevenue,
    forecast: am.forecastRevenue,
    color: DIV_COLORS[am.divisionId] ?? '#71717A',
  }))

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.35 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Briefcase size={14} className="text-purple-400" />
          Account Manager Forecast
        </h3>
        <p className="text-xs text-zinc-500 mt-0.5">
          Revenue forecast per AM · Renewal workload · Cross-sell pipeline
        </p>
      </div>

      {/* Chart */}
      <div className="px-2 pb-4">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false}
              tickFormatter={(v: unknown) => formatCurrency(Number(v), true)} width={72} />
            <RechartsTooltip
              contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 8, fontSize: 11 }}
              formatter={(v: unknown) => [formatCurrency(Number(v), true), '']}
            />
            <Bar dataKey="current" name="YTD Actual" radius={[4, 4, 0, 0]} opacity={0.55}>
              {chartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
            </Bar>
            <Bar dataKey="forecast" name="Year-End Forecast" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Forecast leaderboard */}
      <div className="px-5 pb-5">
        <div className="rounded-xl border border-zinc-800/60 overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-zinc-900/40">
                <th className="text-left px-4 py-2.5 text-zinc-500 font-medium">#</th>
                <th className="text-left px-4 py-2.5 text-zinc-500 font-medium">Account Manager</th>
                <th className="text-right px-4 py-2.5 text-zinc-500 font-medium">YTD Actual</th>
                <th className="text-right px-4 py-2.5 text-zinc-500 font-medium">Forecast</th>
                <th className="text-right px-4 py-2.5 text-zinc-500 font-medium hidden lg:table-cell">
                  <ShieldAlert size={10} className="inline mr-1" />Risk
                </th>
                <th className="text-right px-4 py-2.5 text-zinc-500 font-medium hidden lg:table-cell">
                  <Shuffle size={10} className="inline mr-1" />X-Sell
                </th>
                <th className="text-right px-4 py-2.5 text-zinc-500 font-medium">Tier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {AM_FORECAST.map((am, i) => {
                const barWidth = MAX_FORECAST > 0 ? (am.forecastRevenue / MAX_FORECAST) * 100 : 0
                const tierStyle = TIER_BG[am.tier] ?? 'bg-zinc-500/15 text-zinc-400'
                const tierColor = TIER_COLORS[am.tier] ?? '#71717A'
                return (
                  <tr key={am.amId} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="px-4 py-3 text-zinc-600">{i + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="size-7 rounded-lg flex items-center justify-center text-[10px] font-bold text-white"
                          style={{ backgroundColor: (DIV_COLORS[am.divisionId] ?? '#71717A') + '40', border: `1px solid ${(DIV_COLORS[am.divisionId] ?? '#71717A')}40` }}>
                          {am.amCode.slice(-2)}
                        </div>
                        <div>
                          <p className="font-medium text-zinc-200">{am.amName}</p>
                          <p className="text-[10px] text-zinc-500">{am.customerCount} customers</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right text-zinc-400">{formatCurrency(am.currentRevenue, true)}</td>
                    <td className="px-4 py-3 text-right">
                      <p className="font-semibold" style={{ color: tierColor }}>{formatCurrency(am.forecastRevenue, true)}</p>
                      <div className="mt-1 h-1 rounded-full bg-zinc-800">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ backgroundColor: tierColor }}
                          initial={{ width: 0 }}
                          animate={{ width: `${barWidth}%` }}
                          transition={{ duration: 0.7, delay: i * 0.07 }}
                        />
                      </div>
                      <p className="text-[9px] text-zinc-600 mt-0.5">
                        {formatCurrency(am.forecastWorst, true)} – {formatCurrency(am.forecastBest, true)}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right hidden lg:table-cell">
                      <span className={cn('font-semibold', am.revAtRisk > 0 ? 'text-red-400' : 'text-green-400')}>
                        {am.revAtRisk > 0 ? formatCurrency(am.revAtRisk, true) : '—'}
                      </span>
                      {am.expiringIn90 > 0 && (
                        <p className="text-[9px] text-amber-500">{am.expiringIn90} exp. 90d</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right hidden lg:table-cell">
                      <span className="text-green-400 font-medium">
                        {am.crossSellPotential > 0 ? formatCurrency(am.crossSellPotential, true) : '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={cn('px-2 py-0.5 rounded text-[10px] font-semibold', tierStyle)}>
                        {am.tier}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary footer */}
      <div className="border-t border-zinc-800/60 px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {(['Elite','Strong','Developing','Attention Required'] as const).map(tier => {
            const count = AM_FORECAST.filter(a => a.tier === tier).length
            return count > 0 ? (
              <div key={tier} className="flex items-center gap-1.5">
                <div className="size-2 rounded-full" style={{ backgroundColor: TIER_COLORS[tier] }} />
                <span className="text-[10px] text-zinc-500">{tier}: {count}</span>
              </div>
            ) : null
          })}
        </div>
        <TrendingUp size={11} className="text-zinc-600" />
      </div>
    </motion.div>
  )
}
