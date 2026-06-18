import { ShieldAlert } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function RiskMatrix() {
  return (
    <ComingSoon
      title="Risk Matrix"
      icon={<ShieldAlert size={36} />}
      features={[
        'Interactive 2x2 risk quadrant matrix',
        'Revenue-at-risk quantification',
        'Risk tier segmentation (Critical/High/Medium/Low)',
        'Risk factor attribution analysis',
        'Intervention playbook recommendations',
      ]}
    />
  )
}
