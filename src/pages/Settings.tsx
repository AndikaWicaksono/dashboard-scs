import { Settings as SettingsIcon } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function Settings() {
  return (
    <ComingSoon
      title="Settings"
      icon={<SettingsIcon size={36} />}
      features={[
        'User preferences & theme configuration',
        'Dashboard layout customization',
        'Notification & alert settings',
        'Data refresh interval configuration',
        'Role-based access control',
        'API integration management',
      ]}
    />
  )
}
