import { ShieldAlert } from 'lucide-react'
import { ComingSoon } from '@/components/common/ComingSoon'

export function PIRisk() {
  return (
    <ComingSoon
      title="Product Risk Analytics"
      description="Advanced product risk analysis: customer dependency mapping, churn prediction, and revenue stress testing."
      icon={<ShieldAlert size={32} />}
      features={['Customer dependency mapping', 'Revenue stress test', 'Churn risk scoring', 'Diversification recommendations']}
    />
  )
}
