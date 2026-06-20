import { customerMonitoring, customers, amMap, productMap } from '@/data'
import type { CustomerMonitoring, MonitoringStatus } from '@/types'

// ─── Status / Class colour tokens ────────────────────────────────────────────

export const STATUS_COLOR: Record<MonitoringStatus, string> = {
  Critical: '#DC2626',
  Alert:    '#EF4444',
  Watch:    '#F97316',
  Green:    '#22C55E',
}

export const STATUS_BG: Record<MonitoringStatus, string> = {
  Critical: '#DC262618',
  Alert:    '#EF444418',
  Watch:    '#F9731618',
  Green:    '#22C55E18',
}

// ─── Customers grouped by monitoring status ───────────────────────────────────

const byStatus = (s: MonitoringStatus) =>
  customerMonitoring.filter(c => c.monitoringStatus === s)
                    .sort((a, b) => b.monitoringScore - a.monitoringScore)

export const ALERT_CUSTOMERS   = byStatus('Alert')
export const WATCH_CUSTOMERS   = byStatus('Watch')
export const GREEN_CUSTOMERS   = byStatus('Green')
export const CRITICAL_CUSTOMERS = byStatus('Critical')

// ─── Flagged subsets ──────────────────────────────────────────────────────────

export const HIGH_COMPLAINT_CUSTOMERS = customerMonitoring
  .filter(c => c.hasHighComplaint)
  .sort((a, b) => b.complaintCount - a.complaintCount)

export const HIGH_DOWNTIME_CUSTOMERS = customerMonitoring
  .filter(c => c.hasHighDowntime)
  .sort((a, b) => b.totalDowntimeMinutes - a.totalDowntimeMinutes)
  .slice(0, 20)

export const IPLC_CUSTOMERS = customerMonitoring
  .filter(c => c.isIPLC)
  .sort((a, b) => b.complaintCount - a.complaintCount)

export const IEPL_CUSTOMERS = customerMonitoring
  .filter(c => c.isIEPL)
  .sort((a, b) => b.complaintCount - a.complaintCount)

export const EXPIRING_CONTRACT_CUSTOMERS = customerMonitoring
  .filter(c => c.hasExpiringContract)
  .sort((a, b) => b.monitoringScore - a.monitoringScore)

// ─── Service category grouping (Similar Service risk clusters) ────────────────

function svcCategory(code: string): string {
  if (code.startsWith('DPLC'))  return 'DPLC'
  if (code.startsWith('IPLC'))  return 'IPLC'
  if (code.startsWith('MIX'))   return 'Mixed'
  if (code.startsWith('IPTR'))  return 'IP Transit'
  if (code.startsWith('ACCS'))  return 'Access'
  if (code.startsWith('EPLC'))  return 'IEPL'
  if (code.startsWith('PTLP') || code.startsWith('PTPL')) return 'Wireless'
  return 'Other'
}

const _svcMap = new Map<string, CustomerMonitoring[]>()
for (const c of customerMonitoring) {
  if (c.complaintCount === 0) continue
  const seen = new Set<string>()
  for (const svc of c.serviceTypes) {
    const cat = svcCategory(svc)
    if (seen.has(cat)) continue
    seen.add(cat)
    if (!_svcMap.has(cat)) _svcMap.set(cat, [])
    _svcMap.get(cat)!.push(c)
  }
}

export const SERVICE_GROUPS = [..._svcMap.entries()]
  .filter(([, cs]) => cs.length >= 2)
  .map(([category, cs]) => {
    const sorted = [...cs].sort((a, b) => b.complaintCount - a.complaintCount)
    const totalTickets   = cs.reduce((s, c) => s + c.complaintCount, 0)
    const totalDowntimeH = Math.round(cs.reduce((s, c) => s + c.totalDowntimeMinutes, 0) / 60)
    const alertCount     = cs.filter(c => c.monitoringStatus === 'Alert' || c.monitoringStatus === 'Critical').length
    return { category, customers: sorted, totalTickets, totalDowntimeH, alertCount }
  })
  .sort((a, b) => b.totalTickets - a.totalTickets)

// ─── Top-level KPIs ───────────────────────────────────────────────────────────

const allComplaintMinutes = customerMonitoring.reduce((s, c) => s + c.totalDowntimeMinutes, 0)

