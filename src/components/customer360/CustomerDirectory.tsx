import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, ArrowUpDown, ArrowUp, ArrowDown, ChevronRight,
  Users, FilterX, Building2, MapPin,
} from 'lucide-react'
import {
  customers, areas, industries, industryMap, areaMap,
} from '@/data'
import type { RiskLevel, BusinessEntityType } from '@/types'
import { Badge, Avatar, Progress } from '@/components/ui'
import { cn, formatCurrency } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

type SortKey = 'totalRevenue2026' | 'contractCount' | 'healthScore' | 'name'
type SortDir = 'asc' | 'desc'

interface Props {
  onSelect: (id: string) => void
}

function healthColor(score: number) {
  if (score >= 85) return COLORS.success
  if (score >= 65) return COLORS.primary
  if (score >= 40) return COLORS.warning
  return COLORS.danger
}

function SortIcon({ k, sortKey, sortDir }: { k: SortKey; sortKey: SortKey; sortDir: SortDir }) {
  if (sortKey !== k) return <ArrowUpDown size={11} className="text-zinc-700" />
  return sortDir === 'asc'
    ? <ArrowUp size={11} className="text-purple-400" />
    : <ArrowDown size={11} className="text-purple-400" />
}

const SELECT_CLS = 'h-9 px-3 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-zinc-300 focus:outline-none focus:border-purple-500/60 cursor-pointer transition-colors hover:border-zinc-700'

