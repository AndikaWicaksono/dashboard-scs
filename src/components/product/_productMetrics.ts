import {
  products,
  contracts,
  monthlyRevenues,
  crossSellTargets,
  opportunities,
  customers,
  customerMap,
  areaName,
  industryName,
} from '@/data'

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May']

const PRODUCT_COLORS_INTERNAL: Record<string, string> = {
  'prod-siska':   '#9333EA',
  'prod-amber':   '#F59E0B',
  'prod-sinatra': '#3B82F6',
  'prod-sinta':   '#EC4899',
  'prod-soraia':  '#06B6D4',
  'prod-gita':    '#22C55E',
}

export const PRODUCT_COLORS_MAP = PRODUCT_COLORS_INTERNAL

export interface ProductMetrics {
  id: string
  code: string
  name: string
  fullName: string
  category: string
  lineOfBusiness: string
  color: string

  totalRevenue: number
  revShare: number
  mrcTotal: number

  contractCount: number
  activeContractCount: number
  avgHealthScore: number

  customerCount: number
  adoptionRate: number

  monthlyRevenue: { month: number; label: string; revenue: number }[]
  growthPct: number

  topCustomers: { customerId: string; name: string; revenue: number; revShare: number }[]
  concentrationRisk: number

  areaBreakdown: { areaId: string; areaName: string; revenue: number; customerCount: number }[]
  industryBreakdown: { industryId: string; industryName: string; revenue: number; customerCount: number }[]

  crossSellFromCount: number
  crossSellFromUplift: number
  crossSellToCount: number
  crossSellToUplift: number

  oppWins: number
  oppLosses: number
  oppWinRevenue: number
  oppLossRevenue: number

  scorecard: {
    revScore: number
    adoptionScore: number
    growthScore: number
    crossSellScore: number
    diversificationScore: number
    finalScore: number
    tier: 'Champion' | 'Growth' | 'Emerging' | 'At Risk'
  }
}

export interface CrossSellFlow {
  fromProductId: string
  fromProductName: string
  fromColor: string
  toProductId: string
  toProductName: string
  toColor: string
  count: number
  totalUplift: number
  avgUplift: number
}

const TOTAL_REVENUE = products.reduce((s, p) => s + p.totalRevenue2026, 0)
const TOTAL_CUSTOMERS = customers.length
const actualRevenues = monthlyRevenues.filter(r => r.year === 2026 && r.month <= 5)

export const TOTAL_PRODUCT_REVENUE = TOTAL_REVENUE

// Cross-sell to-count per product for normalization
const crossSellToCounts: Record<string, number> = {}
crossSellTargets.forEach(t => {
  t.recommendedProductIds.forEach(pid => {
    crossSellToCounts[pid] = (crossSellToCounts[pid] ?? 0) + 1
  })
})
const maxCrossToCount = Math.max(1, ...Object.values(crossSellToCounts))

