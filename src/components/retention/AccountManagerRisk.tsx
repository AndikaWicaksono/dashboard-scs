import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Briefcase, AlertCircle } from 'lucide-react'
import { customers, accountManagers, amMap, divisionMap } from '@/data'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

interface AMRisk {
  id: string
  name: string
  divisionCode: string
  customerCount: number
  revManaged: number
  revAtRisk: number
  riskExposurePct: number
  criticalCount: number
  highCount: number
}

export function AccountManagerRisk() {
  const amRisks = useMemo<AMRisk[]>(() => {
    return accountManagers
      .map(am => {
        const amCustomers = customers.filter(c => c.accountManagerId === am.id)
        const atRisk = amCustomers.filter(c => c.riskLevel === 'High' || c.riskLevel === 'Critical')
        const critical = amCustomers.filter(c => c.riskLevel === 'Critical')
        const high = amCustomers.filter(c => c.riskLevel === 'High')
        const revManaged = amCustomers.reduce((s, c) => s + c.totalRevenue2026, 0)
        const revAtRisk = atRisk.reduce((s, c) => s + c.totalRevenue2026, 0)
        const div = divisionMap.get(am.divisionId)
        return {
          id: am.id,
          name: am.name,
          divisionCode: div?.code ?? am.divisionId,
          customerCount: amCustomers.length,
          revManaged,
          revAtRisk,
          riskExposurePct: revManaged > 0 ? (revAtRisk / revManaged) * 100 : 0,
          criticalCount: critical.length,
          highCount: high.length,
        }
      })
      .filter(am => am.customerCount > 0)
      .sort((a, b) => b.revAtRisk - a.revAtRisk)
  }, [])

  const maxAtRisk = Math.max(...amRisks.map(a => a.revAtRisk), 1)

  function riskBarColor(pct: number) {
    if (pct >= 60) return COLORS.danger
    if (pct >= 40) return '#F97316'
    if (pct >= 20) return COLORS.warning
    return COLORS.success
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <Briefcase size={14} className="text-purple-400" />
        <div>
          <h3 className="text-sm font-semibold text-white">Account Manager Risk Analysis</h3>
          <p className="text-xs text-zinc-500 mt-0.5">Revenue at risk per account manager</p>
        </div>
      </div>

      <div className="space-y-3">
        {amRisks.map((am, i) => (
          <motion.div
            key={am.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className={cn(
              'border rounded-xl p-3 transition-colors',
              am.criticalCount > 0
                ? 'border-red-500/20 bg-red-500/3 hover:border-red-500/30'
                : am.highCount > 0
                ? 'border-orange-500/20 bg-orange-500/3 hover:border-orange-500/30'
                : 'border-zinc-800/60 hover:border-zinc-700/60'
            )}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <div className="size-7 rounded-lg bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-400">
                  #{i + 1}
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">{am.name}</p>
                  <p className="text-[10px] text-zinc-500">{am.divisionCode} · {am.customerCount} customers</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {am.criticalCount > 0 && (
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-red-400 bg-red-500/10 px-2 py-0.5 rounded-lg">
                    <AlertCircle size={9} />
                    {am.criticalCount} Critical
                  </div>
                )}
                {am.highCount > 0 && (
                  <div className="text-[10px] font-semibold text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-lg">
                    {am.highCount} High
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-2">
              <div>
                <p className="text-[9px] text-zinc-600 uppercase tracking-wide">Revenue Managed</p>
                <p className="text-xs font-semibold text-white">{formatCurrency(am.revManaged, true)}</p>
              </div>
              <div>
                <p className="text-[9px] text-zinc-600 uppercase tracking-wide">Revenue At Risk</p>
                <p className="text-xs font-semibold" style={{ color: riskBarColor(am.riskExposurePct) }}>
                  {am.revAtRisk > 0 ? formatCurrency(am.revAtRisk, true) : '—'}
                </p>
              </div>
              <div>
                <p className="text-[9px] text-zinc-600 uppercase tracking-wide">Risk Exposure</p>
                <p className="text-xs font-semibold" style={{ color: riskBarColor(am.riskExposurePct) }}>
                  {am.riskExposurePct.toFixed(1)}%
                </p>
              </div>
            </div>

            {/* Risk exposure bar */}
            <div className="h-1.5 bg-zinc-800/60 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(am.revAtRisk / maxAtRisk) * 100}%` }}
                transition={{ duration: 0.8, delay: 0.1 + i * 0.06, ease: 'easeOut' }}
                className="h-full rounded-full"
                style={{ background: riskBarColor(am.riskExposurePct) }}
              />
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
