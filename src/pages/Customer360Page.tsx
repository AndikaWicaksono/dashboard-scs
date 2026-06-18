import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Users, Search } from 'lucide-react'
import { customerMap } from '@/data'
import { Button, Badge } from '@/components/ui'
import {
  CustomerDirectory,
  CustomerProfile,
  CustomerRevenueAnalytics,
  CustomerContractAnalytics,
  CustomerProductPortfolio,
  CustomerHealthScore,
  RetentionIntelligence,
  CrossSellPanel,
  CustomerTimeline,
  InsightEngine,
} from '@/components/customer360'

// ─── Directory View ───────────────────────────────────────────────────────────

function DirectoryView({ onSelect }: { onSelect: (id: string) => void }) {
  return (
    <motion.div
      key="directory"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="p-6 space-y-6"
    >
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <div className="size-7 rounded-lg bg-purple-500/20 flex items-center justify-center">
              <Users size={14} className="text-purple-400" />
            </div>
            Customer 360 Analytics
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            Complete customer intelligence platform · PGNCOM SCS Division
          </p>
        </div>
        <Badge variant="accent" size="md" dot>
          <Search size={10} className="mr-0.5" />
          Select customer to view 360° profile
        </Badge>
      </div>

      <CustomerDirectory onSelect={onSelect} />
    </motion.div>
  )
}

// ─── Detail View ──────────────────────────────────────────────────────────────

function DetailView({ customerId, onBack }: { customerId: string; onBack: () => void }) {
  const customer = useMemo(() => customerMap.get(customerId), [customerId])

  if (!customer) {
    return (
      <div className="p-6 flex flex-col items-center py-20 text-center">
        <p className="text-zinc-400">Customer not found</p>
        <Button variant="outline" size="sm" className="mt-4" onClick={onBack}>← Back to Directory</Button>
      </div>
    )
  }

  return (
    <motion.div
      key={`detail-${customerId}`}
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -16 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="p-6 space-y-6"
    >
      {/* Back nav + title */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="shrink-0"
          icon={<ArrowLeft size={14} />}
        >
          Customer Directory
        </Button>
        <div className="text-zinc-700">›</div>
        <p className="text-sm text-zinc-400 truncate">{customer.name}</p>
        <Badge variant="accent" size="sm">360° View</Badge>
      </div>

      {/* Section 2: Profile Header */}
      <CustomerProfile customer={customer} />

      {/* Section 3: Revenue Analytics */}
      <div>
        <SectionLabel number={3} title="Revenue Analytics" />
        <CustomerRevenueAnalytics customer={customer} />
      </div>

      {/* Section 4: Contract Analytics */}
      <div>
        <SectionLabel number={4} title="Contract Analytics" />
        <CustomerContractAnalytics customer={customer} />
      </div>

      {/* Section 5: Product Portfolio */}
      <div>
        <SectionLabel number={5} title="Product Portfolio" />
        <CustomerProductPortfolio customer={customer} />
      </div>

      {/* Section 6+7: Health Score + Retention Intelligence */}
      <div>
        <SectionLabel number={6} title="Health Score & Retention Intelligence" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <CustomerHealthScore customer={customer} />
          <RetentionIntelligence customer={customer} />
        </div>
      </div>

      {/* Section 8: Cross Sell */}
      <div>
        <SectionLabel number={8} title="Cross-Sell Opportunities" />
        <CrossSellPanel customer={customer} />
      </div>

      {/* Section 9: Timeline */}
      <div>
        <SectionLabel number={9} title="Activity Timeline" />
        <CustomerTimeline customer={customer} />
      </div>

      {/* Section 10: AI Insights */}
      <div>
        <SectionLabel number={10} title="AI Business Insights" />
        <InsightEngine customer={customer} />
      </div>
    </motion.div>
  )
}

function SectionLabel({ number, title }: { number: number; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <div className="size-5 rounded bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-500 shrink-0">
        {number}
      </div>
      <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-widest">{title}</p>
      <div className="flex-1 h-px bg-zinc-800/60" />
    </div>
  )
}

// ─── Page Export ──────────────────────────────────────────────────────────────

export function Customer360Page() {
  const [searchParams] = useSearchParams()
  const [selectedId, setSelectedId] = useState<string | null>(searchParams.get('id'))

  return (
    <div className="min-h-full">
      <AnimatePresence mode="wait">
        {selectedId == null ? (
          <DirectoryView key="dir" onSelect={setSelectedId} />
        ) : (
          <DetailView key={`d-${selectedId}`} customerId={selectedId} onBack={() => setSelectedId(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}
