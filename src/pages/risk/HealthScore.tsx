import { HeartPulse } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function HealthScore() {
  return (
    <ComingSoon
      title="Customer Health Score"
      icon={<HeartPulse size={36} />}
      features={[
        'AI-powered health score calculation',
        'Multi-factor scoring model (usage, payment, engagement)',
        'Health score trend analysis',
        'Automated early warning system',
        'Prescriptive action recommendations',
      ]}
    />
  )
}
