import { FileCheck } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function ActiveContracts() {
  return (
    <ComingSoon
      title="Active Contracts"
      icon={<FileCheck size={36} />}
      features={[
        'Full active contract register',
        'Contract value & term analysis',
        'Contract status dashboard',
        'Product-contract mapping',
        'Contract compliance tracking',
      ]}
    />
  )
}