export const PRODUCT_METRICS: ProductMetrics[] = products.map(product => {
  const pRevs = actualRevenues.filter(r => r.productId === product.id)

  // Monthly trend Jan–May
  const monthlyRevenue = MONTH_LABELS.map((label, idx) => {
    const month = idx + 1
    const revenue = pRevs.filter(r => r.month === month).reduce((s, r) => s + r.revenue, 0)
    return { month, label, revenue }
  })

  // Growth Jan→May
  const janRev = monthlyRevenue[0].revenue
  const mayRev = monthlyRevenue[4].revenue
  const growthPct = janRev > 0 ? ((mayRev - janRev) / janRev) * 100 : mayRev > 0 ? 100 : 0

  // Top customers by revenue from this product
  const custRevMap: Record<string, number> = {}
  pRevs.forEach(r => {
    custRevMap[r.customerId] = (custRevMap[r.customerId] ?? 0) + r.revenue
  })
  const totalProductRev = Object.values(custRevMap).reduce((s, v) => s + v, 0)
  const topCustomers = Object.entries(custRevMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([customerId, revenue]) => ({
      customerId,
      name: customerMap.get(customerId)?.name ?? customerId,
      revenue,
      revShare: totalProductRev > 0 ? (revenue / totalProductRev) * 100 : 0,
    }))

  // Concentration risk: top-3 customers share of product revenue
  const top3Rev = topCustomers.slice(0, 3).reduce((s, c) => s + c.revenue, 0)
  const concentrationRisk = totalProductRev > 0 ? (top3Rev / totalProductRev) * 100 : 0

  // Area breakdown
  const areaRevMap: Record<string, { revenue: number; customerIds: Set<string> }> = {}
  pRevs.forEach(r => {
    const cust = customerMap.get(r.customerId)
    const aId = cust?.areaId ?? 'area-hq'
    if (!areaRevMap[aId]) areaRevMap[aId] = { revenue: 0, customerIds: new Set() }
    areaRevMap[aId].revenue += r.revenue
    areaRevMap[aId].customerIds.add(r.customerId)
  })
  const areaBreakdown = Object.entries(areaRevMap)
    .map(([areaId, v]) => ({
      areaId,
      areaName: areaName(areaId),
      revenue: v.revenue,
      customerCount: v.customerIds.size,
    }))
    .sort((a, b) => b.revenue - a.revenue)

  // Industry breakdown
  const indRevMap: Record<string, { revenue: number; customerIds: Set<string> }> = {}
  pRevs.forEach(r => {
    const cust = customerMap.get(r.customerId)
    const iId = cust?.industryId ?? 'ind-other'
    if (!indRevMap[iId]) indRevMap[iId] = { revenue: 0, customerIds: new Set() }
    indRevMap[iId].revenue += r.revenue
    indRevMap[iId].customerIds.add(r.customerId)
  })
  const industryBreakdown = Object.entries(indRevMap)
    .map(([industryId, v]) => ({
      industryId,
      industryName: industryName(industryId),
      revenue: v.revenue,
      customerCount: v.customerIds.size,
    }))
    .sort((a, b) => b.revenue - a.revenue)

  // Cross-sell FROM this product (customers of this product being upsold)
  const crossSellFrom = crossSellTargets.filter(t => t.currentProductIds.includes(product.id))
  // Cross-sell TO this product (this product is recommended)
  const crossSellTo = crossSellTargets.filter(t => t.recommendedProductIds.includes(product.id))

  // Contracts
  const prodContracts = contracts.filter(c => c.productId === product.id)
  const activeContracts = prodContracts.filter(c => c.status === 'Active' || c.status === 'Autorenewed')
  const mrcTotal = activeContracts.reduce((s, c) => s + (c.mrc ?? 0), 0)
  const avgHealthScore = prodContracts.length > 0
    ? Math.round(prodContracts.reduce((s, c) => s + c.healthScore, 0) / prodContracts.length)
    : 0

  // Opportunities
  const prodOpps = opportunities.filter(o => o.productId === product.id)
  const oppWins = prodOpps.filter(o => o.status === 'Win')
  const oppLosses = prodOpps.filter(o => o.status === 'Lost')

  // Scorecard components
  const revScore = TOTAL_REVENUE > 0 ? (product.totalRevenue2026 / TOTAL_REVENUE) * 100 : 0
  const adoptionScore = TOTAL_CUSTOMERS > 0 ? (product.activeCustomerCount / TOTAL_CUSTOMERS) * 100 : 0
  const rawGrowth = growthPct
  const growthScore = Math.max(0, Math.min(100, rawGrowth > 100 ? 100 : rawGrowth < 0 ? 0 : rawGrowth))
  const crossSellScore = maxCrossToCount > 0 ? ((crossSellToCounts[product.id] ?? 0) / maxCrossToCount) * 100 : 0
  const diversificationScore = Math.max(0, 100 - concentrationRisk)

  const finalScore =
    0.30 * revScore +
    0.25 * adoptionScore +
    0.20 * growthScore +
    0.15 * crossSellScore +
    0.10 * diversificationScore

  let tier: 'Champion' | 'Growth' | 'Emerging' | 'At Risk' = 'At Risk'
  if (finalScore >= 25) tier = 'Champion'
  else if (finalScore >= 12) tier = 'Growth'
  else if (finalScore >= 5) tier = 'Emerging'

  return {
    id: product.id,
    code: product.code,
    name: product.name,
    fullName: product.fullName,
    category: product.category,
    lineOfBusiness: product.lineOfBusiness,
    color: PRODUCT_COLORS_INTERNAL[product.id] ?? '#71717A',

    totalRevenue: product.totalRevenue2026,
    revShare: TOTAL_REVENUE > 0 ? (product.totalRevenue2026 / TOTAL_REVENUE) * 100 : 0,
    mrcTotal,

    contractCount: product.contractCount,
    activeContractCount: activeContracts.length,
    avgHealthScore,

    customerCount: product.activeCustomerCount,
    adoptionRate: TOTAL_CUSTOMERS > 0 ? (product.activeCustomerCount / TOTAL_CUSTOMERS) * 100 : 0,

    monthlyRevenue,
    growthPct,

    topCustomers,
    concentrationRisk,

    areaBreakdown,
    industryBreakdown,

    crossSellFromCount: crossSellFrom.length,
    crossSellFromUplift: crossSellFrom.reduce((s, t) => s + t.estimatedMRCUplift, 0),
    crossSellToCount: crossSellTo.length,
    crossSellToUplift: crossSellTo.reduce((s, t) => s + t.estimatedMRCUplift, 0),

    oppWins: oppWins.length,
    oppLosses: oppLosses.length,
    oppWinRevenue: oppWins.reduce((s, o) => s + (o.totalRevenue ?? 0), 0),
    oppLossRevenue: oppLosses.reduce((s, o) => s + (o.totalRevenue ?? 0), 0),

    scorecard: {
      revScore,
      adoptionScore,
      growthScore,
      crossSellScore,
      diversificationScore,
      finalScore,
      tier,
    },
  }
}).sort((a, b) => b.totalRevenue - a.totalRevenue)