export function CustomerDirectory({ onSelect }: Props) {
  const [search, setSearch] = useState('')
  const [filterIndustry, setFilterIndustry] = useState('')
  const [filterArea, setFilterArea] = useState('')
  const [filterSegment, setFilterSegment] = useState<BusinessEntityType | ''>('')
  const [filterRisk, setFilterRisk] = useState<RiskLevel | ''>('')
  const [sortKey, setSortKey] = useState<SortKey>('totalRevenue2026')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  const filtered = useMemo(() => {
    let result = customers
    if (search) {
      const q = search.toLowerCase()
      result = result.filter(c => c.name.toLowerCase().includes(q))
    }
    if (filterIndustry) result = result.filter(c => c.industryId === filterIndustry)
    if (filterArea) result = result.filter(c => c.areaId === filterArea)
    if (filterSegment) result = result.filter(c => c.businessEntityType === filterSegment)
    if (filterRisk) result = result.filter(c => c.riskLevel === filterRisk)
    return [...result].sort((a, b) => {
      const m = sortDir === 'asc' ? 1 : -1
      if (sortKey === 'totalRevenue2026') return (a.totalRevenue2026 - b.totalRevenue2026) * m
      if (sortKey === 'contractCount') return (a.contractCount - b.contractCount) * m
      if (sortKey === 'healthScore') return (a.healthScore - b.healthScore) * m
      return a.name.localeCompare(b.name) * m
    })
  }, [search, filterIndustry, filterArea, filterSegment, filterRisk, sortKey, sortDir])

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('desc') }
  }

  const hasFilters = Boolean(search || filterIndustry || filterArea || filterSegment || filterRisk)

  function clearFilters() {
    setSearch(''); setFilterIndustry(''); setFilterArea('')
    setFilterSegment(''); setFilterRisk('')
  }

  const totalRevenue = useMemo(() => customers.reduce((s, c) => s + c.totalRevenue2026, 0), [])

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <div className="size-7 rounded-lg bg-purple-500/15 flex items-center justify-center">
              <Users size={14} className="text-purple-400" />
            </div>
            Customer Directory
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5 ml-9">
            Showing <span className="text-zinc-300 font-medium">{filtered.length}</span> of {customers.length} customers
          </p>
        </div>
        <AnimatePresence>
          {hasFilters && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={clearFilters}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 transition-colors"
            >
              <FilterX size={12} />
              Clear filters
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-52">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by customer name…"
            className="w-full h-9 pl-9 pr-3 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/10 transition-colors"
          />
        </div>
        <select value={filterIndustry} onChange={e => setFilterIndustry(e.target.value)} className={SELECT_CLS}>
          <option value="">All Industries</option>
          {industries.map(i => <option key={i.id} value={i.id}>{i.subName}</option>)}
        </select>
        <select value={filterArea} onChange={e => setFilterArea(e.target.value)} className={SELECT_CLS}>
          <option value="">All Areas</option>
          {areas.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        <select value={filterSegment} onChange={e => setFilterSegment(e.target.value as BusinessEntityType | '')} className={SELECT_CLS}>
          <option value="">All Segments</option>
          <option value="PGN Group">PGN Group</option>
          <option value="Pertamina Group">Pertamina Group</option>
          <option value="Pihak ke 3">External (Pihak ke 3)</option>
        </select>
        <select value={filterRisk} onChange={e => setFilterRisk(e.target.value as RiskLevel | '')} className={SELECT_CLS}>
          <option value="">All Risk Levels</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Critical">Critical</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          {/* Header */}
          <div className="min-w-[900px] grid grid-cols-[2.4fr_1fr_0.8fr_1fr_1fr_0.7fr_1.1fr_0.7fr_32px] px-4 py-2.5 border-b border-zinc-800 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider">
            <button className="flex items-center gap-1 hover:text-zinc-400 transition-colors text-left" onClick={() => toggleSort('name')}>
              Customer <SortIcon k="name" sortKey={sortKey} sortDir={sortDir} />
            </button>
            <div className="flex items-center gap-1"><Building2 size={10} />Industry</div>
            <div className="flex items-center gap-1"><MapPin size={10} />Area</div>
            <div>Segment</div>
            <button className="flex items-center gap-1 hover:text-zinc-400 transition-colors text-left" onClick={() => toggleSort('totalRevenue2026')}>
              Revenue YTD <SortIcon k="totalRevenue2026" sortKey={sortKey} sortDir={sortDir} />
            </button>
            <button className="flex items-center gap-1 hover:text-zinc-400 transition-colors text-left" onClick={() => toggleSort('contractCount')}>
              Contracts <SortIcon k="contractCount" sortKey={sortKey} sortDir={sortDir} />
            </button>
            <button className="flex items-center gap-1 hover:text-zinc-400 transition-colors text-left" onClick={() => toggleSort('healthScore')}>
              Health Score <SortIcon k="healthScore" sortKey={sortKey} sortDir={sortDir} />
            </button>
            <div>Risk</div>
            <div />
          </div>

          {/* Body */}
          <div className="min-w-[900px] divide-y divide-zinc-800/50">
            <AnimatePresence mode="popLayout">
              {filtered.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center py-14 text-center"
                >
                  <Users size={32} className="text-zinc-700 mb-3" />
                  <p className="text-sm text-zinc-500">No customers match your filters</p>
                  <button onClick={clearFilters} className="text-xs text-purple-400 hover:text-purple-300 mt-2 transition-colors">
                    Clear all filters
                  </button>
                </motion.div>
              ) : (
                filtered.map((customer, i) => {
                  const industry = industryMap.get(customer.industryId)
                  const area = areaMap.get(customer.areaId)
                  const hColor = healthColor(customer.healthScore)
                  const revenueShare = totalRevenue > 0 ? (customer.totalRevenue2026 / totalRevenue * 100).toFixed(1) : '0'
                  const riskVariant = customer.riskLevel === 'Low' ? 'success' as const
                    : customer.riskLevel === 'Medium' ? 'warning' as const
                    : 'danger' as const

                  return (
                    <motion.div
                      key={customer.id}
                      layout
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18, delay: Math.min(i * 0.015, 0.25) }}
                      onClick={() => onSelect(customer.id)}
                      className="grid grid-cols-[2.4fr_1fr_0.8fr_1fr_1fr_0.7fr_1.1fr_0.7fr_32px] px-4 py-3 items-center hover:bg-zinc-800/50 cursor-pointer group transition-colors"
                    >
                      {/* Name + avatar */}
                      <div className="flex items-center gap-2.5 min-w-0 pr-3">
                        <Avatar name={customer.name} size="sm" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-zinc-200 truncate group-hover:text-white transition-colors">
                            {customer.name}
                          </p>
                          <p className="text-[10px] text-zinc-600 truncate">{customer.customerType}</p>
                        </div>
                      </div>

                      {/* Industry */}
                      <div className="text-xs text-zinc-400 truncate pr-2">{industry?.subName ?? '—'}</div>

                      {/* Area */}
                      <div className="text-xs text-zinc-500 truncate pr-2">{area?.name ?? '—'}</div>

                      {/* Segment */}
                      <div>
                        <span className={cn(
                          'text-[10px] px-2 py-0.5 rounded-full font-medium',
                          customer.businessEntityType === 'PGN Group'
                            ? 'bg-blue-500/10 text-blue-400'
                            : customer.businessEntityType === 'Pertamina Group'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-zinc-700/50 text-zinc-400'
                        )}>
                          {customer.businessEntityType === 'Pihak ke 3' ? 'External' : customer.businessEntityType}
                        </span>
                      </div>

                      {/* Revenue */}
                      <div>
                        <p className="text-xs font-semibold text-white">{formatCurrency(customer.totalRevenue2026, true)}</p>
                        <p className="text-[10px] text-zinc-600">{revenueShare}% share</p>
                      </div>

                      {/* Contracts */}
                      <div className="text-sm font-medium text-zinc-300">{customer.contractCount}</div>

                      {/* Health Score */}
                      <div className="pr-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-bold" style={{ color: hColor }}>{customer.healthScore}</span>
                          <span className="text-[10px] text-zinc-600">
                            {customer.healthScore >= 85 ? 'Excellent' : customer.healthScore >= 65 ? 'Good' : customer.healthScore >= 40 ? 'Warning' : 'Critical'}
                          </span>
                        </div>
                        <Progress value={customer.healthScore} size="sm" color={hColor} />
                      </div>

                      {/* Risk */}
                      <Badge variant={riskVariant} size="sm">{customer.riskLevel}</Badge>

                      {/* Arrow */}
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <ChevronRight size={14} className="text-purple-400" />
                      </div>
                    </motion.div>
                  )
                })
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer count */}
        {filtered.length > 0 && (
          <div className="px-4 py-2.5 border-t border-zinc-800/60 text-[10px] text-zinc-600 flex items-center justify-between">
            <span>{filtered.length} customers · Click row to view Customer 360 profile</span>
            <span>Sorted by: {sortKey === 'totalRevenue2026' ? 'Revenue' : sortKey === 'contractCount' ? 'Contracts' : sortKey === 'healthScore' ? 'Health Score' : 'Name'} ({sortDir === 'desc' ? '↓' : '↑'})</span>
          </div>
        )}
      </div>
    </div>
  )
}
