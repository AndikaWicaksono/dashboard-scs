import { Map } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function RevenueByArea() {
  return (
    <ComingSoon
      title="Revenue by Area"
      icon={<Map size={36} />}
      features={[
        'Regional revenue choropleth map',
        'Area revenue growth tracking',
        'Territory performance vs quota',
        'Regional market share analysis',
        'Geographic expansion ROI modeling',
      ]}
    />
  )
}
