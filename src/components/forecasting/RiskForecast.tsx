import { motion } from 'framer-motion'
import { ShieldAlert, AlertTriangle, TrendingUp } from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, Cell,
} from 'recharts'
import {
  REVENUE_AT_RISK,
  CRITICAL_REVENUE,
  FORECAST_RISK_REVENUE,
  RISK_TREND_DATA,
  PRODUCT_RISK_FORECAST,
  HIGH_RISK_COUNT,
  CRITICAL_RISK_COUNT,
  EXPIRING_MRC_90,
  MONTHLY_BASELINE,
} from './_forecastMetrics'
import { formatCurrency, cn } from '@/utils/formatters'

interface RiskKpiProps {
  label: string
  value: string
  sub: string
  level: 'critical' | 'high' | 'medium' | 'low'
}

function RiskKpi({ label, value, sub, level }: RiskKpiProps) {
  const styles: Record<string, string> = {
    critical: 'bg-red-500/8 border-red-500/25 text-red-400',
    high:     'bg-orange-500/8 border-orange-500/25 text-orange-400',
    medium:   'bg-amber-500/8 border-amber-500/25 text-amber-400',
    low:      'bg-green-500/8 border-green-500/25 text-green-400',
  }
  const textColor: Record<string, string> = {
    critical: 'text-red-300',
    high:     'text-orange-300',
    medium:   'text-amber-300',
    low:      'text-green-300',
  }
  return (
    <div className={cn('rounded-xl border p-4', styles[level])}>
      <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">{label}</p>
      <p className={cn('text-xl font-bold mt-1', textColor[level])}>{value}</p>
      <p className="text-[10px] text-zinc-500 mt-1">{sub}</p>
    </div>
  )
}

const riskShare = MONTHLY_BASELINE > 0 ? (REVENUE_AT_RISK / (MONTHLY_BASELINE * 5)) * 100 : 0
const expiringRiskShare = MONTHLY_BASELINE > 0 ? (EXPIRING_MRC_90 * 12 / (MONTHLY_BASELINE * 12)) * 100 : 0
const forecastIncrease = REVENUE_AT_RISK > 0 ? ((FORECAST_RISK_REVENUE - REVENUE_AT_RISK) / REVENUE_AT_RISK) * 100 : 0

