import { motion } from 'framer-motion'
import { Monitor, AlertCircle } from 'lucide-react'
import {
  MonitoringKPIs,
  PriorityCustomerList,
  HighComplaintCustomers,
  HighDowntimeCustomers,
  IPLCIEPLCustomers,
  ExpiringContractCustomers,
  SimilarServiceCustomers,
  MonitoringInsightEngine,
} from '@/components/monitoring'
import { MONITORING_KPIS } from '@/components/monitoring/_monitoringMetrics'

// ─── Section label (matches existing dashboard convention) ────────────────────

function SectionLabel({ number, title, subtitle }: { number: number; title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="size-6 rounded-lg bg-gradient-to-br from-purple-600/30 to-pink-600/30 border border-purple-500/30 flex items-center justify-center text-[10px] font-bold text-purple-300 shrink-0">
        {number}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3">
          <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-widest">{title}</p>
          {subtitle && <p className="text-[10px] text-zinc-700">{subtitle}</p>}
          <div className="flex-1 h-px bg-zinc-800/60" />
        </div>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function CustomerMonitoringCenter() {
  const kpis = MONITORING_KPIS

  return (
    <div className="p-6 space-y-8">
      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex items-start justify-between gap-4"
      >
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <div className="size-7 rounded-lg bg-orange-500/20 flex items-center justify-center">
              <Monitor size={14} className="text-orange-400" />
            </div>
            Customer Monitoring Center
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            Complaint-driven risk monitoring · Downtime analysis · PGNCOM SCS Division · Jan–May 2026
          </p>
        </div>

        {kpis.alert > 0 && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-semibold shrink-0">
            <AlertCircle size={12} />
            {kpis.alert} Alert Customer{kpis.alert > 1 ? 's' : ''} — Action Required
          </div>
        )}
      </motion.div>

      {/* Section 1 — Overview KPIs */}
      <section>
        <SectionLabel number={1} title="Monitoring Overview" subtitle={`${kpis.total} customers · ${kpis.totalTickets.toLocaleString()} complaint tickets`} />
        <MonitoringKPIs />
      </section>

      {/* Section 2 — Priority Customer List */}
      <section>
        <SectionLabel number={2} title="Priority Customer List" subtitle="Sorted by monitoring score — click any row to open Customer 360" />
        <PriorityCustomerList />
      </section>

      {/* Section 3 — High Complaint */}
      <section>
        <SectionLabel number={3} title="High Complaint Customers" subtitle={`${kpis.highComplaint} customers with >30 tickets`} />
        <HighComplaintCustomers />
      </section>

      {/* Section 4 — High Downtime */}
      <section>
        <SectionLabel number={4} title="High Downtime Customers" subtitle={`${kpis.totalDowntimeH.toLocaleString()}h total accumulated downtime`} />
        <HighDowntimeCustomers />
      </section>

      {/* Section 5 — IPLC / IEPL */}
      <section>
        <SectionLabel number={5} title="IPLC / IEPL Customers" subtitle={`${kpis.iplcCount} IPLC · ${kpis.ieplCount} IEPL — international service monitoring`} />
        <IPLCIEPLCustomers />
      </section>

      {/* Section 6 — Similar Service Risk Clusters */}
      <section>
        <SectionLabel number={6} title="Similar Service Customers" subtitle="Customers sharing infrastructure — shared fault risk clusters" />
        <SimilarServiceCustomers />
      </section>

      {/* Section 7 — Expiring Contracts */}
      <section>
        <SectionLabel
          number={7}
          title="Expiring Contract Customers"
          subtitle={kpis.expiringContract > 0 ? `${kpis.expiringContract} customers at dual complaint + contract risk` : 'No contracts expiring within 90 days'}
        />
        <ExpiringContractCustomers />
      </section>

      {/* Section 8 — Insights */}
      <section>
        <SectionLabel number={8} title="Customer Monitoring Insights" subtitle="Data-driven analysis and recommended actions" />
        <MonitoringInsightEngine />
      </section>
    </div>
  )
}
