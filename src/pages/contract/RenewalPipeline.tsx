import { useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import {
  RefreshCw, TrendingUp, TrendingDown, DollarSign, Shield,
  AlertTriangle, CheckCircle2, Lightbulb,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts'
import { PageContainer, ChartCard } from '@/components/common'
import { Progress } from '@/components/ui'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'
import {
  RENEWAL_CANDIDATES, RENEWAL_BY_BAND, RENEWAL_FORECAST,
  RENEWAL_CONFIDENCE_SCORE, CHURN_EXPOSURE, RENEWAL_LEADERBOARD,
  RENEWAL_KPIS, CHURN_COLOR, RENEWAL_BAND_COLOR,
} from '@/components/contracts/_contractMetrics'
import { Contract360Modal } from '@/components/contracts/Contract360Modal'
import type { EnrichedContract } from '@/components/contracts/_contractMetrics'

// ─── Section Label ────────────────────────────────────────────────────────────

function SectionLabel({ n, title, sub }: { n: number; title: string; sub?: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="size-6 rounded-lg bg-gradient-to-br from-emerald-600/30 to-teal-600/30 border border-emerald-500/30 flex items-center justify-center text-[10px] font-bold text-emerald-300 shrink-0">{n}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3">
          <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-widest">{title}</p>
          {sub && <p className="text-[10px] text-zinc-700">{sub}</p>}
          <div className="flex-1 h-px bg-zinc-800/60" />
        </div>
      </div>
    </div>
  )
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────

interface KpiProps { title: string; value: string; sub: string; icon: ReactNode; color: string; index: number }

function KpiCard({ title, value, sub, icon, color, index }: KpiProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4 }}
      className="relative bg-[#18181B] border border-zinc-800/80 rounded-2xl p-4 overflow-hidden group hover:border-zinc-700/60 transition-colors"
    >
      <div className="absolute top-0 left-0 right-0 h-0.5" style={{ background: `linear-gradient(90deg, ${color}80, transparent)` }} />
      <div className="absolute -top-6 -right-6 size-20 rounded-full blur-2xl opacity-0 group-hover:opacity-60 transition-opacity" style={{ background: color }} />
      <div className="relative">
        <div className="size-9 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}18`, color }}>
          {icon}
        </div>
        <p className="text-xl font-bold text-white tabular-nums">{value}</p>
        <p className="text-xs text-zinc-400 mt-0.5">{title}</p>
        <p className="text-[10px] text-zinc-600 mt-0.5">{sub}</p>
      </div>
    </motion.div>
  )
}

// ─── Section A: Renewal Probability Model ─────────────────────────────────────

const BAND_ORDER = ['Very High', 'High', 'Medium', 'Low'] as const

function RenewalProbabilityModel({ onSelect }: { onSelect: (c: EnrichedContract) => void }) {
  const total = RENEWAL_CANDIDATES.length

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
      {BAND_ORDER.map(band => {
        // RENEWAL_BY_BAND[band] is EnrichedContract[]
        const bandContracts: EnrichedContract[] = RENEWAL_BY_BAND[band] ?? []
        const count = bandContracts.length
        const totalMRC = bandContracts.reduce((s, c) => s + c.mrc, 0)
        const color = RENEWAL_BAND_COLOR[band] ?? '#71717A'
        const pct = total > 0 ? Math.round((count / total) * 100) : 0
        const avgProb = count > 0 ? Math.round(bandContracts.reduce((s, c) => s + c.renewalProbability, 0) / count) : 0

        return (
          <ChartCard
            key={band}
            title={`${band} Renewal`}
            subtitle={`${count} contracts · avg ${avgProb}% probability`}
            index={1}
            minHeight={0}
            badge={<span className="text-sm font-bold ml-1" style={{ color }}>{count}</span>}
          >
            <div className="p-3 rounded-xl border mb-3" style={{ borderColor: `${color}30`, background: `${color}08` }}>
              <p className="text-lg font-bold text-white">
                {formatCurrency(totalMRC, true)}
                <span className="text-xs text-zinc-500 font-normal">/mo MRC</span>
              </p>
              <p className="text-[10px] text-zinc-500 mt-0.5">{pct}% of renewal pipeline</p>
              <div className="h-1.5 bg-zinc-800 rounded-full mt-2 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                  className="h-full rounded-full"
                  style={{ background: color }}
                />
              </div>
            </div>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {bandContracts.length === 0 && <p className="text-xs text-zinc-600 text-center py-4">No contracts in this band</p>}
              {bandContracts.slice(0, 8).map(c => (
                <motion.div
                  key={c.id}
                  whileHover={{ x: 2 }}
                  onClick={() => onSelect(c)}
                  className="flex items-center gap-2 p-2 rounded-xl bg-zinc-800/40 hover:bg-zinc-800/70 cursor-pointer transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-semibold text-zinc-200 truncate">{c.customerName}</p>
                    <p className="text-[9px] text-zinc-600 truncate">{c.productName}</p>
                  </div>
                  <span className="text-[9px] font-bold shrink-0" style={{ color }}>
                    {c.renewalProbability}%
                  </span>
                </motion.div>
              ))}
            </div>
          </ChartCard>
        )
      })}
    </div>
  )
}