export const MONITORING_KPIS = {
  total:            customerMonitoring.length,
  critical:         CRITICAL_CUSTOMERS.length,
  alert:            ALERT_CUSTOMERS.length,
  watch:            WATCH_CUSTOMERS.length,
  green:            GREEN_CUSTOMERS.length,
  highComplaint:    HIGH_COMPLAINT_CUSTOMERS.length,
  highDowntime:     customerMonitoring.filter(c => c.hasHighDowntime).length,
  iplcCount:        IPLC_CUSTOMERS.length,
  ieplCount:        IEPL_CUSTOMERS.length,
  expiringContract: EXPIRING_CONTRACT_CUSTOMERS.length,
  totalDowntimeH:   Math.round(allComplaintMinutes / 60),
  totalTickets:     customerMonitoring.reduce((s, c) => s + c.complaintCount, 0),
  avgScore:         Math.round(customerMonitoring.reduce((s, c) => s + c.monitoringScore, 0) / customerMonitoring.length),
  inCRM:            customerMonitoring.filter(c => c.isInCRM).length,
  notInCRM:         customerMonitoring.filter(c => !c.isInCRM).length,
}

// ─── Insights generator ───────────────────────────────────────────────────────

export interface MonitoringInsight {
  id: string
  priority: 'critical' | 'high' | 'medium' | 'info'
  category: string
  headline: string
  detail: string
  action: string
}

