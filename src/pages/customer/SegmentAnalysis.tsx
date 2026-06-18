import { PieChart } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function SegmentAnalysis() {
  return (
    <ComingSoon
      title="Segment Analysis"
      icon={<PieChart size={36} />}
      features={[
        'Enterprise, Mid-Market, SMB breakdown',
        'Segment revenue contribution analysis',
        'Customer lifetime value by segment',
        'Segment-specific retention strategies',
        'Cross-segment opportunity mapping',
      ]}
    />
  )
}
