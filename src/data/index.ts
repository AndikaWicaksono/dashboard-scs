/**
 * CRM Data Layer — single import point for all real data.
 * All data is derived from: Laporan Penjualan EAM dan GSAM Periode Mei 2026.xlsx
 *
 * Usage:
 *   import { customers, getCustomerById, getRevenueTrend } from '@/data'
 */

import type {
  Division, Area, Industry, Product, AccountManager,
  Customer, Contract, MonthlyRevenue, MonthlySummary,
  Opportunity, CrossSellTarget,
  DataFilters, RevenueByDimension,
  ContractStatusSummary, RiskSummary, ProductRevenueMix,
  RevenueTrendPoint, AccountManagerSummary,
} from '@/types'

// ─── Raw JSON imports ─────────────────────────────────────────────────────────

import _divisions from './divisions.json'
import _areas from './areas.json'
import _industries from './industries.json'
import _products from './products.json'
import _accountManagers from './account-managers.json'
import _customers from './customers.json'
import _contracts from './contracts.json'
import _monthlyRevenues from './monthly-revenues.json'
import _monthlySummary from './monthly-summary.json'
import _opportunities from './opportunities.json'
import _crossSell from './cross-sell.json'

// ─── Typed exports ────────────────────────────────────────────────────────────

export const divisions = _divisions as Division[]
export const areas = _areas as Area[]
export const industries = _industries as Industry[]
export const products = _products as Product[]
export const accountManagers = _accountManagers as AccountManager[]
export const customers = _customers as Customer[]
export const contracts = _contracts as Contract[]
export const monthlyRevenues = _monthlyRevenues as MonthlyRevenue[]
export const monthlySummary = _monthlySummary as MonthlySummary[]
export const opportunities = _opportunities as Opportunity[]
export const crossSellTargets = _crossSell as CrossSellTarget[]

// ─── Lookup Maps (O(1) access) ────────────────────────────────────────────────

export const divisionMap = new Map(divisions.map(d => [d.id, d]))
export const areaMap = new Map(areas.map(a => [a.id, a]))
export const industryMap = new Map(industries.map(i => [i.id, i]))
export const productMap = new Map(products.map(p => [p.id, p]))
export const amMap = new Map(accountManagers.map(a => [a.id, a]))
export const customerMap = new Map(customers.map(c => [c.id, c]))
export const contractMap = new Map(contracts.map(c => [c.id, c]))

// ─── Entity Getters ───────────────────────────────────────────────────────────

export const getCustomerById = (id: string) => customerMap.get(id)
export const getContractById = (id: string) => contractMap.get(id)
export const getProductById = (id: string) => productMap.get(id)
export const getAMById = (id: string) => amMap.get(id)
export const getAreaById = (id: string) => areaMap.get(id)
export const getIndustryById = (id: string) => industryMap.get(id)
export const getDivisionById = (id: string) => divisionMap.get(id)

// Resolve display names
export const customerName = (id: string) => customerMap.get(id)?.name ?? id
export const productName = (id: string) => productMap.get(id)?.name ?? id
export const amName = (id: string) => amMap.get(id)?.name ?? id
export const areaName = (id: string) => areaMap.get(id)?.name ?? id
export const industryName = (id: string) => industryMap.get(id)?.subName ?? id
export const divisionName = (id: string) => divisionMap.get(id)?.code ?? id

// ─── Contract Queries ─────────────────────────────────────────────────────────

export function getContractsByCustomer(customerId: string) {
  return contracts.filter(c => c.customerId === customerId)
}

export function getActiveContracts() {
  return contracts.filter(c => c.status === 'Active' || c.status === 'Autorenewed')
}

export function getExpiringContracts(withinDays = 90) {
  const now = new Date('2026-06-17')
  const cutoff = new Date(now.getTime() + withinDays * 24 * 60 * 60 * 1000)
  return contracts.filter(c => {
    if (c.status === 'Terminated' || c.status === 'Autorenewed') return false
    if (!c.endDate || c.endDate === 'Autorenewed') return false
    const exp = new Date(c.endDate)
    return exp > now && exp <= cutoff
  })
}

export function getContractsByProduct(productId: string) {
  return contracts.filter(c => c.productId === productId)
}

export function getContractsByAM(amId: string) {
  return contracts.filter(c => c.accountManagerId === amId)
}

