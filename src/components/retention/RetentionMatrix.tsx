import { useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, ReferenceArea, Cell,
} from 'recharts'
import { useNavigate } from 'react-router-dom'
import type { RiskLevel } from '@/types'
import { customers } from '@/data'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

const RISK_X: Record<RiskLevel, number> = { Low: 12, Medium: 37, High: 63, Critical: 87 }
const RISK_COLOR: Record<RiskLevel, string> = {
  Low: COLORS.success,
  Medium: COLORS.warning,
  High: '#F97316',
  Critical: COLORS.danger,
}

interface ScatterPoint {
  customerId: string
  name: string
  x: number
  y: number
  size: number
  risk: RiskLevel
  revenue: number
  health: number
}

function hashSpread(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) & 0xffff
  return ((h % 13) - 6)
}

interface TooltipProps {
  active?: boolean
  payload?: Array<{ payload: ScatterPoint }>
}

function MatrixTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload?.[0]) return null
  const d = payload[0].payload
  return (
    <div className="bg-[#18181B] border border-zinc-700/80 rounded-xl p-3 shadow-2xl min-w-[200px]">
      <p className="text-sm font-semibold text-white mb-2 truncate">{d.name}</p>
      <div className="space-y-1">
        <div className="flex justify-between gap-4 text-xs">
          <span className="text-zinc-500">Revenue YTD</span>
          <span className="text-white font-medium">{formatCurrency(d.revenue, true)}</span>
        </div>
        <div className="flex justify-between gap-4 text-xs">
          <span className="text-zinc-500">Risk Level</span>
          <span className="font-semibold" style={{ color: RISK_COLOR[d.risk] }}>{d.risk}</span>
        </div>
        <div className="flex justify-between gap-4 text-xs">
          <span className="text-zinc-500">Health Score</span>
          <span className="text-white font-medium">{d.health}</span>
        </div>
      </div>
      <p className="text-[10px] text-zinc-600 mt-2">Click to open 360° profile</p>
    </div>
  )
}

const QUADRANTS = [
  { x1: 0, x2: 50, y1: 50, y2: 100, fill: COLORS.primary, opacity: 0.04, label: 'Strategic Account', labelX: 18, labelY: 92 },
  { x1: 50, x2: 100, y1: 50, y2: 100, fill: COLORS.danger, opacity: 0.06, label: 'Critical Attention', labelX: 58, labelY: 92 },
  { x1: 0, x2: 50, y1: 0, y2: 50, fill: COLORS.success, opacity: 0.04, label: 'Stable', labelX: 18, labelY: 8 },
  { x1: 50, x2: 100, y1: 0, y2: 50, fill: COLORS.warning, opacity: 0.04, label: 'Monitor', labelX: 58, labelY: 8 },
]

