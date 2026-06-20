import { createBrowserRouter } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { MainLayout } from '@/layouts/MainLayout'
import { ExecutiveDashboard } from '@/pages/ExecutiveDashboard'
import { Customer360Page } from '@/pages/Customer360Page'
import { RetentionIntelligencePage } from '@/pages/RetentionIntelligencePage'
import { AccountManagerCommandCenter } from '@/pages/AccountManagerCommandCenter'
import { ProductBusinessIntelligencePage } from '@/pages/ProductBusinessIntelligencePage'
import { ForecastingPlanningCenter } from '@/pages/ForecastingPlanningCenter'
import { CustomerMonitoringCenter } from '@/pages/CustomerMonitoringCenter'

const Loading = () => (
  <div className="flex items-center justify-center h-full min-h-[400px]">
    <div className="size-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
  </div>
)

function lazy_page(factory: () => Promise<{ [key: string]: React.ComponentType }>, name: string) {
  const Component = lazy(() => factory().then(m => ({ default: m[name] })))
  return (
    <Suspense fallback={<Loading />}>
      <Component />
    </Suspense>
  )
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <ExecutiveDashboard /> },

      // Customer Analytics
      { path: 'customer-analytics/overview', element: <Customer360Page /> },
      { path: 'customer-analytics/industry', element: lazy_page(() => import('@/pages/customer/IndustryAnalysis'), 'IndustryAnalysis') },
      { path: 'customer-analytics/area', element: lazy_page(() => import('@/pages/customer/AreaAnalysis'), 'AreaAnalysis') },
      { path: 'customer-analytics/segment', element: lazy_page(() => import('@/pages/customer/SegmentAnalysis'), 'SegmentAnalysis') },

      // Revenue Analytics
      { path: 'revenue-analytics/customer', element: lazy_page(() => import('@/pages/revenue/RevenueByCustomer'), 'RevenueByCustomer') },
      { path: 'revenue-analytics/product', element: lazy_page(() => import('@/pages/revenue/RevenueByProduct'), 'RevenueByProduct') },
      { path: 'revenue-analytics/industry', element: lazy_page(() => import('@/pages/revenue/RevenueByIndustry'), 'RevenueByIndustry') },
      { path: 'revenue-analytics/area', element: lazy_page(() => import('@/pages/revenue/RevenueByArea'), 'RevenueByArea') },

      // Contract Analytics
      { path: 'contract-analytics/active', element: lazy_page(() => import('@/pages/contract/ActiveContracts'), 'ActiveContracts') },
      { path: 'contract-analytics/expiring', element: lazy_page(() => import('@/pages/contract/ExpiringContracts'), 'ExpiringContracts') },
      { path: 'contract-analytics/renewal', element: lazy_page(() => import('@/pages/contract/RenewalPipeline'), 'RenewalPipeline') },

      // Customer Risk
      { path: 'customer-risk/monitoring', element: <CustomerMonitoringCenter /> },
      { path: 'customer-risk/retention', element: <RetentionIntelligencePage /> },
      { path: 'customer-risk/health-score', element: lazy_page(() => import('@/pages/risk/HealthScore'), 'HealthScore') },
      { path: 'customer-risk/risk-matrix', element: lazy_page(() => import('@/pages/risk/RiskMatrix'), 'RiskMatrix') },

      // Forecasting & Planning (Phase 8)
      { path: 'forecasting/revenue',  element: <ForecastingPlanningCenter /> },
      { path: 'forecasting/renewal',  element: lazy_page(() => import('@/pages/forecasting/FPRenewalForecast'), 'FPRenewalForecast') },
      { path: 'forecasting/risk',     element: lazy_page(() => import('@/pages/forecasting/FPRiskForecast'), 'FPRiskForecast') },
      { path: 'forecasting/growth',   element: lazy_page(() => import('@/pages/forecasting/FPGrowthOpportunity'), 'FPGrowthOpportunity') },
      { path: 'forecasting/scenario', element: lazy_page(() => import('@/pages/forecasting/FPScenarioSimulator'), 'FPScenarioSimulator') },
      { path: 'forecasting/strategy', element: lazy_page(() => import('@/pages/forecasting/FPStrategicRec'), 'FPStrategicRec') },

      // Product Intelligence (Phase 7)
      { path: 'product-intelligence/command-center', element: <ProductBusinessIntelligencePage /> },
      { path: 'product-intelligence/revenue', element: lazy_page(() => import('@/pages/productintelligence/PIRevenue'), 'PIRevenue') },
      { path: 'product-intelligence/adoption', element: lazy_page(() => import('@/pages/productintelligence/PIAdoption'), 'PIAdoption') },
      { path: 'product-intelligence/cross-sell', element: lazy_page(() => import('@/pages/productintelligence/PICrossSell'), 'PICrossSell') },
      { path: 'product-intelligence/risk', element: lazy_page(() => import('@/pages/productintelligence/PIRisk'), 'PIRisk') },

      // Product Analytics (legacy stubs)
      { path: 'product-analytics/performance', element: lazy_page(() => import('@/pages/product/ProductPerformance'), 'ProductPerformance') },
      { path: 'product-analytics/adoption', element: lazy_page(() => import('@/pages/product/ProductAdoption'), 'ProductAdoption') },

      // Cross Selling
      { path: 'cross-selling/opportunity-matrix', element: lazy_page(() => import('@/pages/crosssell/OpportunityMatrix'), 'OpportunityMatrix') },
      { path: 'cross-selling/recommendations', element: lazy_page(() => import('@/pages/crosssell/Recommendations'), 'Recommendations') },

      // Account Manager
      { path: 'account-manager/performance', element: <AccountManagerCommandCenter /> },
      { path: 'account-manager/portfolio', element: lazy_page(() => import('@/pages/accountmanager/AMPortfolio'), 'AMPortfolio') },
      { path: 'account-manager/revenue', element: lazy_page(() => import('@/pages/accountmanager/AMRevenue'), 'AMRevenue') },
      { path: 'account-manager/renewal', element: lazy_page(() => import('@/pages/accountmanager/AMRenewal'), 'AMRenewal') },

      // Data Management
      { path: 'data-management/import', element: lazy_page(() => import('@/pages/data/ImportData'), 'ImportData') },
      { path: 'data-management/export', element: lazy_page(() => import('@/pages/data/ExportData'), 'ExportData') },

      // Settings
      { path: 'settings', element: lazy_page(() => import('@/pages/Settings'), 'Settings') },
    ],
  },
])
