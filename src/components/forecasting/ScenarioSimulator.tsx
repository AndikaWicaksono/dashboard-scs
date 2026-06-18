import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sliders, RefreshCw, TrendingUp, TrendingDown, DollarSign, ShieldAlert } from 'lucide-react'
import {
  YEAREND_EXPECTED,
  REVENUE_AT_RISK,
  TOTAL_ACTUAL_YTD,
  EXPIRING_MRC_180,
  TOTAL_CROSS_SELL_MRC,
  DEFAULT_RENEWAL_RATE,
  DEFAULT_CHURN_RATE,
  MONTHLY_BASELINE,
} from './_forecastMetrics'
import { formatCurrency, cn } from '@/utils/formatters'

interface SliderConfig {
  id: string
  label: string
  subLabel: string
  min: number
  max: number
  step: number
  unit: string
  color: string
  track: string
}

const SLIDERS: SliderConfig[] = [
  {
    id: 'renewal',
    label: 'Renewal Rate',
    subLabel: 'Percentage of expiring contracts successfully renewed',
    min: 80, max: 100, step: 1, unit: '%',
    color: 'text-green-400', track: '#22C55E',
  },
  {
    id: 'crosssell',
    label: 'Cross-Sell Success Rate',
    subLabel: 'Percentage of cross-sell MRC potential converted',
    min: 0, max: 50, step: 1, unit: '%',
    color: 'text-purple-400', track: '#9333EA',
  },
  {
    id: 'churn',
    label: 'Churn Rate',
    subLabel: 'Percentage of customer revenue lost to churn',
    min: 0, max: 20, step: 1, unit: '%',
    color: 'text-red-400', track: '#EF4444',
  },
  {
    id: 'growth',
    label: 'Revenue Growth Rate',
    subLabel: 'Additional growth applied to baseline MRC for remaining 7 months',
    min: 0, max: 30, step: 1, unit: '%',
    color: 'text-cyan-400', track: '#06B6D4',
  },
]

interface SliderState {
  renewal: number
  crosssell: number
  churn: number
  growth: number
}

