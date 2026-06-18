import { TrendingUp } from 'lucide-react'
import { ComingSoon } from '@/components/common/ComingSoon'

export function FPRevenueForecast() {
  return (
    <ComingSoon
      title="Revenue Forecast"
      description="Dedicated revenue forecasting module with advanced trend analysis, seasonality modeling, and confidence interval visualization."
      icon={<TrendingUp size={32} />}
      features={['Advanced trend modeling', 'Seasonality analysis', 'Confidence intervals', 'Division breakdown']}
    />
  )
}
