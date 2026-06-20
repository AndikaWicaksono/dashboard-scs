import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Lightbulb, ChevronRight, AlertCircle, AlertTriangle, Info, Shield, ArrowRight } from 'lucide-react'
import { cn } from '@/utils/formatters'
import { MONITORING_INSIGHTS } from './_monitoringMetrics'
import type { MonitoringInsight } from './_monitoringMetrics'
import { COLORS } from '@/constants/colors'

const PRIORITY_CONFIG = {
  critical: { color: '#DC2626', label: 'Critical', icon: AlertCircle },
  high:     { color: '#F97316', label: 'High',     icon: AlertTriangle },
  medium:   { color: '#F59E0B', label: 'Medium',   icon: AlertTriangle },
  info:     { color: '#3B82F6', label: 'Info',     icon: Info },
} as const

function InsightCard({ insight, idx }: { insight: MonitoringInsight; idx: number }) {
  const [open, setOpen] = useState(idx < 2)
  const cfg = PRIORITY_CONFIG[insight.priority]
  const Icon = cfg.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.06 }}
      className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl overflow-hidden"
      style={{ boxShadow: idx < 2 ? `0 0 0 1px ${cfg.color}20` : undefined }}
    >
      {/* Header row */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-start gap-3 px-4 py-3.5 hover:bg-zinc-800/30 transition-colors text-left"
      >
        {/* Priority icon */}
        <div className="size-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5" style={{ background: `${cfg.color}18` }}>
          <Icon size={13} style={{ color: cfg.color }} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full uppercase" style={{ background: `${cfg.color}18`, color: cfg.color }}>
              {cfg.label}
            </span>
            <span className="text-[9px] text-zinc-600 font-medium uppercase tracking-wider">{insight.category}</span>
          </div>
          <p className="text-sm font-semibold text-white mt-1 leading-snug">{insight.headline}</p>
        </div>

        <motion.span
          animate={{ rotate: open ? 90 : 0 }}
          transition={{ duration: 0.18 }}
          className="text-zinc-600 shrink-0 mt-1"
        >
          <ChevronRight size={15} />
        </motion.span>
      </button>

      {/* Expanded body */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 border-t border-zinc-800/60 pt-3 space-y-3">
              <p className="text-xs text-zinc-400 leading-relaxed">{insight.detail}</p>
              <div className="flex items-start gap-2 px-3 py-2.5 bg-zinc-800/40 rounded-lg border border-zinc-700/40">
                <ArrowRight size={12} className="text-purple-400 shrink-0 mt-0.5" />
                <p className="text-xs font-semibold text-purple-300">{insight.action}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ─── Summary pills ─────────────────────────────────────────────────────────────

function SummaryPill({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-zinc-900/60 border border-zinc-800/60 rounded-xl">
      <div className="size-2 rounded-full" style={{ background: color }} />
      <span className="text-[10px] font-semibold" style={{ color }}>{count}</span>
      <span className="text-[10px] text-zinc-500">{label}</span>
    </div>
  )
}

// ─── Link to Retention Intelligence ───────────────────────────────────────────

function RetentionLink() {
  const navigate = useNavigate()
  return (
    <motion.button
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.4 }}
      onClick={() => navigate('/customer-risk/retention')}
      className="w-full flex items-center gap-3 px-4 py-3 bg-purple-600/10 border border-purple-500/20 rounded-xl hover:bg-purple-600/15 hover:border-purple-500/40 transition-all group"
    >
      <div className="size-8 rounded-lg bg-purple-500/20 flex items-center justify-center shrink-0">
        <Shield size={15} className="text-purple-400" />
      </div>
      <div className="flex-1 text-left min-w-0">
        <p className="text-sm font-semibold text-purple-300">View Retention Intelligence</p>
        <p className="text-[10px] text-zinc-500">Cross-reference complaint risk with CRM contract renewal risk</p>
      </div>
      <ArrowRight size={15} className="text-purple-500 group-hover:translate-x-1 transition-transform shrink-0" />
    </motion.button>
  )
}

// ─── Main export ───────────────────────────────────────────────────────────────

export function MonitoringInsightEngine() {
  const critical = MONITORING_INSIGHTS.filter(i => i.priority === 'critical').length
  const high     = MONITORING_INSIGHTS.filter(i => i.priority === 'high').length
  const medium   = MONITORING_INSIGHTS.filter(i => i.priority === 'medium').length
  const info     = MONITORING_INSIGHTS.filter(i => i.priority === 'info').length

  return (
    <div className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-800/60">
        <div className="size-8 rounded-xl bg-purple-500/20 flex items-center justify-center shrink-0">
          <Lightbulb size={15} className="text-purple-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white">Customer Monitoring Insights</p>
          <p className="text-[10px] text-zinc-500">AI-assisted analysis of complaint patterns, downtime risk, and CRM coverage gaps</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {critical > 0 && <SummaryPill label="Critical" count={critical} color="#DC2626" />}
          {high     > 0 && <SummaryPill label="High"     count={high}     color="#F97316" />}
          {medium   > 0 && <SummaryPill label="Medium"   count={medium}   color="#F59E0B" />}
          {info     > 0 && <SummaryPill label="Info"     count={info}     color="#3B82F6" />}
        </div>
      </div>

      {/* Insight cards */}
      <div className="p-4 space-y-2.5">
        {MONITORING_INSIGHTS.map((ins, i) => <InsightCard key={ins.id} insight={ins} idx={i} />)}
      </div>

      {/* Retention link */}
      <div className="px-4 pb-4">
        <RetentionLink />
      </div>
    </div>
  )
}
