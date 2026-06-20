import { motion, AnimatePresence } from 'framer-motion'
import { X, FileText, Building2, Calendar, DollarSign, Activity, AlertCircle, Shield, RefreshCw } from 'lucide-react'
import { Progress, Badge } from '@/components/ui'
import { formatCurrency, formatDate } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'
import { cn } from '@/utils/formatters'
import type { EnrichedContract } from './_contractMetrics'
import { CHURN_COLOR, RENEWAL_BAND_COLOR } from './_contractMetrics'

interface Props {
  contract: EnrichedContract | null
  onClose: () => void
}

function Row({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 border-b border-zinc-800/50 last:border-0">
      <p className="text-[10px] text-zinc-500 font-medium uppercase tracking-wide shrink-0 mt-0.5">{label}</p>
      <div className="text-right">
        <p className="text-xs text-zinc-200 font-semibold">{value}</p>
        {sub && <p className="text-[10px] text-zinc-600 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

function ScoreMeter({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <p className="text-[10px] text-zinc-500">{label}</p>
        <p className="text-xs font-bold" style={{ color }}>{value}</p>
      </div>
      <Progress value={value} size="sm" color={color} />
    </div>
  )
}

export function Contract360Modal({ contract: c, onClose }: Props) {
  return (
    <AnimatePresence>
      {c && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            key="panel"
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#111113] border-l border-zinc-800 z-50 overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-[#111113]/95 backdrop-blur-sm px-5 pt-5 pb-4 border-b border-zinc-800 z-10">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="size-6 rounded-lg bg-purple-500/20 flex items-center justify-center shrink-0">
                      <FileText size={12} className="text-purple-400" />
                    </div>
                    <p className="text-[9px] font-semibold text-purple-400 uppercase tracking-widest">Contract 360</p>
                  </div>
                  <p className="text-sm font-bold text-white leading-tight truncate">{c.projectName}</p>
                  <p className="text-xs text-zinc-500 mt-0.5 truncate">{c.customerName}</p>
                </div>
                <button
                  onClick={onClose}
                  className="size-8 rounded-xl bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center shrink-0 transition-colors"
                >
                  <X size={14} className="text-zinc-400" />
                </button>
              </div>

              {/* Status + product badge */}
              <div className="flex items-center gap-2 mt-3">
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-md"
                  style={{ background: `${c.productColor}20`, color: c.productColor }}
                >
                  {c.productName}
                </span>
                <Badge
                  variant={c.status === 'Active' || c.status === 'Autorenewed' ? 'success' : c.status === 'Expiring' ? 'warning' : 'danger'}
                  size="sm"
                >
                  {c.status}
                </Badge>
                {c.daysRemaining !== null && (
                  <span className={cn(
                    'text-[9px] font-bold px-1.5 py-0.5 rounded-md',
                    c.daysRemaining <= 30 ? 'bg-red-500/15 text-red-300' :
                    c.daysRemaining <= 90 ? 'bg-amber-500/15 text-amber-300' :
                    'bg-zinc-700/50 text-zinc-400'
                  )}>
                    {c.daysRemaining}d left
                  </span>
                )}
              </div>
            </div>

            <div className="p-5 space-y-5">
              {/* Contract Identity */}
              <div>
                <p className="text-[9px] font-semibold text-zinc-600 uppercase tracking-widest mb-2">Contract Details</p>
                <div className="bg-zinc-900/50 rounded-xl p-4">
                  <Row label="Contract No." value={c.contractNumber ?? '—'} />
                  <Row label="Customer" value={c.customerName} sub={`${c.divisionCode} · ${c.industryName}`} />
                  <Row label="Product" value={c.productName} sub={`Area: ${c.areaName}`} />
                  <Row label="Project Name" value={c.projectName.length > 35 ? c.projectName.slice(0, 35) + '…' : c.projectName} />
                  <Row label="Start Date" value={c.startDate ? formatDate(c.startDate) : '—'} />
                  <Row
                    label="End Date"
                    value={c.endDate === 'Autorenewed' ? 'Auto-renewed' : c.endDate ? formatDate(c.endDate) : '—'}
                    sub={c.durationDays !== null ? `${Math.round(c.durationDays / 30)} months duration` : undefined}
                  />
                </div>
              </div>

              {/* Financial */}
              <div>
                <p className="text-[9px] font-semibold text-zinc-600 uppercase tracking-widest mb-2">Financial Summary</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { icon: <DollarSign size={12} />, label: 'Contract Value', value: formatCurrency(c.contractValue, true), color: COLORS.primary },
                    { icon: <RefreshCw size={12} />, label: 'Monthly MRC', value: formatCurrency(c.mrc, true) + '/mo', color: COLORS.success },
                    { icon: <Activity size={12} />, label: '2026 Revenue', value: formatCurrency(c.total2026, true), color: COLORS.secondary },
                    { icon: <DollarSign size={12} />, label: 'OTC', value: c.otc > 0 ? formatCurrency(c.otc, true) : '—', color: COLORS.accent },
                  ].map(({ icon, label, value, color }) => (
                    <div key={label} className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800">
                      <div className="flex items-center gap-1.5 mb-1" style={{ color }}>
                        {icon}
                        <p className="text-[9px] text-zinc-500">{label}</p>
                      </div>
                      <p className="text-sm font-bold text-white">{value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Health & Risk */}
              <div>
                <p className="text-[9px] font-semibold text-zinc-600 uppercase tracking-widest mb-2">Health & Risk Scores</p>
                <div className="bg-zinc-900/50 rounded-xl p-4 space-y-3">
                  <ScoreMeter
                    label="Unified Health Score"
                    value={c.unifiedHealthScore}
                    color={c.unifiedHealthScore >= 75 ? COLORS.success : c.unifiedHealthScore >= 50 ? COLORS.warning : COLORS.danger}
                  />
                  <ScoreMeter
                    label="Contract Health Score"
                    value={c.contractHealthScore}
                    color={c.contractHealthScore >= 75 ? COLORS.success : c.contractHealthScore >= 50 ? COLORS.warning : COLORS.danger}
                  />
                  <ScoreMeter
                    label="Service Quality Score"
                    value={c.serviceQualityScore}
                    color={c.serviceQualityScore >= 75 ? COLORS.success : c.serviceQualityScore >= 50 ? COLORS.warning : COLORS.danger}
                  />
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <div className="p-2 rounded-xl bg-zinc-800/50 text-center">
                      <p className="text-[9px] text-zinc-600 mb-1">Churn Risk</p>
                      <span
                        className="text-xs font-bold px-2 py-0.5 rounded-lg"
                        style={{ background: `${CHURN_COLOR[c.churnRiskLevel]}20`, color: CHURN_COLOR[c.churnRiskLevel] }}
                      >
                        {c.churnRiskLevel}
                      </span>
                    </div>
                    <div className="p-2 rounded-xl bg-zinc-800/50 text-center">
                      <p className="text-[9px] text-zinc-600 mb-1">Renewal Probability</p>
                      <span
                        className="text-xs font-bold px-2 py-0.5 rounded-lg"
                        style={{ background: `${RENEWAL_BAND_COLOR[c.renewalProbabilityBand]}20`, color: RENEWAL_BAND_COLOR[c.renewalProbabilityBand] }}
                      >
                        {c.renewalProbabilityBand} ({c.renewalProbability}%)
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Complaint & Downtime */}
              <div>
                <p className="text-[9px] font-semibold text-zinc-600 uppercase tracking-widest mb-2">Service Quality Intelligence</p>
                <div className="bg-zinc-900/50 rounded-xl p-4">
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="text-center">
                      <AlertCircle size={14} className={cn('mx-auto mb-1', c.hasHighComplaint ? 'text-orange-400' : 'text-zinc-600')} />
                      <p className="text-lg font-bold text-white">{c.complaintCount}</p>
                      <p className="text-[9px] text-zinc-600">Tickets Jan–May</p>
                      {c.hasHighComplaint && <p className="text-[9px] text-orange-400 font-semibold mt-0.5">HIGH VOLUME</p>}
                    </div>
                    <div className="text-center">
                      <Activity size={14} className={cn('mx-auto mb-1', c.hasHighDowntime ? 'text-red-400' : 'text-zinc-600')} />
                      <p className="text-lg font-bold text-white">{c.downtimeHours}h</p>
                      <p className="text-[9px] text-zinc-600">Total Downtime</p>
                      {c.hasHighDowntime && <p className="text-[9px] text-red-400 font-semibold mt-0.5">HIGH DOWNTIME</p>}
                    </div>
                  </div>
                  <ScoreMeter label="Complaint Frequency Score" value={c.complaintFrequency} color={c.complaintFrequency >= 70 ? COLORS.success : COLORS.warning} />
                  <div className="mt-2">
                    <ScoreMeter label="Downtime Impact Score" value={c.downtimeImpact} color={c.downtimeImpact >= 70 ? COLORS.success : COLORS.warning} />
                  </div>
                </div>
              </div>

              {/* Renewal Recommendation */}
              <div className={cn(
                'p-4 rounded-xl border',
                c.renewalProbabilityBand === 'Very High' || c.renewalProbabilityBand === 'High'
                  ? 'bg-emerald-500/8 border-emerald-500/25'
                  : c.renewalProbabilityBand === 'Medium'
                  ? 'bg-amber-500/8 border-amber-500/25'
                  : 'bg-red-500/8 border-red-500/25'
              )}>
                <div className="flex items-center gap-2 mb-2">
                  <Shield size={13} style={{ color: RENEWAL_BAND_COLOR[c.renewalProbabilityBand] }} />
                  <p className="text-xs font-semibold" style={{ color: RENEWAL_BAND_COLOR[c.renewalProbabilityBand] }}>
                    Renewal Recommendation
                  </p>
                </div>
                <p className="text-[10px] text-zinc-400 leading-relaxed">
                  {c.renewalProbabilityBand === 'Very High'
                    ? 'High renewal confidence. Standard renewal process — confirm terms 90 days ahead.'
                    : c.renewalProbabilityBand === 'High'
                    ? 'Good renewal candidate. Begin discussions 60 days ahead and confirm satisfaction.'
                    : c.renewalProbabilityBand === 'Medium'
                    ? 'Renewal at risk. Schedule executive check-in, address any service quality issues.'
                    : 'High churn risk. Immediate intervention required — escalate to management and address service quality.'
                  }
                  {c.hasHighComplaint && ' Service quality review is mandatory before renewal discussion.'}
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
