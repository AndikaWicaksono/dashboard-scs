import { motion } from 'framer-motion'
import { Award } from 'lucide-react'
import { AM_METRICS } from './_amMetrics'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

type Tier = 'Elite' | 'Strong' | 'Developing' | 'Attention Required'

const TIER_STYLE: Record<Tier, { bg: string; text: string; border: string; label: string }> = {
  Elite: { bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/30', label: '★ Elite' },
  Strong: { bg: 'bg-green-500/15', text: 'text-green-400', border: 'border-green-500/30', label: '● Strong' },
  Developing: { bg: 'bg-blue-500/15', text: 'text-blue-400', border: 'border-blue-500/30', label: '◆ Developing' },
  'Attention Required': { bg: 'bg-red-500/15', text: 'text-red-400', border: 'border-red-500/30', label: '▲ Attention' },
}

const SCORE_COMPONENTS = [
  { key: 'revScore' as const, label: 'Revenue', weight: '30%', color: COLORS.primary },
  { key: 'healthScore' as const, label: 'Health', weight: '25%', color: COLORS.success },
  { key: 'renewalScore' as const, label: 'Renewal', weight: '20%', color: '#3B82F6' },
  { key: 'winRateScore' as const, label: 'Win Rate', weight: '15%', color: COLORS.warning },
  { key: 'crossSellScore' as const, label: 'Cross-Sell', weight: '10%', color: '#06B6D4' },
]

const ranked = [...AM_METRICS].sort((a, b) => b.scorecard.finalScore - a.scorecard.finalScore)

function ScoreBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
      <span className="text-[10px] font-semibold w-7 text-right text-zinc-400">{value}</span>
    </div>
  )
}

export function AMScorecard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Award size={14} className="text-amber-400" />
          <p className="text-sm font-semibold text-white">AM Performance Scorecard</p>
        </div>
        <div className="flex gap-4 flex-wrap">
          {(Object.keys(TIER_STYLE) as Tier[]).map(tier => {
            const count = ranked.filter(a => a.scorecard.tier === tier).length
            if (count === 0) return null
            return (
              <span key={tier} className={cn('text-[10px] font-semibold px-2 py-1 rounded-lg border', TIER_STYLE[tier].bg, TIER_STYLE[tier].text, TIER_STYLE[tier].border)}>
                {TIER_STYLE[tier].label} ({count})
              </span>
            )
          })}
        </div>
      </div>

      {/* Formula legend */}
      <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl px-4 py-3">
        <p className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-2">Scoring Formula</p>
        <div className="flex gap-4 flex-wrap">
          {SCORE_COMPONENTS.map(sc => (
            <div key={sc.key} className="flex items-center gap-1.5">
              <span className="size-2 rounded-full shrink-0" style={{ background: sc.color }} />
              <span className="text-[10px] text-zinc-400">{sc.label} <span className="text-zinc-600">({sc.weight})</span></span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {ranked.map((am, i) => {
          const ts = TIER_STYLE[am.scorecard.tier]
          const score = am.scorecard

          return (
            <motion.div
              key={am.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
              whileHover={{ y: -2 }}
              className={cn(
                'bg-[#18181B] border rounded-2xl p-5 hover:border-zinc-600/60 transition-all',
                i === 0 ? 'border-amber-500/30 bg-amber-500/3' : 'border-zinc-800/80'
              )}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="size-8 rounded-xl bg-gradient-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/20 flex items-center justify-center shrink-0">
                    <span className="text-[11px] font-bold text-purple-300">{am.code.slice(0, 2).toUpperCase()}</span>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">{am.name}</p>
                    <p className="text-[10px] text-zinc-500">{formatCurrency(am.totalRevenue2026, true)}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xl font-black" style={{ color: i === 0 ? '#F59E0B' : i === 1 ? '#94A3B8' : '#FFFFFF' }}>
                    {score.finalScore}
                  </p>
                  <span className={cn('text-[9px] font-bold px-1.5 py-0.5 rounded border', ts.bg, ts.text, ts.border)}>
                    {ts.label}
                  </span>
                </div>
              </div>

              {/* Rank badge */}
              <div className="flex items-center gap-2 mb-4">
                <span className={cn(
                  'text-[10px] font-bold px-2 py-0.5 rounded',
                  i === 0 ? 'bg-amber-500/20 text-amber-400' : i === 1 ? 'bg-zinc-400/10 text-zinc-400' : i === 2 ? 'bg-amber-700/20 text-amber-700' : 'bg-zinc-800 text-zinc-500'
                )}>
                  #{i + 1}
                </span>
                <div className="flex-1 h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${score.finalScore}%` }}
                    transition={{ duration: 0.7, delay: 0.1 + i * 0.05, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{
                      background: score.tier === 'Elite' ? '#F59E0B'
                        : score.tier === 'Strong' ? COLORS.success
                        : score.tier === 'Developing' ? '#3B82F6'
                        : COLORS.danger
                    }}
                  />
                </div>
              </div>

              {/* Score breakdown */}
              <div className="space-y-2">
                {SCORE_COMPONENTS.map(sc => (
                  <div key={sc.key} className="grid grid-cols-[4rem_1fr] gap-2 items-center">
                    <span className="text-[10px] text-zinc-600">{sc.label}</span>
                    <ScoreBar value={score[sc.key]} color={sc.color} />
                  </div>
                ))}
              </div>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
