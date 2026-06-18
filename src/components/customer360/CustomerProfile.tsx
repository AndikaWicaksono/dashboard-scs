import { motion } from 'framer-motion'
import {
  Building2, MapPin, Users, FileText, TrendingUp,
  ShieldCheck, ShieldAlert, Shield, ShieldX, Star, Briefcase,
} from 'lucide-react'
import type { Customer } from '@/types'
import { industryMap, areaMap, divisionMap, amMap } from '@/data'
import { Badge, Avatar, Progress } from '@/components/ui'
import { formatCurrency } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

interface Props {
  customer: Customer
}

function healthLabel(score: number) {
  if (score >= 85) return { label: 'Excellent', color: COLORS.success, icon: <ShieldCheck size={13} /> }
  if (score >= 65) return { label: 'Good', color: COLORS.primary, icon: <Shield size={13} /> }
  if (score >= 40) return { label: 'Warning', color: COLORS.warning, icon: <ShieldAlert size={13} /> }
  return { label: 'Critical', color: COLORS.danger, icon: <ShieldX size={13} /> }
}

const SEGMENT_STYLE: Record<string, { bg: string; text: string }> = {
  'PGN Group':       { bg: 'bg-blue-500/10',     text: 'text-blue-400' },
  'Pertamina Group': { bg: 'bg-emerald-500/10',  text: 'text-emerald-400' },
  'Pihak ke 3':      { bg: 'bg-zinc-700/40',     text: 'text-zinc-400' },
}

export function CustomerProfile({ customer }: Props) {
  const industry  = industryMap.get(customer.industryId)
  const area      = areaMap.get(customer.areaId)
  const division  = divisionMap.get(customer.divisionId)
  const am        = customer.accountManagerId ? amMap.get(customer.accountManagerId) : null
  const health    = healthLabel(customer.healthScore)
  const seg       = SEGMENT_STYLE[customer.businessEntityType] ?? SEGMENT_STYLE['Pihak ke 3']
  const riskVar   = customer.riskLevel === 'Low' ? 'success' as const
                  : customer.riskLevel === 'Medium' ? 'warning' as const
                  : 'danger' as const

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="relative bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      {/* Gradient accent bar */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 via-pink-500 to-transparent" />

      {/* Background glow */}
      <div className="absolute -top-20 -left-20 size-64 rounded-full bg-purple-500/5 blur-3xl pointer-events-none" />

      <div className="relative p-6">
        <div className="flex flex-col sm:flex-row gap-5">
          {/* Avatar */}
          <div className="shrink-0">
            <Avatar name={customer.name} size="xl" />
          </div>

          {/* Identity */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-start gap-2 mb-1">
              <h2 className="text-xl font-bold text-white leading-tight">{customer.name}</h2>
              <Badge variant={riskVar} size="sm" dot>{customer.riskLevel} Risk</Badge>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 mb-3">
              {industry && (
                <span className="flex items-center gap-1">
                  <Building2 size={11} />
                  {industry.subName}
                </span>
              )}
              {area && (
                <span className="flex items-center gap-1">
                  <MapPin size={11} />
                  {area.name}
                </span>
              )}
              {division && (
                <span className="flex items-center gap-1">
                  <Briefcase size={11} />
                  {division.name}
                </span>
              )}
              {am && (
                <span className="flex items-center gap-1">
                  <Star size={11} />
                  AM: {am.fullName}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full ${seg.bg} ${seg.text}`}>
                {customer.businessEntityType === 'Pihak ke 3' ? 'External Customer' : customer.businessEntityType}
              </span>
              <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-400">
                {customer.customerType}
              </span>
              {customer.accountNumber && (
                <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-500">
                  Acct #{customer.accountNumber}
                </span>
              )}
            </div>
          </div>

          {/* KPI stats row */}
          <div className="flex sm:flex-col gap-4 sm:gap-0 sm:divide-y sm:divide-zinc-800 shrink-0">
            <div className="sm:pb-3">
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-0.5">Revenue YTD</p>
              <p className="text-lg font-bold text-white tabular-nums">{formatCurrency(customer.totalRevenue2026, true)}</p>
            </div>
            <div className="sm:py-3">
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-0.5">Contracts</p>
              <p className="text-lg font-bold text-white">{customer.contractCount}
                <span className="text-xs text-zinc-500 font-normal ml-1">({customer.activeContractCount} active)</span>
              </p>
            </div>
            <div className="sm:pt-3">
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">Health Score</p>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold" style={{ color: health.color }}>{customer.healthScore}</span>
                <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold" style={{ color: health.color, background: `${health.color}18` }}>
                  {health.icon}
                  {health.label}
                </div>
              </div>
              <Progress value={customer.healthScore} size="sm" color={health.color} className="mt-1.5 w-28" />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
