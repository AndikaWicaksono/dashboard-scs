export type ContractStatus = 'Active' | 'Autorenewed' | 'Expiring' | 'Expired' | 'Terminated' | 'Pending'

export interface ContractCapacity {
  iplcMbps: number | null
  iplcSiteA: string | null
  iplcSiteB: string | null
  dplcMbps: number | null
  dplcSiteA: string | null
  dplcSiteB: string | null
  iptrMbps: number | null
  pgasSixMbps: number | null
  ipStandardMbps: number | null
  ieplMbps: number | null
  ieplSiteA: string | null
  ieplSiteB: string | null
  deplMbps: number | null
  deplSiteA: string | null
  deplSiteB: string | null
  totalCapacityMbps: number
  pricePerMbps: number | null
}

export interface Contract {
  id: string
  customerId: string
  divisionId: string
  productId: string
  projectName: string
  contractNumber: string | null
  // Dates are ISO strings (YYYY-MM-DD), or 'Autorenewed' for open-ended contracts
  startDate: string | null
  endDate: string | 'Autorenewed' | null
  contractValue: number | null
  bastDate: string | null
  psTermin: string | null
  mrc: number | null          // Monthly Recurring Charge (Rp)
  otc: number | null          // One-Time Charge (Rp)
  installation: number | null
  status: ContractStatus
  notes: string | null
  capacity: ContractCapacity
  accountManagerId: string | null
  total2026: number | null    // Total revenue booked in 2026
  carryOver2027: number | null
  healthScore: number         // 0–100, derived
}