export function ScenarioSimulator() {
  const [state, setState] = useState<SliderState>({
    renewal:  DEFAULT_RENEWAL_RATE,
    crosssell: 10,
    churn:    DEFAULT_CHURN_RATE,
    growth:   5,
  })

  const result = useMemo(() => {
    const renewalDelta = EXPIRING_MRC_180 * 12 * ((state.renewal - DEFAULT_RENEWAL_RATE) / 100)
    const crossSellRevenue = (state.crosssell / 100) * TOTAL_CROSS_SELL_MRC * 12
    const churnLoss = -(state.churn / 100) * (TOTAL_ACTUAL_YTD / 5) * 7
    const growthRevenue = (state.growth / 100) * MONTHLY_BASELINE * 7

    const forecastRevenue = YEAREND_EXPECTED + renewalDelta + crossSellRevenue + churnLoss + growthRevenue
    const revenueAtRisk = Math.max(0, REVENUE_AT_RISK * (1 + state.churn / 100) - renewalDelta * 0.3)
    const netGrowth = forecastRevenue - TOTAL_ACTUAL_YTD

    return {
      forecastRevenue,
      revenueAtRisk,
      netGrowth,
      renewalImpact: renewalDelta,
      crossSellImpact: crossSellRevenue,
      churnImpact: churnLoss,
      growthImpact: growthRevenue,
      forecastVsExpected: forecastRevenue - YEAREND_EXPECTED,
    }
  }, [state])

  function handleSlider(id: keyof SliderState, value: number) {
    setState(prev => ({ ...prev, [id]: value }))
  }

  function handleReset() {
    setState({ renewal: DEFAULT_RENEWAL_RATE, crosssell: 10, churn: DEFAULT_CHURN_RATE, growth: 5 })
  }

  const impactCards = [
    {
      label: 'Forecast Revenue (Year-End)',
      value: result.forecastRevenue,
      vs: result.forecastVsExpected,
      icon: DollarSign,
      color: 'text-purple-400',
      bg: 'bg-purple-500/8 border-purple-500/20',
    },
    {
      label: 'Revenue at Risk',
      value: result.revenueAtRisk,
      vs: result.revenueAtRisk - REVENUE_AT_RISK,
      icon: ShieldAlert,
      color: 'text-red-400',
      bg: 'bg-red-500/8 border-red-500/20',
      invertPositive: true,
    },
    {
      label: 'Net Growth vs YTD',
      value: result.netGrowth,
      vs: result.netGrowth - (YEAREND_EXPECTED - TOTAL_ACTUAL_YTD),
      icon: result.netGrowth >= 0 ? TrendingUp : TrendingDown,
      color: result.netGrowth >= 0 ? 'text-green-400' : 'text-red-400',
      bg: result.netGrowth >= 0 ? 'bg-green-500/8 border-green-500/20' : 'bg-red-500/8 border-red-500/20',
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Sliders size={14} className="text-cyan-400" />
            Scenario Simulator
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Adjust assumptions below — revenue impact updates in real time
          </p>
        </div>
        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-zinc-200 border border-zinc-700 hover:border-zinc-500 transition-all"
        >
          <RefreshCw size={11} />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 px-5 pb-5">
        {/* Left: Sliders */}
        <div className="space-y-6">
          {SLIDERS.map(slider => {
            const currentVal = state[slider.id as keyof SliderState]
            const pct = ((currentVal - slider.min) / (slider.max - slider.min)) * 100
            return (
              <div key={slider.id}>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className={cn('text-sm font-semibold', slider.color)}>{slider.label}</p>
                    <p className="text-[10px] text-zinc-500">{slider.subLabel}</p>
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={currentVal}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      className={cn('text-lg font-bold tabular-nums', slider.color)}
                    >
                      {currentVal}{slider.unit}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <div className="relative">
                  <input
                    type="range"
                    min={slider.min}
                    max={slider.max}
                    step={slider.step}
                    value={currentVal}
                    onChange={e => handleSlider(slider.id as keyof SliderState, Number(e.target.value))}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer"
                    style={{
                      background: `linear-gradient(to right, ${slider.track} 0%, ${slider.track} ${pct}%, #27272A ${pct}%, #27272A 100%)`,
                    }}
                  />
                  <div className="flex justify-between text-[9px] text-zinc-600 mt-1">
                    <span>{slider.min}{slider.unit}</span>
                    <span>{slider.max}{slider.unit}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Right: Impact results */}
        <div className="space-y-4">
          {/* Main KPI cards */}
          <div className="grid grid-cols-1 gap-3">
            {impactCards.map((card, i) => {
              const CardIcon = card.icon
              const isPositiveDelta = (card.invertPositive ? -card.vs : card.vs) >= 0
              return (
                <AnimatePresence key={i} mode="wait">
                  <motion.div
                    key={`${card.label}-${Math.round(card.value / 1e8)}`}
                    initial={{ opacity: 0.8, scale: 0.99 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={cn('rounded-xl border p-4', card.bg)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider">{card.label}</p>
                        <p className={cn('text-xl font-bold mt-1', card.color)}>{formatCurrency(Math.abs(card.value), true)}</p>
                      </div>
                      <CardIcon size={16} className={cn('mt-1', card.color)} />
                    </div>
                    {Math.abs(card.vs) > 1e6 && (
                      <div className={cn('mt-2 text-[10px] flex items-center gap-1', isPositiveDelta ? 'text-green-400' : 'text-red-400')}>
                        {isPositiveDelta ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                        {isPositiveDelta ? '+' : ''}{formatCurrency(card.vs, true)} vs Expected scenario
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              )
            })}
          </div>

          {/* Impact breakdown */}
          <div className="rounded-xl bg-zinc-900/60 border border-zinc-800/60 p-4 space-y-2.5">
            <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider mb-3">Revenue Impact Breakdown</p>
            {[
              { label: 'Renewal Impact', value: result.renewalImpact, color: '#22C55E' },
              { label: 'Cross-Sell Revenue', value: result.crossSellImpact, color: '#9333EA' },
              { label: 'Churn Impact', value: result.churnImpact, color: '#EF4444' },
              { label: 'Growth Revenue', value: result.growthImpact, color: '#06B6D4' },
            ].map(row => (
              <div key={row.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: row.color }} />
                  <span className="text-xs text-zinc-400">{row.label}</span>
                </div>
                <span
                  className="text-xs font-semibold tabular-nums"
                  style={{ color: row.value >= 0 ? row.color : '#EF4444' }}
                >
                  {row.value >= 0 ? '+' : ''}{formatCurrency(row.value, true)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-zinc-800/60 px-5 py-3">
        <p className="text-[10px] text-zinc-600">
          Base forecast: {formatCurrency(YEAREND_EXPECTED, true)} · Adjust sliders to explore scenarios
        </p>
      </div>
    </motion.div>
  )
}
