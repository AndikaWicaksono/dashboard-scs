export interface AccountManager {
  id: string
  code: string
  name: string
  fullName: string
  divisionId: string
  area: string
  // Computed aggregates
  totalRevenue2026: number
  contractCount: number
  customerCount: number
  winCount: number
}
