import { ShieldAlert } from 'lucide-react'
import { ComingSoon } from '@/components/common/ComingSoon'

export function FPRiskForecast() {
  return (
    <ComingSoon
      title="Risk Forecast"
      description="Advanced risk forecasting with customer-level risk trajectory modeling, early warning system, and risk mitigation playbooks."
      icon={<ShieldAlert size={32} />}
      features={['Risk trajectory modeling', 'Early warning system', 'Mitigation playbooks', 'Portfolio stress testing']}
    />
  )
}
