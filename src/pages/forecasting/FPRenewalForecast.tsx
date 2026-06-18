import { RefreshCw } from 'lucide-react'
import { ComingSoon } from '@/components/common/ComingSoon'

export function FPRenewalForecast() {
  return (
    <ComingSoon
      title="Renewal Forecast"
      description="Deep-dive renewal analytics with account-level renewal probability scoring, intervention triggers, and renewal campaign management."
      icon={<RefreshCw size={32} />}
      features={['Account-level scoring', 'Intervention triggers', 'Campaign management', 'Renewal timeline']}
    />
  )
}
