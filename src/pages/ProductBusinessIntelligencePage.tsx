import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Package2, DollarSign, Users, Shuffle, TrendingUp, Zap } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import {
  ProductLeaderboard,
  RevenueByProduct,
  ProductAdoptionAnalytics,
  ProductPortfolioAnalysis,
  ProductCrossSellMatrix,
  ProductRiskAnalytics,
  IndustryProductMatrix,
  AreaProductAnalytics,
  ProductOpportunityAnalytics,
  ProductScorecard,
  ProductInsightEngine,
  ProductActionCenter,
} from '@/components/product'
import { PRODUCT_METRICS, TOTAL_PRODUCT_REVENUE, FASTEST_GROWING, HIGHEST_ADOPTION, TOTAL_CROSS_SELL_UPLIFT } from '@/components/product/_productMetrics'
import { crossSellTargets, products } from '@/data'
import { formatCurrency } from '@/utils/formatters'

interface KpiCard {
  label: string
  value: string
  sub: string
  icon: typeof Package2
  iconColor: string
  gradient: string
}

function useProductKpis(): KpiCard[] {
  return useMemo(() => {
    const totalCustomers = PRODUCT_METRICS.reduce((s, p) => s + p.customerCount, 0)
    const uniqueCustomersFraction = totalCustomers / Math.max(1, products.length)
    const avgAdoption = PRODUCT_METRICS.reduce((s, p) => s + p.adoptionRate, 0) / Math.max(1, PRODUCT_METRICS.length)

    return [
      {
        label: 'Total Products',
        value: String(products.length),
        sub: `${PRODUCT_METRICS.filter(p => p.scorecard.tier === 'Champion').length} Champion · ${PRODUCT_METRICS.filter(p => p.scorecard.tier === 'Growth').length} Growth`,
        icon: Package2,
        iconColor: 'text-purple-400',
        gradient: 'from-purple-600/20 to-purple-600/5',
      },
      {
        label: 'Total Product Revenue',
        value: formatCurrency(TOTAL_PRODUCT_REVENUE, true),
        sub: `${PRODUCT_METRICS.length} active products`,
        icon: DollarSign,
        iconColor: 'text-green-400',
        gradient: 'from-green-600/20 to-green-600/5',
      },
      {
        label: 'Avg Adoption Rate',
        value: `${avgAdoption.toFixed(1)}%`,
        sub: `${HIGHEST_ADOPTION.name} leads at ${HIGHEST_ADOPTION.adoptionRate.toFixed(0)}%`,
        icon: Users,
        iconColor: 'text-cyan-400',
        gradient: 'from-cyan-600/20 to-cyan-600/5',
      },
      {
        label: 'Cross-Sell Opportunities',
        value: String(crossSellTargets.length),
        sub: `${formatCurrency(TOTAL_CROSS_SELL_UPLIFT, true)}/mo MRC potential`,
        icon: Shuffle,
        iconColor: 'text-pink-400',
        gradient: 'from-pink-600/20 to-pink-600/5',
      },
      {
        label: 'Highest Revenue Product',
        value: PRODUCT_METRICS[0]?.name ?? '—',
        sub: `${PRODUCT_METRICS[0]?.revShare.toFixed(1)}% of portfolio · ${formatCurrency(PRODUCT_METRICS[0]?.totalRevenue ?? 0, true)}`,
        icon: TrendingUp,
        iconColor: 'text-amber-400',
        gradient: 'from-amber-600/20 to-amber-600/5',
      },
      {
        label: 'Fastest Growing Product',
        value: FASTEST_GROWING.name,
        sub: `${FASTEST_GROWING.growthPct > 0 ? '+' : ''}${FASTEST_GROWING.growthPct.toFixed(1)}% Jan–May 2026`,
        icon: Zap,
        iconColor: 'text-blue-400',
        gradient: 'from-blue-600/20 to-blue-600/5',
      },
    ]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

function SectionLabel({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent to-zinc-800/60" />
      <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-[0.15em] px-3 py-1 rounded-full border border-zinc-800/60 bg-zinc-900/40">
        {children}
      </span>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent to-zinc-800/60" />
    </div>
  )
}

export function ProductBusinessIntelligencePage() {
  const kpis = useProductKpis()

  return (
    <PageContainer>
      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Package2 size={20} className="text-purple-400" />
              Product & Business Intelligence Center
            </h1>
            <p className="text-sm text-zinc-500 mt-1">
              Strategic product analytics — revenue, adoption, cross-sell, risk, and opportunity intelligence
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs text-zinc-600">Period</p>
            <p className="text-sm font-semibold text-zinc-300">Jan–May 2026</p>
          </div>
        </div>
      </motion.div>

      {/* Section 1: Executive Product KPIs */}
      <SectionLabel>Section 1 — Executive Product Overview</SectionLabel>
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 mb-6">
        {kpis.map((kpi, i) => {
          const Icon = kpi.icon
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              whileHover={{ y: -2, transition: { duration: 0.2 } }}
              className={`bg-gradient-to-b ${kpi.gradient} border border-zinc-800/60 rounded-2xl p-4 hover:border-zinc-700/60 transition-colors`}
            >
              <div className={`mb-2 ${kpi.iconColor}`}>
                <Icon size={16} />
              </div>
              <p className="text-base font-bold text-white leading-tight">{kpi.value}</p>
              <p className="text-[10px] text-zinc-400 font-medium mt-0.5">{kpi.label}</p>
              <p className="text-[9px] text-zinc-600 mt-0.5 leading-snug">{kpi.sub}</p>
            </motion.div>
          )
        })}
      </div>

      {/* Section 2: Product Leaderboard */}
      <SectionLabel>Section 2 — Product Leaderboard</SectionLabel>
      <div className="mb-6">
        <ProductLeaderboard />
      </div>

      {/* Section 3: Revenue by Product */}
      <SectionLabel>Section 3 — Revenue Intelligence</SectionLabel>
      <div className="mb-6">
        <RevenueByProduct />
      </div>

      {/* Section 4: Adoption Analytics */}
      <SectionLabel>Section 4 — Product Adoption Analytics</SectionLabel>
      <div className="mb-6">
        <ProductAdoptionAnalytics />
      </div>

      {/* Section 5: Portfolio Analysis */}
      <SectionLabel>Section 5 — Product Portfolio Analysis</SectionLabel>
      <div className="mb-6">
        <ProductPortfolioAnalysis />
      </div>

      {/* Section 6: Cross-Sell Matrix */}
      <SectionLabel>Section 6 — Cross-Sell Intelligence</SectionLabel>
      <div className="mb-6">
        <ProductCrossSellMatrix />
      </div>

      {/* Section 7 + 8 side-by-side */}
      <SectionLabel>Section 7–8 — Risk & Industry Analysis</SectionLabel>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 mb-6">
        <ProductRiskAnalytics />
        <IndustryProductMatrix />
      </div>

      {/* Section 9: Area Analytics */}
      <SectionLabel>Section 9 — Area Product Analytics</SectionLabel>
      <div className="mb-6">
        <AreaProductAnalytics />
      </div>

      {/* Section 10: Opportunity Intelligence */}
      <SectionLabel>Section 10 — Opportunity Intelligence</SectionLabel>
      <div className="mb-6">
        <ProductOpportunityAnalytics />
      </div>

      {/* Section 11: Scorecard */}
      <SectionLabel>Section 11 — Product Scorecard Engine</SectionLabel>
      <div className="mb-6">
        <ProductScorecard />
      </div>

      {/* Section 12 + 13 side-by-side */}
      <SectionLabel>Section 12–13 — Insights & Actions</SectionLabel>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <ProductInsightEngine />
        <ProductActionCenter />
      </div>
    </PageContainer>
  )
}