export function RiskForecast() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <ShieldAlert size={14} className="text-red-400" />
          Revenue at Risk Forecast
        </h3>
        <p className="text-xs text-zinc-500 mt-0.5">
          Revenue exposure from at-risk customers, expiring contracts, and critical accounts
        </p>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 px-5 pb-5">
        <RiskKpi
          label="Current Revenue at Risk"
          value={formatCurrency(REVENUE_AT_RISK, true)}
          sub={`${riskShare.toFixed(1)}% of YTD revenue`}
          level="high"
        />
        <RiskKpi
          label="Critical Account Risk"
          value={formatCurrency(CRITICAL_REVENUE, true)}
          sub={`${CRITICAL_RISK_COUNT} critical accounts`}
          level="critical"
        />
        <RiskKpi
          label="Expiring Contract MRC"
          value={formatCurrency(EXPIRING_MRC_90, true) + '/mo'}
          sub={`${expiringRiskShare.toFixed(1)}% of annual MRC`}
          level="medium"
        />
        <RiskKpi
          label="Forecast Risk Exposure"
          value={formatCurrency(FORECAST_RISK_REVENUE, true)}
          sub={`+${forecastIncrease.toFixed(0)}% if no action taken`}
          level="critical"
        />
      </div>

      {/* Alert banner */}
      <div className="mx-5 mb-4 rounded-xl bg-red-500/8 border border-red-500/25 px-4 py-3 flex items-center gap-3">
        <AlertTriangle size={14} className="text-red-400 flex-shrink-0" />
        <p className="text-xs text-zinc-300">
          {HIGH_RISK_COUNT + CRITICAL_RISK_COUNT} customers ({HIGH_RISK_COUNT} High + {CRITICAL_RISK_COUNT} Critical) represent{' '}
          <span className="font-semibold text-red-400">{formatCurrency(REVENUE_AT_RISK, true)}</span> in
          revenue risk. Without retention intervention, risk exposure is forecast to reach{' '}
          <span className="font-semibold text-red-400">{formatCurrency(FORECAST_RISK_REVENUE, true)}</span> by year-end.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 px-5 pb-5">
        {/* Risk trend chart */}
        <div>
          <p className="text-xs font-medium text-zinc-400 mb-3 flex items-center gap-1.5">
            <TrendingUp size={11} className="text-red-400" />
            Risk Escalation Trend (2026)
          </p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={RISK_TREND_DATA} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false}
                tickFormatter={(v: unknown) => formatCurrency(Number(v), true)} width={72} />
              <RechartsTooltip
                contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 8, fontSize: 11 }}
                formatter={(v: unknown) => [formatCurrency(Number(v), true), 'Revenue at Risk']}
              />
              <Area dataKey="value" name="Revenue at Risk" stroke="#EF4444" fill="url(#riskGrad)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
          <p className="text-[10px] text-zinc-600 mt-1 text-center">Jan–May: actual · Jun–Dec: projected without intervention</p>
        </div>

        {/* Product risk bars */}
        <div>
          <p className="text-xs font-medium text-zinc-400 mb-3">Product Revenue at Risk (Concentration)</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={PRODUCT_RISK_FORECAST} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272A" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 9, fill: '#71717A' }} axisLine={false} tickLine={false}
                tickFormatter={(v: unknown) => formatCurrency(Number(v), true)} />
              <YAxis type="category" dataKey="productName" tick={{ fontSize: 9, fill: '#71717A' }} axisLine={false} tickLine={false} width={52} />
              <RechartsTooltip
                contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 8, fontSize: 11 }}
                formatter={(v: unknown) => [formatCurrency(Number(v), true), 'Risk Exposure']}
              />
              <Bar dataKey="revenueAtRisk" radius={[0, 4, 4, 0]}>
                {PRODUCT_RISK_FORECAST.map((entry, i) => (
                  <Cell key={i} fill={entry.color} opacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Product risk table */}
      <div className="px-5 pb-5">
        <div className="rounded-xl border border-zinc-800/60 overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-zinc-900/40">
                <th className="text-left px-4 py-2.5 text-zinc-500 font-medium">Product</th>
                <th className="text-right px-4 py-2.5 text-zinc-500 font-medium">Concentration</th>
                <th className="text-right px-4 py-2.5 text-zinc-500 font-medium">Risk Exposure</th>
                <th className="text-right px-4 py-2.5 text-zinc-500 font-medium">Tier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {PRODUCT_RISK_FORECAST.map(p => {
                const concColor = p.concentrationRisk >= 80 ? 'text-red-400' : p.concentrationRisk >= 60 ? 'text-orange-400' : p.concentrationRisk >= 40 ? 'text-amber-400' : 'text-green-400'
                return (
                  <tr key={p.productId} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
                        <span className="font-medium text-zinc-200">{p.productName}</span>
                      </div>
                    </td>
                    <td className={cn('px-4 py-3 text-right font-semibold', concColor)}>
                      {p.concentrationRisk.toFixed(1)}%
                    </td>
                    <td className="px-4 py-3 text-right text-red-400">{formatCurrency(p.revenueAtRisk, true)}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={cn('px-2 py-0.5 rounded text-[10px] font-semibold',
                        p.tier === 'Champion' ? 'bg-amber-500/15 text-amber-400' :
                        p.tier === 'Growth' ? 'bg-green-500/15 text-green-400' :
                        p.tier === 'Emerging' ? 'bg-blue-500/15 text-blue-400' :
                        'bg-red-500/15 text-red-400'
                      )}>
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