export const MONITORING_INSIGHTS: MonitoringInsight[] = (() => {
  const insights: MonitoringInsight[] = []

  // Alert customers
  if (ALERT_CUSTOMERS.length > 0) {
    const names = ALERT_CUSTOMERS.slice(0, 3).map(c => c.customerName.replace(/^PT\.?\s*/i, '')).join(', ')
    insights.push({
      id: 'ins-alert',
      priority: 'critical',
      category: 'Priority Action',
      headline: `${ALERT_CUSTOMERS.length} customers on Alert — immediate review required`,
      detail: `${names}${ALERT_CUSTOMERS.length > 3 ? ` and ${ALERT_CUSTOMERS.length - 3} more` : ''} have monitoring scores ≥51. These customers have critical complaint or downtime patterns that exceed acceptable thresholds.`,
      action: 'Schedule account review meetings within 48 hours',
    })
  }

  // Highest complaint customer
  const topComplaint = HIGH_COMPLAINT_CUSTOMERS[0]
  if (topComplaint) {
    const crmStatus = topComplaint.isInCRM ? 'CRM customer' : 'not yet in CRM'
    insights.push({
      id: 'ins-top-complaint',
      priority: 'high',
      category: 'Complaint Volume',
      headline: `${topComplaint.customerName} leads with ${topComplaint.complaintCount} tickets (Jan–May 2026)`,
      detail: `RFO rate: ${topComplaint.rfoCount > 0 ? Math.round((topComplaint.rfoCount / topComplaint.complaintCount) * 100) : 0}%. Total downtime: ${Math.round(topComplaint.totalDowntimeMinutes / 60)}h. This customer is ${crmStatus}. High frequency indicates recurring infrastructure issues on shared segments.`,
      action: topComplaint.isInCRM ? 'Escalate to Account Manager for SLA review' : 'Add to CRM and assign Account Manager immediately',
    })
  }

  // IPLC-specific risk
  if (IPLC_CUSTOMERS.length > 0) {
    const iplcTickets = IPLC_CUSTOMERS.reduce((s, c) => s + c.complaintCount, 0)
    const iplcDowntimeH = Math.round(IPLC_CUSTOMERS.reduce((s, c) => s + c.totalDowntimeMinutes, 0) / 60)
    insights.push({
      id: 'ins-iplc',
      priority: 'high',
      category: 'IPLC Risk',
      headline: `${IPLC_CUSTOMERS.length} IPLC customers generated ${iplcTickets} tickets — ${iplcDowntimeH}h total downtime`,
      detail: `International private leased circuit customers are high-revenue and high-SLA. Any downtime on IPLC services has direct financial and reputational impact on PGNCOM's international connectivity offering.`,
      action: 'Review IPLC SLA compliance reports and identify root-cause patterns',
    })
  }

  // High downtime not in CRM
  const unmatchedHighDowntime = HIGH_DOWNTIME_CUSTOMERS.filter(c => !c.isInCRM && c.totalDowntimeMinutes > 10000)
  if (unmatchedHighDowntime.length > 0) {
    insights.push({
      id: 'ins-unmatched-downtime',
      priority: 'high',
      category: 'CRM Gap',
      headline: `${unmatchedHighDowntime.length} high-downtime customers are not in CRM`,
      detail: `These customers have significant downtime records (>167h each) but are not linked to any CRM account, meaning there is no Account Manager ownership, contract tracking, or SLA governance for them.`,
      action: 'Identify and onboard these customers into CRM with contract and AM assignment',
    })
  }

  // Expiring contracts
  if (EXPIRING_CONTRACT_CUSTOMERS.length > 0) {
    const names = EXPIRING_CONTRACT_CUSTOMERS.map(c => c.customerName.replace(/^PT\.?\s*/i, '')).join(', ')
    const totalRev = EXPIRING_CONTRACT_CUSTOMERS.reduce((s, c) => s + c.totalRevenue2026, 0)
    insights.push({
      id: 'ins-expiring',
      priority: 'high',
      category: 'Contract Risk',
      headline: `${EXPIRING_CONTRACT_CUSTOMERS.length} monitored customers have contracts expiring within 90 days`,
      detail: `${names}. Combined 2026 YTD revenue: Rp ${(totalRev / 1_000_000_000).toFixed(1)}B. These customers also have active complaint records, making them churn-vulnerable at renewal time.`,
      action: 'Initiate renewal conversations immediately — include service quality resolution roadmap',
    })
  }

  // No-action complaint pattern
  const noActionCust = customerMonitoring.filter(c => c.complaintCount > 5)
  const avgNoActionRate = noActionCust.length > 0
    ? Math.round(noActionCust.reduce((s, c) => {
        // Approximate no_action rate from faultTypeBreakdown proxies
        const partner = c.cableOwnerBreakdown.PARTNER
        const total   = c.complaintCount
        return s + (partner / total) * 100
      }, 0) / noActionCust.length)
    : 0
  if (avgNoActionRate > 10) {
    insights.push({
      id: 'ins-partner-cable',
      priority: 'medium',
      category: 'Infrastructure',
      headline: `~${avgNoActionRate}% of incidents involve PARTNER cable infrastructure — outside PGNCOM control`,
      detail: `A significant portion of downtime is caused by third-party (partner) cable infrastructure. While PGNCOM cannot resolve these directly, proactive SLA monitoring and escalation protocols can reduce mean-time-to-restore.`,
      action: 'Establish partner SLA dashboard and escalation protocol with NOC team',
    })
  }

  // DPLC03 dominance
  const dplcGroup = SERVICE_GROUPS.find(g => g.category === 'DPLC')
  if (dplcGroup) {
    insights.push({
      id: 'ins-dplc',
      priority: 'medium',
      category: 'Service Risk',
      headline: `DPLC services account for the highest complaint volume across ${dplcGroup.customers.length} customers`,
      detail: `DPLC customers collectively generated ${dplcGroup.totalTickets} tickets with ${dplcGroup.totalDowntimeH}h downtime. DPLC03 is the single highest-complaint service code. Infrastructure redundancy on DPLC backbone segments should be reviewed.`,
      action: 'Conduct DPLC network health audit and prioritise redundancy upgrades',
    })
  }

  // CRM coverage gap
  const notInCRM = customerMonitoring.filter(c => !c.isInCRM && c.complaintCount >= 10)
  if (notInCRM.length > 0) {
    insights.push({
      id: 'ins-crm-gap',
      priority: 'medium',
      category: 'CRM Coverage',
      headline: `${notInCRM.length} medium-to-high complaint customers have no CRM representation`,
      detail: `These customers exist in the NOC complaint system but not in the CRM. Without CRM coverage there is no contract, revenue, or account manager data — making proactive retention and upsell impossible.`,
      action: 'Assign CRM discovery sprint to map unmatched customers to existing or new accounts',
    })
  }

  // RFO rate insight
  const highRfoCustomers = customerMonitoring.filter(c => c.complaintCount > 5 && (c.rfoCount / c.complaintCount) > 0.7)
  if (highRfoCustomers.length > 0) {
    insights.push({
      id: 'ins-rfo',
      priority: 'info',
      category: 'Fault Pattern',
      headline: `${highRfoCustomers.length} customers have RFO rates above 70% — recurring physical-layer faults`,
      detail: `High RFO (Reason for Outage) rates indicate repeated physical-layer incidents on the same circuits. This pattern suggests infrastructure degradation rather than one-off incidents. Customers: ${highRfoCustomers.slice(0,3).map(c => c.customerName.replace(/^PT\.?\s*/i,'')).join(', ')}.`,
      action: 'Schedule fiber inspection and preventive maintenance for affected cable segments',
    })
  }

  return insights
})()
