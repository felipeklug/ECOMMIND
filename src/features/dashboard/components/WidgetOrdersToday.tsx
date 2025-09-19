'use client'

import { ShoppingCart, TrendingUp, TrendingDown } from 'lucide-react'
import { KpiStat } from '@/components/ui/KpiStat'
import { Tooltip } from '@/components/ui/Tooltip'
import { formatNumber, formatPercentage } from '../hooks/useDashboard'

interface WidgetOrdersTodayProps {
  data?: {
    today: number
    yesterday: number
    change: number
    changeType: 'increase' | 'decrease' | 'neutral'
  }
  loading?: boolean
  error?: string
}

export function WidgetOrdersToday({ data, loading, error }: WidgetOrdersTodayProps) {
  const getIcon = () => {
    if (!data) return <ShoppingCart className="w-4 h-4" />
    
    switch (data.changeType) {
      case 'increase':
        return <TrendingUp className="w-4 h-4 text-green-600" />
      case 'decrease':
        return <TrendingDown className="w-4 h-4 text-red-600" />
      default:
        return <ShoppingCart className="w-4 h-4" />
    }
  }

  const getVariant = () => {
    if (error) return 'danger'
    if (!data) return 'default'
    
    switch (data.changeType) {
      case 'increase':
        return 'success'
      case 'decrease':
        return 'warning'
      default:
        return 'default'
    }
  }

  return (
    <Tooltip content="Número de pedidos recebidos hoje comparado com ontem">
      <KpiStat
        title="Pedidos do Dia"
        value={data ? formatNumber(data.today) : '--'}
        change={data ? {
          value: formatPercentage(data.change),
          type: data.changeType,
          period: 'ontem'
        } : undefined}
        icon={getIcon()}
        variant={getVariant()}
        loading={loading}
        error={error}
      />
    </Tooltip>
  )
}
