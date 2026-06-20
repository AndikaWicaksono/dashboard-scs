export interface NavItem {
  id: string
  label: string
  icon: string
  path: string
  children?: NavItem[]
  badge?: number
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'LayoutDashboard',
    path: '/',
  },
  {
    id: 'customer-analytics',
    label: 'Customer Analytics',
    icon: 'Users',
    path: '/customer-analytics',
    children: [
      { id: 'customer-overview', label: 'Customer Overview', icon: 'UserCircle', path: '/customer-analytics/overview' },
      { id: 'industry-analysis', label: 'Industry Analysis', icon: 'Factory', path: '/customer-analytics/industry' },
      { id: 'area-analysis', label: 'Area Analysis', icon: 'MapPin', path: '/customer-analytics/area' },
      { id: 'segment-analysis', label: 'Segment Analysis', icon: 'PieChart', path: '/customer-analytics/segment' },
    ],
  },
  {
    id: 'revenue-analytics',
    label: 'Revenue Analytics',
    icon: 'TrendingUp',
    path: '/revenue-analytics',
    children: [
      { id: 'revenue-customer', label: 'Revenue by Customer', icon: 'UserCheck', path: '/revenue-analytics/customer' },
      { id: 'revenue-product', label: 'Revenue by Product', icon: 'Package', path: '/revenue-analytics/product' },
      { id: 'revenue-industry', label: 'Revenue by Industry', icon: 'Building2', path: '/revenue-analytics/industry' },
      { id: 'revenue-area', label: 'Revenue by Area', icon: 'Map', path: '/revenue-analytics/area' },
    ],
  },
  {
    id: 'contract-analytics',
    label: 'Contract Analytics',
    icon: 'FileText',
    path: '/contract-analytics',
    children: [
      { id: 'active-contracts', label: 'Active Contracts', icon: 'FileCheck', path: '/contract-analytics/active' },
      { id: 'expiring-contracts', label: 'Expiring Contracts', icon: 'FileClock', path: '/contract-analytics/expiring', badge: 12 },
      { id: 'renewal-pipeline', label: 'Renewal Pipeline', icon: 'RefreshCw', path: '/contract-analytics/renewal' },
    ],
  },
  {
    id: 'customer-risk',
    label: 'Customer Risk',
    icon: 'ShieldAlert',
    path: '/customer-risk',
    children: [
      { id: 'customer-monitoring', label: 'Customer Monitoring', icon: 'Monitor', path: '/customer-risk/monitoring', badge: 5 },
      { id: 'retention-intelligence', label: 'Retention Intelligence', icon: 'Shield', path: '/customer-risk/retention', badge: 1 },
      { id: 'health-score', label: 'Health Score', icon: 'HeartPulse', path: '/customer-risk/health-score' },
      { id: 'risk-matrix', label: 'Risk Matrix', icon: 'Grid3X3', path: '/customer-risk/risk-matrix' },
    ],
  },
  {
    id: 'product-intelligence',
    label: 'Product Intelligence',
    icon: 'Layers3',
    path: '/product-intelligence',
    children: [
      { id: 'pi-command', label: 'Product Command Center', icon: 'BarChart3', path: '/product-intelligence/command-center', badge: 1 },
      { id: 'pi-revenue', label: 'Revenue Intelligence', icon: 'TrendingUp', path: '/product-intelligence/revenue' },
      { id: 'pi-adoption', label: 'Adoption Analytics', icon: 'Users', path: '/product-intelligence/adoption' },
      { id: 'pi-crosssell', label: 'Cross-Sell Intelligence', icon: 'Shuffle', path: '/product-intelligence/cross-sell' },
      { id: 'pi-risk', label: 'Product Risk Analytics', icon: 'ShieldAlert', path: '/product-intelligence/risk' },
    ],
  },
  {
    id: 'forecasting',
    label: 'Forecasting & Planning',
    icon: 'LineChart',
    path: '/forecasting',
    children: [
      { id: 'fp-revenue',   label: 'Revenue Forecast',            icon: 'TrendingUp',  path: '/forecasting/revenue',   badge: 1 },
      { id: 'fp-renewal',   label: 'Renewal Forecast',            icon: 'RefreshCw',   path: '/forecasting/renewal' },
      { id: 'fp-risk',      label: 'Risk Forecast',               icon: 'ShieldAlert', path: '/forecasting/risk' },
      { id: 'fp-growth',    label: 'Growth Opportunity',          icon: 'Rocket',      path: '/forecasting/growth' },
      { id: 'fp-scenario',  label: 'Scenario Simulator',          icon: 'Sliders',     path: '/forecasting/scenario' },
      { id: 'fp-strategy',  label: 'Strategic Recommendations',   icon: 'Lightbulb',   path: '/forecasting/strategy' },
    ],
  },
  {
    id: 'cross-selling',
    label: 'Cross Selling',
    icon: 'Shuffle',
    path: '/cross-selling',
    children: [
      { id: 'opportunity-matrix', label: 'Opportunity Matrix', icon: 'Grid2X2', path: '/cross-selling/opportunity-matrix' },
      { id: 'recommendations', label: 'Recommendations', icon: 'Lightbulb', path: '/cross-selling/recommendations' },
    ],
  },
  {
    id: 'account-manager',
    label: 'Account Manager',
    icon: 'Briefcase',
    path: '/account-manager',
    children: [
      { id: 'am-performance', label: 'Performance Command Center', icon: 'BarChart3', path: '/account-manager/performance', badge: 1 },
      { id: 'am-portfolio', label: 'Portfolio Analytics', icon: 'PieChart', path: '/account-manager/portfolio' },
      { id: 'am-revenue', label: 'Revenue Intelligence', icon: 'TrendingUp', path: '/account-manager/revenue' },
      { id: 'am-renewal', label: 'Renewal Intelligence', icon: 'RefreshCw', path: '/account-manager/renewal' },
    ],
  },
]

export const BOTTOM_NAV_ITEMS: NavItem[] = [
  {
    id: 'data-management',
    label: 'Data Management',
    icon: 'Database',
    path: '/data-management',
    children: [
      { id: 'import-data', label: 'Import Data', icon: 'Upload', path: '/data-management/import' },
      { id: 'export-data', label: 'Export Data', icon: 'Download', path: '/data-management/export' },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'Settings',
    path: '/settings',
  },
]