// ─── Section B: Renewal Forecast ──────────────────────────────────────────────

function RenewalForecastSection() {
  // RENEWAL_FORECAST.best/expected/worst are annualized values
  // RENEWAL_FORECAST.totalMRCAtRisk is monthly MRC sum across all candidates
  const totalAnnual = RENEWAL_FORECAST.totalMRCAtRisk * 12

  const scenarios = [
    { label: 'Best Case', key: 'best' as const, color: '#22C55E', icon: <TrendingUp size={14} /> },
    { label: 'Expected Case', key: 'expected' as const, color: '#9333EA', icon: <RefreshCw size={14} /> },
    { label: 'Worst Case', key: 'worst' as const, color: '#EF4444', icon: <TrendingDown size={14} /> },
  ]

  const chartData = [
    { name: 'Best', value: RENEWAL_FORECAST.best / 1e6, fill: '#22C55E' },
    { name: 'Expected', value: RENEWAL_FORECAST.expected / 1e6, fill: '#9333EA' },
    { name: 'Worst', value: RENEWAL_FORECAST.worst / 1e6, fill: '#EF4444' },
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Scenario bars */}
      <ChartCard title="Renewal Revenue Forecast" subtitle="3 scenarios — annualized MRC recovery" index={2} minHeight={0}>
        <div className="space-y-3 mb-4">
          {scenarios.map(({ label, key, color, icon }) => (
            <div key={key}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5" style={{ color }}>
                  {icon}
                  <span className="text-xs font-semibold">{label}</span>
                </div>
                <span className="text-sm font-bold text-white">{formatCurrency(RENEWAL_FORECAST[key], true)}</span>
              </div>
              <Progress
                value={totalAnnual > 0 ? (RENEWAL_FORECAST[key] / totalAnnual) * 100 : 0}
                size="sm"
                color={color}
              />
              <p className="text-[9px] text-zinc-600 mt-0.5">
                {totalAnnual > 0
                  ? `${Math.round((RENEWAL_FORECAST[key] / totalAnnual) * 100)}% of total annual at-risk`
                  : '—'
                }
              </p>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-zinc-800/40">
          <Shield size={13} className="text-zinc-400 shrink-0" />
          <div>
            <p className="text-[10px] text-zinc-500">Total MRC at risk (monthly):</p>
            <p className="text-sm font-bold text-white">{formatCurrency(RENEWAL_FORECAST.totalMRCAtRisk, true)}/mo</p>
          </div>
          <div className="ml-auto">
            <p className="text-[10px] text-zinc-500 text-right">Confidence:</p>
            <p className="text-sm font-bold text-right" style={{ color: RENEWAL_CONFIDENCE_SCORE >= 70 ? '#22C55E' : RENEWAL_CONFIDENCE_SCORE >= 50 ? '#F59E0B' : '#EF4444' }}>
              {RENEWAL_CONFIDENCE_SCORE}%
            </p>
          </div>
        </div>
      </ChartCard>

      {/* Bar chart */}
      <ChartCard title="Scenario Comparison" subtitle="Annualized MRC recovery across 3 scenarios" index={3} minHeight={0}>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272A" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false} tickFormatter={v => `${(v as number).toFixed(0)}M`} />
            <Tooltip
              formatter={(v) => {
                const num = v as number
                return [`${formatCurrency(num * 1e6, true)}/yr`, 'Annual MRC']
              }}
              contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 12, fontSize: 11 }}
              itemStyle={{ color: '#FFF' }}
            />
            <Bar dataKey="value" maxBarSize={60} radius={[6, 6, 0, 0]}>
              {chartData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Confidence breakdown */}
      <ChartCard title="Renewal Confidence Score" subtitle="Pipeline-level confidence based on probability bands" index={4} minHeight={0}>
        <div className="flex flex-col items-center justify-center py-6">
          <div className="relative size-28">
            <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" stroke="#27272A" strokeWidth="10" />
              <circle
                cx="50" cy="50" r="40" fill="none"
                stroke={RENEWAL_CONFIDENCE_SCORE >= 70 ? '#22C55E' : RENEWAL_CONFIDENCE_SCORE >= 50 ? '#F59E0B' : '#EF4444'}
                strokeWidth="10"
                strokeDasharray={`${(RENEWAL_CONFIDENCE_SCORE / 100) * 251.2} 251.2`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-2xl font-bold text-white">{RENEWAL_CONFIDENCE_SCORE}%</p>
              <p className="text-[9px] text-zinc-600">confidence</p>
            </div>
          </div>
          <p className="text-xs text-zinc-400 mt-4 text-center leading-relaxed">
            {RENEWAL_CONFIDENCE_SCORE >= 70
              ? 'Portfolio renewal pipeline is healthy. Most contracts in high/very-high probability bands.'
              : RENEWAL_CONFIDENCE_SCORE >= 50
              ? 'Moderate renewal confidence. Focus on service quality for medium-band contracts.'
              : 'Low renewal confidence. Significant intervention needed across multiple accounts.'
            }
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {BAND_ORDER.map(band => {
            const bandContracts: EnrichedContract[] = RENEWAL_BY_BAND[band] ?? []
            const color = RENEWAL_BAND_COLOR[band]
            return (
              <div key={band} className="p-2 rounded-xl bg-zinc-800/40 text-center">
                <p className="text-sm font-bold text-white">{bandContracts.length}</p>
                <p className="text-[9px] font-medium" style={{ color }}>{band}</p>
              </div>
            )
          })}
        </div>
      </ChartCard>
    </div>
  )
}

// ─── Section C: Churn Exposure ────────────────────────────────────────────────
// CHURN_EXPOSURE is (EnrichedContract & { exposureMRC: number })[] — top 10 Low/Medium band

function ChurnExposureSection() {
  type ExposureEntry = EnrichedContract & { exposureMRC: number }
  const entries = CHURN_EXPOSURE as ExposureEntry[]
  const maxExposure = entries[0]?.exposureMRC ?? 1

  return (
    <ChartCard
      title="Churn Exposure Analysis"
      subtitle="Top contracts at MRC risk — Low/Medium renewal probability, ranked by exposure"
      index={5}
      minHeight={0}
    >
      <div className="space-y-3">
        {entries.length === 0 && (
          <div className="text-center py-8">
            <CheckCircle2 size={28} className="mx-auto text-emerald-400 mb-2" />
            <p className="text-sm font-medium text-zinc-300">No significant churn exposure detected</p>
          </div>
        )}
        {entries.map((entry, i) => {
          const churnColor = CHURN_COLOR[entry.churnRiskLevel] ?? '#71717A'
          const bandColor = RENEWAL_BAND_COLOR[entry.renewalProbabilityBand] ?? '#71717A'
          return (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 + i * 0.06 }}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <span className="size-2 rounded-full shrink-0" style={{ background: churnColor }} />
                  <span className="text-xs font-semibold text-zinc-200 truncate">{entry.customerName}</span>
                  <span className="text-[9px] text-zinc-600 truncate">{entry.productName}</span>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-bold text-white">{formatCurrency(entry.exposureMRC, true)}</p>
                  <p className="text-[9px] text-zinc-600">exposure/mo</p>
                </div>
              </div>
              <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(entry.exposureMRC / maxExposure) * 100}%` }}
                  transition={{ delay: 0.2 + i * 0.06, duration: 0.6 }}
                  className="h-full rounded-full"
                  style={{ background: churnColor }}
                />
              </div>
              <div className="flex items-center gap-3 mt-0.5">
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md" style={{ background: `${bandColor}20`, color: bandColor }}>
                  {entry.renewalProbabilityBand} ({entry.renewalProbability}%)
                </span>
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md" style={{ background: `${churnColor}20`, color: churnColor }}>
                  {entry.churnRiskLevel} Churn
                </span>
                <span className="text-[9px] text-zinc-600">{entry.complaintCount} tickets · {entry.downtimeHours}h DT</span>
              </div>
            </motion.div>
          )
        })}
      </div>
    </ChartCard>
  )
}

// ─── Section D: Renewal Leaderboard ───────────────────────────────────────────
// RENEWAL_LEADERBOARD is { name, annualValue, probability, count, band, renewalValue }[]

function RenewalLeaderboard() {
  type LeaderEntry = { name: string; annualValue: number; probability: number; count: number; band: string; renewalValue: number }
  const entries = RENEWAL_LEADERBOARD as LeaderEntry[]
  const maxRenewVal = entries[0]?.renewalValue ?? 1

  return (
    <ChartCard
      title="Renewal Opportunity Leaderboard"
      subtitle="Customers ranked by renewal probability × annual MRC — prioritize these for AM outreach"
      index={6}
      minHeight={0}
    >
      <div className="grid grid-cols-[2rem_1fr_5rem_4rem_5rem_3rem] gap-3 px-2 py-1 mb-2">
        {['#', 'Customer', 'Annual MRC', 'Contracts', 'Renew Prob', 'Band'].map(h => (
          <p key={h} className="text-[9px] font-semibold text-zinc-600 uppercase tracking-wide">{h}</p>
        ))}
      </div>
      <div className="space-y-1">
        {entries.map((entry, i) => {
          const bandColor = RENEWAL_BAND_COLOR[entry.band] ?? '#71717A'
          return (
            <motion.div
              key={entry.name}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.03 * i }}
              className="grid grid-cols-[2rem_1fr_5rem_4rem_5rem_3rem] gap-3 items-center px-2 py-2.5 rounded-xl hover:bg-zinc-800/60 transition-colors"
            >
              <span className="text-[10px] text-zinc-600">{i + 1}</span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-zinc-200 truncate">{entry.name}</p>
                <div className="h-1 bg-zinc-800 rounded-full mt-1 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(entry.renewalValue / maxRenewVal) * 100}%`, background: bandColor }} />
                </div>
              </div>
              <p className="text-xs font-semibold text-white">{formatCurrency(entry.annualValue, true)}</p>
              <p className="text-xs text-zinc-400">{entry.count}</p>
              <div className="flex items-center gap-1.5">
                <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${entry.probability}%`, background: bandColor }} />
                </div>
                <span className="text-[9px] font-semibold shrink-0" style={{ color: bandColor }}>{entry.probability}%</span>
              </div>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md" style={{ background: `${bandColor}20`, color: bandColor }}>
                {entry.band === 'Very High' ? 'V.High' : entry.band}
              </span>
            </motion.div>
          )
        })}
        {entries.length === 0 && (
          <p className="text-xs text-zinc-600 text-center py-6">No renewal candidates in the pipeline</p>
        )}
      </div>
    </ChartCard>
  )
}

// ─── Section E: Renewal Intelligence Insights ─────────────────────────────────

function RenewalInsights() {
  const veryHighContracts: EnrichedContract[] = RENEWAL_BY_BAND['Very High'] ?? []
  const lowContracts: EnrichedContract[]      = RENEWAL_BY_BAND['Low'] ?? []
  const veryHighMRC = veryHighContracts.reduce((s, c) => s + c.mrc, 0)
  const lowMRC = lowContracts.reduce((s, c) => s + c.mrc, 0)
  const totalMRCAtRisk = RENEWAL_FORECAST.totalMRCAtRisk
  const expectedRecoveryPct = totalMRCAtRisk > 0 ? Math.round((RENEWAL_FORECAST.expected / (totalMRCAtRisk * 12)) * 100) : 0
  const highComplaintRenewal = RENEWAL_CANDIDATES.filter(c => c.hasHighComplaint).length
  const topRenewal = RENEWAL_CANDIDATES[0]
  type ExposureEntry = EnrichedContract & { exposureMRC: number }
  const topExposure = (CHURN_EXPOSURE as ExposureEntry[])[0]

  const insights = [
    {
      type: veryHighContracts.length > 3 ? 'positive' : 'info',
      title: `${veryHighContracts.length} contracts in "Very High" renewal band`,
      detail: `${formatCurrency(veryHighMRC, true)}/mo MRC at 95%+ expected recovery rate. Focus on expansion, not retention.`,
      value: `${formatCurrency(veryHighMRC, true)}/mo`,
    },
    {
      type: lowContracts.length > 0 ? 'danger' : 'positive',
      title: lowContracts.length > 0 ? `${lowContracts.length} contracts at low renewal probability` : 'No low-probability renewal contracts',
      detail: lowContracts.length > 0
        ? `${formatCurrency(lowMRC, true)}/mo MRC at high risk. Emergency intervention required before contract expiry.`
        : 'All renewal candidates are in medium or better probability bands.',
      value: lowContracts.length > 0 ? `${formatCurrency(lowMRC, true)}/mo at risk` : 'Clean pipeline',
    },
    {
      type: expectedRecoveryPct >= 70 ? 'positive' : expectedRecoveryPct >= 50 ? 'warning' : 'danger',
      title: `Expected annual MRC recovery: ${formatCurrency(RENEWAL_FORECAST.expected, true)}`,
      detail: `${expectedRecoveryPct}% of total annual at-risk MRC is expected to renew. Best case: ${formatCurrency(RENEWAL_FORECAST.best, true)}.`,
      value: `${expectedRecoveryPct}% recovery`,
    },
    topRenewal ? {
      type: 'info' as const,
      title: `Top renewal priority: ${topRenewal.customerName} (${topRenewal.renewalProbability}%)`,
      detail: `${formatCurrency(topRenewal.mrc, true)}/mo MRC · ${topRenewal.productName} · Band: ${topRenewal.renewalProbabilityBand}. Begin renewal discussion immediately.`,
      value: formatCurrency(topRenewal.mrc, true) + '/mo',
    } : null,
    topExposure ? {
      type: 'warning' as const,
      title: `Highest churn exposure: ${topExposure.customerName}`,
      detail: `${formatCurrency(topExposure.exposureMRC, true)}/mo exposure MRC · ${topExposure.churnRiskLevel} churn risk · ${topExposure.complaintCount} tickets · ${topExposure.downtimeHours}h downtime.`,
      value: formatCurrency(topExposure.exposureMRC, true) + '/mo',
    } : null,
    highComplaintRenewal > 0 ? {
      type: 'warning' as const,
      title: `${highComplaintRenewal} renewal candidates have high complaint volumes`,
      detail: 'Service quality review is mandatory before renewal discussions. Complaint-driven churn is the #1 unmitigated renewal risk.',
      value: `${highComplaintRenewal} accounts`,
    } : {
      type: 'positive' as const,
      title: 'No high-complaint accounts in the renewal pipeline',
      detail: 'Renewal pipeline is complaint-risk free. Standard renewal process applies.',
      value: 'Clean',
    },
    {
      type: RENEWAL_CONFIDENCE_SCORE >= 70 ? 'positive' : 'warning',
      title: `Portfolio renewal confidence: ${RENEWAL_CONFIDENCE_SCORE}%`,
      detail: `Based on probability band distribution. ${RENEWAL_CONFIDENCE_SCORE >= 70 ? 'Healthy pipeline.' : 'Focus AM resources on medium-band accounts to move them to High band.'}`,
      value: `${RENEWAL_CONFIDENCE_SCORE}%`,
    },
  ].filter(Boolean) as { type: string; title: string; detail: string; value: string }[]

  const styleMap = {
    positive: { border: 'border-emerald-500/20', icon: 'text-emerald-400', badge: 'bg-emerald-500/15 text-emerald-300' },
    warning:  { border: 'border-amber-500/20', icon: 'text-amber-400', badge: 'bg-amber-500/15 text-amber-300' },
    danger:   { border: 'border-red-500/20', icon: 'text-red-400', badge: 'bg-red-500/15 text-red-300' },
    info:     { border: 'border-purple-500/20', icon: 'text-purple-400', badge: 'bg-purple-500/15 text-purple-300' },
  }

  return (
    <ChartCard
      title="Renewal Intelligence Insights"
      subtitle="Auto-generated from renewal pipeline analysis"
      index={7}
      minHeight={0}
      badge={
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
          <Lightbulb size={10} className="text-emerald-400" />
          <span className="text-[10px] font-semibold text-emerald-300">{insights.length} insights</span>
        </div>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {insights.map((ins, i) => {
          const style = styleMap[ins.type as keyof typeof styleMap]
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.05 }}
              className={cn('flex gap-3 p-4 rounded-xl border bg-zinc-900/40', style.border)}
            >
              <Lightbulb size={13} className={cn('mt-0.5 shrink-0', style.icon)} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-zinc-200 leading-relaxed">{ins.title}</p>
                <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed">{ins.detail}</p>
              </div>
              <div className={cn('text-[9px] font-bold px-2 py-1 rounded-lg self-start shrink-0 whitespace-nowrap', style.badge)}>
                {ins.value}
              </div>
            </motion.div>
          )
        })}
      </div>
    </ChartCard>
  )
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export function RenewalPipeline() {
  const [selected, setSelected] = useState<EnrichedContract | null>(null)

  const veryHighContracts: EnrichedContract[] = RENEWAL_BY_BAND['Very High'] ?? []
  const lowContracts: EnrichedContract[]      = RENEWAL_BY_BAND['Low'] ?? []

  return (
    <PageContainer>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <div className="size-7 rounded-lg bg-emerald-500/20 flex items-center justify-center">
              <RefreshCw size={14} className="text-emerald-400" />
            </div>
            CRM Renewal Planning Dashboard
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">PGNCOM SCS Division · Renewal Pipeline Intelligence · Report Period: Jan–May 2026</p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-[10px] text-zinc-600">Expected Annual Renewal</p>
          <p className="text-lg font-bold text-emerald-300">{formatCurrency(RENEWAL_FORECAST.expected, true)}</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {[
          { title: 'Renewal Candidates', value: String(RENEWAL_KPIS.opportunities), sub: 'Active contracts in pipeline', icon: <RefreshCw size={16} />, color: COLORS.primary },
          { title: 'Monthly MRC at Risk', value: formatCurrency(RENEWAL_FORECAST.totalMRCAtRisk, true), sub: 'Per month — renew or lose', icon: <DollarSign size={16} />, color: COLORS.warning },
          { title: 'Expected Renewal', value: formatCurrency(RENEWAL_FORECAST.expected, true), sub: 'Annual recovery — expected case', icon: <TrendingUp size={16} />, color: COLORS.success },
          { title: 'Very High Probability', value: String(veryHighContracts.length), sub: 'Near-certain renewals (80%+)', icon: <CheckCircle2 size={16} />, color: '#22C55E' },
          { title: 'Low Probability', value: String(lowContracts.length), sub: 'At-risk contracts (<40%)', icon: <AlertTriangle size={16} />, color: '#EF4444' },
          { title: 'Renewal Confidence', value: `${RENEWAL_CONFIDENCE_SCORE}%`, sub: 'Portfolio-level renewal outlook', icon: <Shield size={16} />, color: RENEWAL_CONFIDENCE_SCORE >= 70 ? '#22C55E' : '#F59E0B' },
        ].map((k, i) => <KpiCard key={k.title} {...k} index={i} />)}
      </div>

      <SectionLabel n={1} title="Renewal Probability Model" sub="30% Unified Health · 25% Inverse Churn · 20% Complaint Freq · 15% Downtime Impact · 10% Contract Health" />
      <RenewalProbabilityModel onSelect={setSelected} />

      <SectionLabel n={2} title="Renewal Forecast" sub="3-scenario annual MRC recovery projection" />
      <RenewalForecastSection />

      <SectionLabel n={3} title="Churn Exposure Analysis" sub="Top 10 contracts at MRC risk — Low/Medium renewal probability" />
      <ChurnExposureSection />

      <SectionLabel n={4} title="Renewal Opportunity Leaderboard" sub="Top customers by renewal probability × MRC — prioritize for AM outreach" />
      <RenewalLeaderboard />

      <SectionLabel n={5} title="Renewal Intelligence Insights" sub="Auto-generated from pipeline data" />
      <RenewalInsights />

      <Contract360Modal contract={selected} onClose={() => setSelected(null)} />
    </PageContainer>
  )
}
