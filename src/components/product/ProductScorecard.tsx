import { motion } from 'framer-motion'
import { Award } from 'lucide-react'
import { PRODUCT_METRICS } from './_productMetrics'
import { cn } from '@/utils/formatters'

const TIER_STYLE: Record<string, { bg: string; text: string; border: string; glow: string }> = {
  'Champion':  { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30', glow: 'shadow-[0_0_20px_rgba(245,158,11,0.15)]' },
  'Growth':    { bg: 'bg-green-500/10',  text: 'text-green-400',  border: 'border-green-500/30',  glow: 'shadow-[0_0_20px_rgba(34,197,94,0.12)]' },
  'Emerging':  { bg: 'bg-blue-500/10',   text: 'text-blue-400',   border: 'border-blue-500/30',   glow: 'shadow-[0_0_20px_rgba(59,130,246,0.1)]' },
  'At Risk':   { bg: 'bg-red-500/10',    text: 'text-red-400',    border: 'border-red-500/30',    glow: '' },
}

interface ScoreBarProps {
  label: string
  value: number
  color: string
  weight: string
  delay: number
}

function ScoreBar({ label, value, color, weight, delay }: ScoreBarProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] text-zinc-500 w-28 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, value)}%` }}
          transition={{ duration: 0.6, delay }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
      <span className="text-[10px] font-semibold text-zinc-300 w-8 text-right">{value.toFixed(0)}</span>
      <span className="text-[9px] text-zinc-600 w-6">{weight}</span>
    </div>
  )
}

const SCORE_COMPONENTS = [
  { key: 'revScore',           label: 'Revenue Contribution', weight: '×30%', color: '#9333EA' },
  { key: 'adoptionScore',      label: 'Adoption Rate',        weight: '×25%', color: '#22C55E' },
  { key: 'growthScore',        label: 'Growth Potential',     weight: '×20%', color: '#F59E0B' },
  { key: 'crossSellScore',     label: 'Cross-Sell Demand',   weight: '×15%', color: '#06B6D4' },
  { key: 'diversificationScore', label: 'Diversification',   weight: '×10%', color: '#EC4899' },
] as const

const ranked = [...PRODUCT_METRICS].sort((a, b) => b.scorecard.finalScore - a.scorecard.finalScore)

export function ProductScorecard() {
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
            <Award size={14} className="text-amber-400" />
            Product Scorecard Engine
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">Composite product score — 30% Revenue, 25% Adoption, 20% Growth, 15% Cross-Sell, 10% Diversification</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 px-5 pb-5">
        {ranked.map((product, i) => {
          const ts = TIER_STYLE[product.scorecard.tier]
          return (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -2, transition: { duration: 0.2 } }}
              className={cn('rounded-2xl border p-4 transition-all', ts.bg, ts.border, ts.glow)}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-zinc-600">#{i + 1}</span>
                  <span className="size-2.5 rounded-full" style={{ background: product.color }} />
                  <span className="text-sm font-bold text-white">{product.name}</span>
                </div>
                <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full', ts.text, 'bg-zinc-900/60')}>
                  {product.scorecard.tier}
                </span>
              </div>

              {/* Final score ring */}
              <div className="flex items-center gap-4 mb-3">
                <div className="relative size-14 shrink-0">
                  <svg viewBox="0 0 56 56" className="w-full h-full -rotate-90">
                    <circle cx="28" cy="28" r="22" fill="none" stroke="#27272A" strokeWidth="4" />
                    <motion.circle
                      cx="28" cy="28" r="22"
                      fill="none"
                      stroke={product.color}
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 22}`}
                      initial={{ strokeDashoffset: 2 * Math.PI * 22 }}
                      animate={{ strokeDashoffset: 2 * Math.PI * 22 * (1 - product.scorecard.finalScore / 100) }}
                      transition={{ duration: 0.8, delay: 0.1 + i * 0.07 }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">{product.scorecard.finalScore.toFixed(0)}</span>
                  </div>
                </div>
                <div className="flex-1 space-y-1.5">
                  {SCORE_COMPONENTS.slice(0, 3).map(sc => (
                    <ScoreBar
                      key={sc.key}
                      label={sc.label}
                      value={product.scorecard[sc.key]}
                      color={sc.color}
                      weight={sc.weight}
                      delay={0.2 + i * 0.07}
                    />
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                {SCORE_COMPONENTS.slice(3).map(sc => (
                  <ScoreBar
                    key={sc.key}
                    label={sc.label}
                    value={product.scorecard[sc.key]}
                    color={sc.color}
                    weight={sc.weight}
                    delay={0.3 + i * 0.07}
                  />
                ))}
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Tier legend */}
      <div className="border-t border-zinc-800/60 px-5 py-3 flex items-center gap-4 flex-wrap">
        <span className="text-[10px] text-zinc-600">Tiers:</span>
        {Object.entries(TIER_STYLE).map(([tier, style]) => (
          <span key={tier} className={cn('text-[10px] font-semibold px-2 py-0.5 rounded', style.bg, style.text, style.border, 'border')}>
            {tier}
          </span>
        ))}
      </div>
    </motion.div>
  )
}
