// ─── Complaint Data Types (Phase 9 — Complaint Analytics) ────────────────────

export type FaultType = 'RFO' | 'IncidentReport' | 'NotSet' | 'Unknown'
export type ActionCategory = 'no_action' | 'splicing' | 'reroute' | 'fiber_recovery' | 'monitoring' | 'restart' | 'patch_jumper' | 'other'
export type CableOwner = 'PGNCOM' | 'PARTNER' | 'Unknown'
export type ComplaintClass = 'High' | 'Medium' | 'Low'
export type DowntimeClass = 'Critical' | 'High' | 'Medium' | 'Low'
export type MonitoringStatus = 'Critical' | 'Alert' | 'Watch' | 'Green'
export type SegmentRouteType = 'backbone' | 'metro' | 'lastmile' | 'international' | 'unknown'

export interface Complaint {
  id: string
  ticketId: number
  customerId: string | null
  customerName: string
  contactRef: string | null
  assignedTo: string | null
  problem: string | null
  detailProblem: string | null
  cids: string[]
  serviceCode: string | null
  serviceCategory: string
  productId: string | null
  cableOwner: CableOwner
  segmentId: string | null
  segmentRaw: string | null
  faultType: FaultType
  actionSolve: string | null
  actionCategory: ActionCategory
  submittedBy: string | null
  closedBy: string | null
  openDate: string | null
  closeDate: string | null
  downtimeMinutes: number | null
  downtimeHours: number | null
  downtimeRaw: string | null
  month: number | null
  year: number
}

export interface ComplaintCustomer {
  id: string
  customerName: string
  customerId: string | null
  isInCRM: boolean
  totalTickets: number
  rfoTickets: number
  incidentReports: number
  notSetTickets: number
  rfoRate: number
  pgncomCableTickets: number
  partnerCableTickets: number
  unknownCableTickets: number
  totalDowntimeMinutes: number
  avgDowntimeMinutes: number | null
  maxDowntimeMinutes: number
  serviceCodes: string[]
  cids: string[]
  monthlyBreakdown: Record<string, number>
  actionCategories: Record<string, number>
  complaintClass: ComplaintClass
}

export interface ComplaintService {
  code: string
  name: string
  category: string
  productId: string | null
  ticketCount: number
  totalDowntimeMinutes: number
  avgDowntimeMinutes: number | null
  hasDowntimeData: boolean
}

export interface ComplaintSegment {
  id: string
  name: string
  region: string
  routeType: SegmentRouteType
  ticketCount: number
  totalDowntimeMinutes: number
  avgDowntimeMinutes: number | null
  faultTypeBreakdown: Partial<Record<FaultType, number>>
  cableOwnerBreakdown: Partial<Record<CableOwner, number>>
  monthlyBreakdown: Record<string, number>
  aliasCount: number
  aliases: string[]
}

export interface ComplaintTechnician {
  id: string
  name: string
  role: string
  ticketsSubmitted: number
  ticketsClosed: number
  submitterShare: number
  closerShare: number
  monthlyActivity: Record<string, { submitted: number; closed: number }>
}

export interface CustomerMatchEntry {
  id: string
  complaintCustomerId: string
  customerName: string
  customerId: string | null
  crmCustomerName: string | null
  isInCRM: boolean
  confidence: number
  matchMethod: 'cid' | 'exact_name' | 'substring' | 'word_overlap' | 'unmatched'
  cidsInComplaints: string[]
  totalTickets: number
  complaintClass: ComplaintClass
}

export interface CustomerMonitoring {
  id: string
  customerName: string
  customerId: string | null
  isInCRM: boolean

  // CRM dimensions
  accountManagerId: string | null
  divisionId: string | null
  areaId: string | null
  industryId: string | null
  riskLevel: string | null
  healthScore: number | null

  // Revenue
  totalRevenue2026: number
  mrcTotal: number

  // Contracts
  contractCount: number
  activeContractCount: number
  expiringContractCount: number
  productIds: string[]
  productCount: number

  // Complaints
  complaintCount: number
  rfoCount: number
  incidentReportCount: number
  totalDowntimeMinutes: number
  avgDowntimeMinutes: number | null
  maxDowntimeMinutes: number
  serviceTypes: string[]
  monthlyComplaintTrend: number[]
  faultTypeBreakdown: { RFO: number; IncidentReport: number; NotSet: number; Unknown: number }
  cableOwnerBreakdown: { PGNCOM: number; PARTNER: number; Unknown: number }

  // Classifications
  complaintClass: ComplaintClass
  downtimeClass: DowntimeClass

  // Monitoring flags
  isIPLC: boolean
  isIEPL: boolean
  hasHighComplaint: boolean
  hasExpiringContract: boolean
  hasHighDowntime: boolean

  // Composite score
  monitoringScore: number
  monitoringStatus: MonitoringStatus
}