export function RetentionMatrix() {
  const navigate = useNavigate()

  const points = useMemo<ScatterPoint[]>(() => {
    const maxRev = Math.max(...customers.map(c => c.totalRevenue2026), 1)
    return customers.map(c => ({
      customerId: c.id,
      name: c.name,
      x: Math.max(2, Math.min(98, RISK_X[c.riskLevel] + hashSpread(c.id))),
      y: Math.max(2, Math.min(98, (c.totalRevenue2026 / maxRev) * 96 + 2)),
      size: Math.max(40, Math.min(180, (c.totalRevenue2026 / maxRev) * 140 + 40)),
      risk: c.riskLevel,
      revenue: c.totalRevenue2026,
      health: c.healthScore,
    }))
  }, [])

  const handleClick = (data: unknown) => {
    const p = data as ScatterPoint
    if (p?.customerId) navigate(`/customer-analytics/overview?id=${p.customerId}`)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-3">
        <h3 className="text-sm font-semibold text-white">Customer Risk × Revenue Matrix</h3>
        <p className="text-xs text-zinc-500 mt-0.5">
          All 73 customers · Click any point to open 360° profile · Point size = revenue scale
        </p>
      </div>

      {/* Quadrant legend */}
      <div className="px-5 pb-3 flex flex-wrap gap-2">
        {[
          { label: 'Critical Attention', color: COLORS.danger },
          { label: 'Strategic Account', color: COLORS.primary },
          { label: 'Monitor', color: COLORS.warning },
          { label: 'Stable', color: COLORS.success },
        ].map(q => (
          <div key={q.label} className="flex items-center gap-1.5">
            <div className="size-2.5 rounded-full" style={{ background: q.color, opacity: 0.7 }} />
            <span className="text-[10px] text-zinc-500">{q.label}</span>
          </div>
        ))}
        <div className="flex items-center gap-1.5 ml-auto">
          {(['Critical', 'High', 'Medium', 'Low'] as RiskLevel[]).map(r => (
            <div key={r} className="flex items-center gap-1">
              <div className="size-2.5 rounded-full" style={{ background: RISK_COLOR[r] }} />
              <span className="text-[10px] text-zinc-500">{r}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 pb-5" style={{ height: 380 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 20 }}>
            {QUADRANTS.map(q => (
              <ReferenceArea
                key={q.label}
                x1={q.x1} x2={q.x2}
                y1={q.y1} y2={q.y2}
                fill={q.fill}
                fillOpacity={q.opacity}
              />
            ))}
            <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
            <XAxis
              type="number"
              dataKey="x"
              domain={[0, 100]}
              ticks={[12, 37, 63, 87]}
              tickFormatter={(v: number) => ({ 12: 'Low', 37: 'Medium', 63: 'High', 87: 'Critical' }[v] ?? '')}
              tick={{ fontSize: 11, fill: '#71717A' }}
              axisLine={false}
              tickLine={false}
              label={{ value: 'Customer Risk →', position: 'insideBottom', offset: -12, fontSize: 10, fill: '#52525B' }}
            />
            <YAxis
              type="number"
              dataKey="y"
              domain={[0, 100]}
              tickFormatter={(v: number) => `${v}%`}
              tick={{ fontSize: 11, fill: '#71717A' }}
              axisLine={false}
              tickLine={false}
              label={{ value: 'Revenue ↑', angle: -90, position: 'insideLeft', offset: 10, fontSize: 10, fill: '#52525B' }}
            />
            <ZAxis type="number" dataKey="size" range={[35, 200]} />
            <Tooltip content={<MatrixTooltip />} cursor={false} />
            <ReferenceLine x={50} stroke="#3F3F46" strokeDasharray="4 3" strokeWidth={1} />
            <ReferenceLine y={50} stroke="#3F3F46" strokeDasharray="4 3" strokeWidth={1} />
            <Scatter
              data={points}
              onClick={handleClick}
              style={{ cursor: 'pointer' }}
            >
              {points.map((p, i) => (
                <Cell key={i} fill={RISK_COLOR[p.risk]} fillOpacity={0.75} stroke={RISK_COLOR[p.risk]} strokeWidth={1} strokeOpacity={0.5} />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Quadrant summary row */}
      <div className="grid grid-cols-4 border-t border-zinc-800/80">
        {[
          { label: 'Critical Attention', risk: ['Critical', 'High'] as RiskLevel[], rev: true, color: COLORS.danger, bg: 'bg-red-500/5' },
          { label: 'Strategic Account', risk: ['Low', 'Medium'] as RiskLevel[], rev: true, color: COLORS.primary, bg: 'bg-purple-500/5' },
          { label: 'Monitor', risk: ['Critical', 'High'] as RiskLevel[], rev: false, color: COLORS.warning, bg: 'bg-amber-500/5' },
          { label: 'Stable', risk: ['Low', 'Medium'] as RiskLevel[], rev: false, color: COLORS.success, bg: 'bg-green-500/5' },
        ].map(q => {
          const maxRev = Math.max(...customers.map(c => c.totalRevenue2026), 1)
          const medRev = maxRev / 2
          const grp = customers.filter(c =>
            q.risk.includes(c.riskLevel) &&
            (q.rev ? c.totalRevenue2026 >= medRev : c.totalRevenue2026 < medRev)
          )
          return (
            <div key={q.label} className={cn('px-3 py-3 text-center', q.bg)}>
              <p className="text-[10px] font-semibold mb-0.5" style={{ color: q.color }}>{q.label}</p>
              <p className="text-lg font-bold text-white">{grp.length}</p>
              <p className="text-[10px] text-zinc-500">customers</p>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}
