'use client'

import { DollarSign, TrendingUp, TrendingDown } from 'lucide-react'
import { KpiStat } from '@/components/ui/KpiStat'
import { Tooltip } from '@/components/ui/Tooltip'
import { formatCurrency, formatPercentage } from '../hooks/useDashboard'

interface WidgetSalesTodayProps {
  data?: {
    today: number
    yesterday: number
    change: number
    changeType: 'increase' | 'decrease' | 'neutral'
  }
  loading?: boolean
  error?: string
}

export function WidgetSalesToday({ data, loading, error }: WidgetSalesTodayProps) {
  const getIcon = () => {
    if (!data) return <DollarSign className="w-4 h-4" />
    
    switch (data.changeType) {
      case 'increase':
        return <TrendingUp className="w-4 h-4 text-green-600" />
      case 'decrease':
        return <TrendingDown className="w-4 h-4 text-red-600" />
      default:
        return <DollarSign className="w-4 h-4" />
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
    <Tooltip content="Vendas realizadas hoje comparadas com ontem">
      <KpiStat
        title="Vendas Hoje"
        value={data ? formatCurrency(data.today) : '--'}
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
