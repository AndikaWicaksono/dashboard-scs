import { Lightbulb } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function Recommendations() {
  return (
    <ComingSoon
      title="Cross-Sell Recommendations"
      icon={<Lightbulb size={36} />}
      features={[
        'AI-powered product recommendations per customer',
        'Recommendation confidence score',
        'Similar customer purchase pattern analysis',
        'Next best product prediction engine',
        'Campaign & outreach action triggers',
      ]}
    />
  )
}
