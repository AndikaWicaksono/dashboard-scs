import type { LegacyCustomer as Customer, LegacyContract as Contract, Revenue, Notification } from '@/types'

// Product and AccountManager shapes below are legacy mock-only; real types are in @/types/product and @/types/accountManager
interface Product { id: string; name: string; category: string; revenue: number; customers: number; growth: number; adoptionRate: number }
interface LegacyAM { id: string; name: string; customers: number; revenue: number; contracts: number; renewalRate: number; satisfaction: number; target: number; area: string }

export const MOCK_KPI = {
  totalCustomers: { value: 1248, change: 8.2, label: 'vs last quarter' },
  totalRevenue: { value: 'Rp 42.8B', change: 12.5, label: 'vs last quarter' },
  activeContracts: { value: 934, change: 3.1, label: 'vs last month' },
  expiringContracts: { value: 47, change: -18.3, label: 'next 30 days', isNegativeGood: false },
  highRiskCustomers: { value: 83, change: -5.4, label: 'vs last month', isNegativeGood: true },
  crossSellOpportunities: { value: 312, change: 22.7, label: 'identified this quarter' },
}

export const MOCK_REVENUE: Revenue[] = [
  { month: 'Jan', actual: 3200, target: 3000, previousYear: 2800 },
  { month: 'Feb', actual: 3800, target: 3200, previousYear: 2950 },
  { month: 'Mar', actual: 3500, target: 3400, previousYear: 3100 },
  { month: 'Apr', actual: 4200, target: 3600, previousYear: 3300 },
  { month: 'May', actual: 4100, target: 3800, previousYear: 3500 },
  { month: 'Jun', actual: 4800, target: 4000, previousYear: 3700 },
  { month: 'Jul', actual: 4600, target: 4200, previousYear: 3900 },
  { month: 'Aug', actual: 5200, target: 4400, previousYear: 4100 },
  { month: 'Sep', actual: 4900, target: 4600, previousYear: 4300 },
  { month: 'Oct', actual: 5600, target: 4800, previousYear: 4500 },
  { month: 'Nov', actual: 5400, target: 5000, previousYear: 4700 },
  { month: 'Dec', actual: 6200, target: 5200, previousYear: 5000 },
]

export const MOCK_CUSTOMERS: Customer[] = [
  { id: 'C001', name: 'PT Pertamina Gas', industry: 'Oil & Gas', segment: 'Enterprise', area: 'Jakarta', revenue: 8500000000, contracts: 12, healthScore: 92, riskLevel: 'Low', accountManager: 'Andi Wijaya', joinDate: '2019-03-15', lastActivity: '2024-12-01', status: 'Active' },
  { id: 'C002', name: 'PT PLN Persero', industry: 'Energy', segment: 'Enterprise', area: 'Jakarta', revenue: 12300000000, contracts: 18, healthScore: 88, riskLevel: 'Low', accountManager: 'Budi Santoso', joinDate: '2018-07-20', lastActivity: '2024-11-28', status: 'Active' },
  { id: 'C003', name: 'PT Telkom Indonesia', industry: 'Telecommunications', segment: 'Enterprise', area: 'Bandung', revenue: 6700000000, contracts: 9, healthScore: 75, riskLevel: 'Medium', accountManager: 'Citra Dewi', joinDate: '2020-01-10', lastActivity: '2024-10-15', status: 'At Risk' },
  { id: 'C004', name: 'CV Maju Bersama', industry: 'Manufacturing', segment: 'SMB', area: 'Surabaya', revenue: 450000000, contracts: 2, healthScore: 45, riskLevel: 'High', accountManager: 'Dedi Kurniawan', joinDate: '2022-05-12', lastActivity: '2024-08-20', status: 'At Risk' },
  { id: 'C005', name: 'PT Astra International', industry: 'Automotive', segment: 'Enterprise', area: 'Jakarta', revenue: 9800000000, contracts: 15, healthScore: 95, riskLevel: 'Low', accountManager: 'Andi Wijaya', joinDate: '2017-11-08', lastActivity: '2024-12-05', status: 'Active' },
  { id: 'C006', name: 'PT Bank BCA', industry: 'Banking', segment: 'Enterprise', area: 'Jakarta', revenue: 11200000000, contracts: 14, healthScore: 90, riskLevel: 'Low', accountManager: 'Budi Santoso', joinDate: '2018-03-22', lastActivity: '2024-11-30', status: 'Active' },
  { id: 'C007', name: 'PT Unilever Indonesia', industry: 'FMCG', segment: 'Enterprise', area: 'Tangerang', revenue: 5600000000, contracts: 8, healthScore: 82, riskLevel: 'Low', accountManager: 'Eka Putri', joinDate: '2019-09-14', lastActivity: '2024-11-15', status: 'Active' },
  { id: 'C008', name: 'PT Semen Indonesia', industry: 'Construction', segment: 'Mid-Market', area: 'Gresik', revenue: 2300000000, contracts: 5, healthScore: 68, riskLevel: 'Medium', accountManager: 'Fajar Nugroho', joinDate: '2021-02-28', lastActivity: '2024-09-10', status: 'At Risk' },
  { id: 'C009', name: 'UD Sejahtera Jaya', industry: 'Trading', segment: 'SMB', area: 'Medan', revenue: 180000000, contracts: 1, healthScore: 32, riskLevel: 'Critical', accountManager: 'Dedi Kurniawan', joinDate: '2023-01-05', lastActivity: '2024-06-15', status: 'At Risk' },
  { id: 'C010', name: 'PT Krakatau Steel', industry: 'Manufacturing', segment: 'Mid-Market', area: 'Cilegon', revenue: 3800000000, contracts: 6, healthScore: 78, riskLevel: 'Medium', accountManager: 'Eka Putri', joinDate: '2020-07-18', lastActivity: '2024-10-22', status: 'Active' },
]

