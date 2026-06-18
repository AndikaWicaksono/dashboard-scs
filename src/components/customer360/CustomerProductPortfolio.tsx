import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Package, Zap } from 'lucide-react'
import type { Customer } from '@/types'
import { contracts, monthlyRevenues, productMap } from '@/data'
import { ChartCard } from '@/components/common'
import { formatCurrency } from '@/utils/formatters'
import { COLORS, CHART_COLORS } from '@/constants/colors'

interface Props {
  customer: Customer
}

const PRODUCT_ICONS: Record<string, React.ReactNode> = {
  SISKA:   <Zap size={16} />,
  SINTA:   <Package size={16} />,
  AMBER:   <Package size={16} />,
  GITA:    <Package size={16} />,
  SORAIA:  <Package size={16} />,
  SINATRA: <Package size={16} />,
}

const PRODUCT_COLORS: Record<string, string> = {
  'prod-siska':   COLORS.primary,
  'prod-sinta':   COLORS.secondary,
  'prod-amber':   COLORS.warning,
  'prod-gita':    COLORS.success,
  'prod-soraia':  '#06B6D4',
  'prod-sinatra': '#8B5CF6',
}

export function CustomerProductPortfolio({ customer }: Props) {
  const productData = useMemo(() => {
    const customerContracts = contracts.filter(c => c.customerId === customer.id)
    const productRevMap: Record<string, { contractCount: number; revenue: number; activeContracts: number }> = {}

    customerContracts.forEach(c => {
      if (!productRevMap[c.productId]) {
        productRevMap[c.productId] = { contractCount: 0, revenue: 0, activeContracts: 0 }
      }
      productRevMap[c.productId].contractCount++
      if (c.status === 'Active' || c.status === 'Autorenewed') {
        productRevMap[c.productId].activeContracts++
      }
    })

    const myRevs = monthlyRevenues.filter(r => r.customerId === customer.id && r.year === 2026 && r.month <= 5)
    myRevs.forEach(r => {
      if (productRevMap[r.productId]) {
        productRevMap[r.productId].revenue += r.revenue
      }
    })

    const totalRev = Object.values(productRevMap).reduce((s, v) => s + v.revenue, 0)

    return Object.entries(productRevMap)
      .map(([productId, v]) => {
        const product = productMap.get(productId)
        return {
          productId,
          name: product?.name ?? productId,
          code: product?.code ?? '',
          category: product?.category ?? '',
          contractCount: v.contractCount,
          activeContracts: v.activeContracts,
          revenue: v.revenue,
          share: totalRev > 0 ? (v.revenue / totalRev) * 100 : 0,
          color: PRODUCT_COLORS[productId] ?? CHART_COLORS[0],
        }
      })
      .sort((a, b) => b.revenue - a.revenue)
  }, [customer.id])

  if (productData.length === 0) {
    return (
      <ChartCard title="Product Portfolio" subtitle="Products used by this customer" index={4} minHeight={0}>
        <div className="flex flex-col items-center py-10 text-center">
          <Package size={28} className="text-zinc-700 mb-2" />
          <p className="text-sm text-zinc-500">No product data available</p>
        </div>
      </ChartCard>
    )
  }

  return (
    <ChartCard
      title="Product Portfolio"
      subtitle={`${productData.length} product${productData.length !== 1 ? 's' : ''} in use`}
      index={4}
      minHeight={0}
      badge={
        <span className="text-[10px] text-zinc-500">
          {productData.length === 1 ? (
            <span className="text-amber-400 font-semibold">Single product — cross-sell potential</span>
          ) : (
            <span className="text-emerald-400 font-semibold">Diversified portfolio</span>
          )}
        </span>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {productData.map((p, i) => (
          <motion.div
            key={p.productId}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.05 + i * 0.07 }}
            className="relative p-4 rounded-xl border bg-zinc-900/40 hover:bg-zinc-800/40 transition-colors group overflow-hidden"
            style={{ borderColor: `${p.color}30` }}
          >
            {/* Accent glow */}
            <div
              className="absolute top-0 left-0 right-0 h-0.5"
              style={{ background: `linear-gradient(90deg, ${p.color}80, transparent)` }}
            />

            {/* Icon + name */}
            <div className="flex items-start gap-3 mb-3">
              <div
                className="size-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: `${p.color}20`, color: p.color }}
              >
                {PRODUCT_ICONS[p.code] ?? <Package size={16} />}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-zinc-200 truncate">{p.name}</p>
                <p className="text-[10px] text-zinc-600">{p.category}</p>
              </div>
            </div>

            {/* Revenue */}
            <div className="mb-3">
              <p className="text-[10px] text-zinc-600 mb-0.5">Revenue YTD</p>
              <p className="text-base font-bold text-white">{formatCurrency(p.revenue, true)}</p>
            </div>

            {/* Stats row */}
            <div className="flex items-center justify-between text-[10px] mb-2">
              <span className="text-zinc-500">{p.contractCount} contract{p.contractCount !== 1 ? 's' : ''}</span>
              <span className="text-zinc-500">{p.activeContracts} active</span>
              <span className="font-semibold" style={{ color: p.color }}>{p.share.toFixed(1)}% share</span>
            </div>

            {/* Share bar */}
            <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${p.share}%` }}
                transition={{ duration: 0.6, delay: 0.2 + i * 0.07, ease: 'easeOut' }}
                className="h-full rounded-full"
                style={{ background: p.color }}
              />
            </div>
          </motion.div>
        ))}
      </div>
    </ChartCard>
  )
}
