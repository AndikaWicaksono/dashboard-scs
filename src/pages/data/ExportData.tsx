import { Download } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function ExportData() {
  return (
    <ComingSoon
      title="Export Data"
      icon={<Download size={36} />}
      features={[
        'Custom report builder',
        'PDF, Excel, CSV export formats',
        'Scheduled automated exports',
        'Executive summary generation',
        'Data privacy masking options',
      ]}
    />
  )
}
