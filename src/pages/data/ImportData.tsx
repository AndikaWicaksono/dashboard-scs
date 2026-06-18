import { Upload } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function ImportData() {
  return (
    <ComingSoon
      title="Import Data"
      icon={<Upload size={36} />}
      features={[
        'CSV/Excel file import wizard',
        'Data validation & mapping',
        'CRM data field auto-detection',
        'Duplicate detection & merge',
        'Import history & audit log',
      ]}
    />
  )
}
