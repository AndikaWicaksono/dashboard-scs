import { Lightbulb } from 'lucide-react'
import { ComingSoon } from '@/components/common/ComingSoon'

export function FPStrategicRec() {
  return (
    <ComingSoon
      title="Strategic Recommendations"
      description="AI-powered strategic playbooks with prioritized action plans, execution tracking, and ROI impact measurement per recommendation."
      icon={<Lightbulb size={32} />}
      features={['AI-powered playbooks', 'Execution tracking', 'ROI measurement', 'Priority action plans']}
    />
  )
}