// ─── Revenue Queries ──────────────────────────────────────────────────────────

export function getRevenueByCustomer(customerId: string) {
  return monthlyRevenues.filter(r => r.customerId === customerId)
}

export function getRevenueByContract(contractId: string) {
  return monthlyRevenues.filter(r => r.contractId === contractId)
}

export function getRevenueTrend(year = 2026): RevenueTrendPoint[] {
  return monthlySummary
    .filter(m => m.year === year)
    .map(m => ({
      monthLabel: m.monthLabel,
      month: m.month,
      year: m.year,
      total: m.totalRevenue,
      eam: m.eamRevenue,
      gsam: m.gsamRevenue,
      pti: m.ptiRevenue,
      connectivity: m.connectivityRevenue,
      professionalServices: m.professionalServicesRevenue,
      // Data only populated through May 2026 (report period)
      isActual: m.month <= 5,
    }))
}

export function getTotalRevenue(year = 2026): number {
  // Sum only actual months (Jan–May for 2026 report)
  return monthlyRevenues
    .filter(r => r.year === year && r.month <= 5)
    .reduce((s, r) => s + r.revenue, 0)
}

export function getRevenueByDimension(
  dimension: 'product' | 'division' | 'industry' | 'area' | 'accountManager',
  year = 2026
): RevenueByDimension[] {
  const totalRev = getTotalRevenue(year)
  const actual = monthlyRevenues.filter(r => r.year === year && r.month <= 5)

  const groups: Record<string, { revenue: number; contractIds: Set<string>; customerIds: Set<string>; label: string }> = {}

  actual.forEach(r => {
    let key: string
    let label: string
    switch (dimension) {
      case 'product':
        key = r.productId
        label = productName(r.productId)
        break
      case 'division':
        key = r.divisionId
        label = divisionName(r.divisionId)
        break
      case 'industry': {
        const cust = customerMap.get(r.customerId)
        key = cust?.industryId ?? 'ind-other'
        label = industryName(key)
        break
      }
      case 'area': {
        const cust = customerMap.get(r.customerId)
        key = cust?.areaId ?? 'area-hq'
        label = areaName(key)
        break
      }
      case 'accountManager':
        key = r.accountManagerId ?? 'unknown'
        label = amName(key)
        break
    }
    if (!groups[key]) groups[key] = { revenue: 0, contractIds: new Set(), customerIds: new Set(), label }
    groups[key].revenue += r.revenue
    groups[key].contractIds.add(r.contractId)
    groups[key].customerIds.add(r.customerId)
  })

  return Object.entries(groups)
    .map(([id, g]) => ({
      dimensionId: id,
      dimensionLabel: g.label,
      totalRevenue: Math.round(g.revenue),
      contractCount: g.contractIds.size,
      customerCount: g.customerIds.size,
      sharePercent: totalRev > 0 ? Math.round((g.revenue / totalRev) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.totalRevenue - a.totalRevenue)
}

// ─── Customer Analytics Queries ───────────────────────────────────────────────

export function filterCustomers(filters: DataFilters): Customer[] {
  let result = customers
  if (filters.divisionId) result = result.filter(c => c.divisionId === filters.divisionId)
  if (filters.areaId) result = result.filter(c => c.areaId === filters.areaId)
  if (filters.industryId) result = result.filter(c => c.industryId === filters.industryId)
  if (filters.accountManagerId) result = result.filter(c => c.accountManagerId === filters.accountManagerId)
  if (filters.riskLevel) result = result.filter(c => c.riskLevel === filters.riskLevel)
  if (filters.search) {
    const q = filters.search.toLowerCase()
    result = result.filter(c => c.name.toLowerCase().includes(q))
  }
  return result
}

export function getRiskSummary(): RiskSummary[] {
  const totalRev = customers.reduce((s, c) => s + c.totalRevenue2026, 0)
  const levels = ['Low', 'Medium', 'High', 'Critical'] as const
  return levels.map(level => {
    const group = customers.filter(c => c.riskLevel === level)
    const rev = group.reduce((s, c) => s + c.totalRevenue2026, 0)
    return {
      level,
      count: group.length,
      totalRevenue: rev,
      sharePercent: totalRev > 0 ? Math.round((rev / totalRev) * 1000) / 10 : 0,
    }
  })
}

// ─── Contract Analytics Queries ───────────────────────────────────────────────

export function getContractStatusSummary(): ContractStatusSummary[] {
  const statuses = ['Active', 'Autorenewed', 'Expiring', 'Expired', 'Terminated'] as const
  const total = contracts.length
  return statuses.map(status => {
    const group = contracts.filter(c => c.status === status)
    return {
      status,
      count: group.length,
      totalMRC: group.reduce((s, c) => s + (c.mrc ?? 0), 0),
      totalValue: group.reduce((s, c) => s + (c.contractValue ?? 0), 0),
      sharePercent: total > 0 ? Math.round((group.length / total) * 1000) / 10 : 0,
    }
  })
}

// ─── Product Mix ──────────────────────────────────────────────────────────────

const PRODUCT_COLORS: Record<string, string> = {
  'prod-siska':   '#9333EA',
  'prod-sinta':   '#EC4899',
  'prod-amber':   '#F59E0B',
  'prod-gita':    '#22C55E',
  'prod-soraia':  '#06B6D4',
  'prod-sinatra': '#8B5CF6',
}

export function getProductRevenueMix(): ProductRevenueMix[] {
  const totalRev = products.reduce((s, p) => s + p.totalRevenue2026, 0)
  return products
    .filter(p => p.totalRevenue2026 > 0)
    .map(p => ({
      productId: p.id,
      productName: p.name,
      productCode: p.code,
      revenue: p.totalRevenue2026,
      contractCount: p.contractCount,
      sharePercent: totalRev > 0 ? Math.round((p.totalRevenue2026 / totalRev) * 1000) / 10 : 0,
      color: PRODUCT_COLORS[p.id] ?? '#71717A',
    }))
    .sort((a, b) => b.revenue - a.revenue)
}

// ─── Account Manager Analytics ────────────────────────────────────────────────

export function getAMSummaries(): AccountManagerSummary[] {
  const totalRev = accountManagers.reduce((s, a) => s + a.totalRevenue2026, 0)
  return accountManagers
    .filter(am => am.customerCount > 0)
    .map(am => {
      const amContracts = getContractsByAM(am.id)
      const avgHealth = amContracts.length > 0
        ? Math.round(amContracts.reduce((s, c) => s + c.healthScore, 0) / amContracts.length)
        : 0
      const wins = opportunities.filter(o => o.status === 'Win').length
      const total = opportunities.length
      return {
        id: am.id,
        code: am.code,
        name: am.name,
        divisionId: am.divisionId,
        totalRevenue: am.totalRevenue2026,
        contractCount: am.contractCount,
        customerCount: am.customerCount,
        avgHealthScore: avgHealth,
        winCount: am.winCount,
        winRate: total > 0 ? Math.round((wins / total) * 100) : 0,
        revenueSharePercent: totalRev > 0 ? Math.round((am.totalRevenue2026 / totalRev) * 1000) / 10 : 0,
      }
    })
    .sort((a, b) => b.totalRevenue - a.totalRevenue)
}

// ─── Dashboard KPI Computation ────────────────────────────────────────────────

export function computeDashboardKpis() {
  const totalRev = getTotalRevenue(2026)
  const active = getActiveContracts()
  const expiring = getExpiringContracts(30)
  const highRisk = customers.filter(c => c.riskLevel === 'High' || c.riskLevel === 'Critical')
  const wins = opportunities.filter(o => o.status === 'Win')
  const totalOppRev = opportunities.reduce((s, o) => s + (o.totalRevenue ?? 0), 0)
  const winOppRev = wins.reduce((s, o) => s + (o.totalRevenue ?? 0), 0)
  const totalMRC = active.reduce((s, c) => s + (c.mrc ?? 0), 0)

  return {
    totalCustomers: customers.length,
    totalRevenue2026: totalRev,
    activeContracts: active.length,
    expiringContracts: expiring.length,
    highRiskCustomers: highRisk.length,
    crossSellOpportunities: crossSellTargets.length,
    totalMRC,
    winCount: wins.length,
    lostCount: opportunities.filter(o => o.status === 'Lost').length,
    winRate: opportunities.length > 0 ? Math.round((wins.length / opportunities.length) * 100) : 0,
    winRevenue: winOppRev,
    totalOppRevenue: totalOppRev,
  }
}