// Cross-sell flow matrix: product-to-product pairs
const flowMap: Record<string, CrossSellFlow> = {}
crossSellTargets.forEach(target => {
  target.currentProductIds.forEach(fromId => {
    target.recommendedProductIds.forEach(toId => {
      if (fromId === toId) return
      const key = `${fromId}→${toId}`
      const fromProd = PRODUCT_METRICS.find(p => p.id === fromId)
      const toProd = PRODUCT_METRICS.find(p => p.id === toId)
      if (!fromProd || !toProd) return
      if (!flowMap[key]) {
        flowMap[key] = {
          fromProductId: fromId,
          fromProductName: fromProd.name,
          fromColor: fromProd.color,
          toProductId: toId,
          toProductName: toProd.name,
          toColor: toProd.color,
          count: 0,
          totalUplift: 0,
          avgUplift: 0,
        }
      }
      flowMap[key].count += 1
      flowMap[key].totalUplift += target.estimatedMRCUplift
    })
  })
})
Object.values(flowMap).forEach(f => {
  f.avgUplift = f.count > 0 ? f.totalUplift / f.count : 0
})
export const CROSS_SELL_FLOWS: CrossSellFlow[] = Object.values(flowMap)
  .sort((a, b) => b.totalUplift - a.totalUplift)

// Fastest growing product (highest positive growthPct)
export const FASTEST_GROWING = [...PRODUCT_METRICS].sort((a, b) => b.growthPct - a.growthPct)[0]

// Highest adoption (most customers)
export const HIGHEST_ADOPTION = [...PRODUCT_METRICS].sort((a, b) => b.customerCount - a.customerCount)[0]

// Total cross-sell MRC uplift potential
export const TOTAL_CROSS_SELL_UPLIFT = crossSellTargets.reduce((s, t) => s + t.estimatedMRCUplift, 0)