export const MOCK_CONTRACTS: Contract[] = [
  { id: 'CTR001', customerId: 'C001', customerName: 'PT Pertamina Gas', product: 'Gas Distribution Network', value: 2400000000, startDate: '2024-01-01', endDate: '2025-01-01', status: 'Expiring', renewalProbability: 88, accountManager: 'Andi Wijaya' },
  { id: 'CTR002', customerId: 'C002', customerName: 'PT PLN Persero', product: 'Industrial Gas Supply', value: 3600000000, startDate: '2023-07-01', endDate: '2025-07-01', status: 'Active', renewalProbability: 92, accountManager: 'Budi Santoso' },
  { id: 'CTR003', customerId: 'C003', customerName: 'PT Telkom Indonesia', product: 'CNG Fleet Services', value: 1200000000, startDate: '2024-03-01', endDate: '2024-12-31', status: 'Expiring', renewalProbability: 65, accountManager: 'Citra Dewi' },
  { id: 'CTR004', customerId: 'C004', customerName: 'CV Maju Bersama', product: 'LPG Bulk Supply', value: 180000000, startDate: '2024-06-01', endDate: '2025-06-01', status: 'Active', renewalProbability: 45, accountManager: 'Dedi Kurniawan' },
  { id: 'CTR005', customerId: 'C005', customerName: 'PT Astra International', product: 'NGV Infrastructure', value: 2800000000, startDate: '2022-01-01', endDate: '2025-01-01', status: 'Expiring', renewalProbability: 95, accountManager: 'Andi Wijaya' },
  { id: 'CTR006', customerId: 'C006', customerName: 'PT Bank BCA', product: 'Gas Chiller System', value: 960000000, startDate: '2024-04-01', endDate: '2026-04-01', status: 'Active', renewalProbability: 91, accountManager: 'Budi Santoso' },
  { id: 'CTR007', customerId: 'C007', customerName: 'PT Unilever Indonesia', product: 'Industrial Gas Supply', value: 1800000000, startDate: '2023-10-01', endDate: '2025-10-01', status: 'Active', renewalProbability: 87, accountManager: 'Eka Putri' },
  { id: 'CTR008', customerId: 'C009', customerName: 'UD Sejahtera Jaya', product: 'LPG Bulk Supply', value: 72000000, startDate: '2023-01-01', endDate: '2024-12-31', status: 'Expiring', renewalProbability: 28, accountManager: 'Dedi Kurniawan' },
]

export const MOCK_PRODUCTS: Product[] = [
  { id: 'P001', name: 'Gas Distribution Network', category: 'Infrastructure', revenue: 18500000000, customers: 245, growth: 14.2, adoptionRate: 78 },
  { id: 'P002', name: 'Industrial Gas Supply', category: 'Commodity', revenue: 12800000000, customers: 389, growth: 8.7, adoptionRate: 65 },
  { id: 'P003', name: 'CNG Fleet Services', category: 'Transportation', revenue: 6200000000, customers: 156, growth: 22.4, adoptionRate: 42 },
  { id: 'P004', name: 'LPG Bulk Supply', category: 'Commodity', revenue: 4800000000, customers: 298, growth: -2.1, adoptionRate: 31 },
  { id: 'P005', name: 'NGV Infrastructure', category: 'Infrastructure', revenue: 9400000000, customers: 87, growth: 31.8, adoptionRate: 28 },
  { id: 'P006', name: 'Gas Chiller System', category: 'Technology', revenue: 3100000000, customers: 64, growth: 45.2, adoptionRate: 22 },
  { id: 'P007', name: 'Smart Metering Solution', category: 'Technology', revenue: 2200000000, customers: 112, growth: 67.3, adoptionRate: 18 },
]

export const MOCK_ACCOUNT_MANAGERS: LegacyAM[] = [
  { id: 'AM001', name: 'Andi Wijaya', customers: 248, revenue: 24800000000, contracts: 187, renewalRate: 91.2, satisfaction: 4.7, target: 25000000000, area: 'Jakarta' },
  { id: 'AM002', name: 'Budi Santoso', customers: 196, revenue: 19200000000, contracts: 154, renewalRate: 88.5, satisfaction: 4.5, target: 20000000000, area: 'Jakarta' },
  { id: 'AM003', name: 'Citra Dewi', customers: 178, revenue: 15600000000, contracts: 134, renewalRate: 82.3, satisfaction: 4.3, target: 18000000000, area: 'Bandung' },
  { id: 'AM004', name: 'Dedi Kurniawan', customers: 154, revenue: 11200000000, contracts: 118, renewalRate: 74.8, satisfaction: 4.1, target: 15000000000, area: 'Surabaya' },
  { id: 'AM005', name: 'Eka Putri', customers: 203, revenue: 17800000000, contracts: 162, renewalRate: 86.7, satisfaction: 4.4, target: 18500000000, area: 'Tangerang' },
  { id: 'AM006', name: 'Fajar Nugroho', customers: 142, revenue: 9800000000, contracts: 108, renewalRate: 79.2, satisfaction: 4.0, target: 12000000000, area: 'Gresik' },
]

export const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'N001', title: 'Contract Expiring Soon', message: '12 contracts are expiring within 30 days requiring immediate action.', type: 'warning', time: '5 min ago', read: false },
  { id: 'N002', title: 'High Risk Customer Alert', message: 'UD Sejahtera Jaya health score dropped to 32. Immediate intervention needed.', type: 'danger', time: '1 hour ago', read: false },
  { id: 'N003', title: 'Revenue Target Achieved', message: 'Q4 revenue target exceeded by 19.2%. Outstanding performance!', type: 'success', time: '3 hours ago', read: false },
  { id: 'N004', title: 'New Cross-Sell Opportunity', message: '48 new cross-sell opportunities identified for Smart Metering Solution.', type: 'info', time: '1 day ago', read: true },
  { id: 'N005', title: 'Account Manager Update', message: 'Andi Wijaya reached 99.2% of quarterly target ahead of schedule.', type: 'success', time: '2 days ago', read: true },
]

export const MOCK_INDUSTRY_BREAKDOWN = [
  { name: 'Oil & Gas', value: 28.4, customers: 187, revenue: 12200000000, color: '#9333EA' },
  { name: 'Energy', value: 22.1, customers: 145, revenue: 9500000000, color: '#EC4899' },
  { name: 'Manufacturing', value: 18.6, customers: 298, revenue: 7900000000, color: '#22C55E' },
  { name: 'Banking', value: 12.3, customers: 89, revenue: 5300000000, color: '#F59E0B' },
  { name: 'Telecommunications', value: 9.8, customers: 67, revenue: 4200000000, color: '#3B82F6' },
  { name: 'Others', value: 8.8, customers: 462, revenue: 3700000000, color: '#71717A' },
]

export const MOCK_AREA_BREAKDOWN = [
  { area: 'Jakarta', customers: 412, revenue: 19800000000, growth: 15.2 },
  { area: 'Surabaya', customers: 287, revenue: 8900000000, growth: 11.8 },
  { area: 'Bandung', customers: 198, revenue: 5600000000, growth: 8.4 },
  { area: 'Tangerang', customers: 156, revenue: 4800000000, growth: 13.7 },
  { area: 'Medan', customers: 102, revenue: 2100000000, growth: 6.2 },
  { area: 'Gresik', customers: 93, revenue: 1600000000, growth: 4.9 },
]
