'use client'

import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { TrendingUp, TrendingDown, Minus, LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'

interface MetricCardProps {
  title: string
  value: string | number
  change?: number
  changeLabel?: string
  icon: LucideIcon
  loading?: boolean
  color?: 'blue' | 'green' | 'purple' | 'orange' | 'red'
  format?: 'currency' | 'number' | 'percentage'
}

export function MetricCard({
  title,
  value,
  change,
  changeLabel,
  icon: Icon,
  loading = false,
  color = 'blue',
  format = 'number'
}: MetricCardProps) {
  const formatValue = (val: string | number) => {
    if (loading) return '---'
    if (val === 0 || val === '0') return format === 'currency' ? 'R$ 0,00' : '0'
    
    if (format === 'currency' && typeof val === 'number') {
      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
      }).format(val)
    }
    
    if (format === 'percentage' && typeof val === 'number') {
      return `${val.toFixed(1)}%`
    }
    
    return val.toString()
  }

  const getChangeIcon = () => {
    if (change === undefined || change === 0) return Minus
    return change > 0 ? TrendingUp : TrendingDown
  }

  const getChangeColor = () => {
    if (change === undefined || change === 0) return 'text-gray-500'
    return change > 0 ? 'text-green-600' : 'text-red-600'
  }

  const getIconColor = () => {
    const colors = {
      blue: 'text-blue-600 bg-blue-50',
      green: 'text-green-600 bg-green-50',
      purple: 'text-purple-600 bg-purple-50',
      orange: 'text-orange-600 bg-orange-50',
      red: 'text-red-600 bg-red-50'
    }
    return colors[color]
  }

  const ChangeIcon = getChangeIcon()

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{
        y: -2,
        transition: { duration: 0.2 }
      }}
    >
      <Card className="relative overflow-hidden border-0 shadow-md bg-white group cursor-pointer">
        {/* Subtle background */}
        <div className={cn(
          "absolute inset-0 opacity-5 group-hover:opacity-10 transition-opacity duration-300",
          color === 'blue' && "bg-blue-500",
          color === 'green' && "bg-green-500",
          color === 'purple' && "bg-purple-500",
          color === 'orange' && "bg-orange-500",
          color === 'red' && "bg-red-500"
        )} />

        <div className="relative p-6 z-10">
          <div className="flex items-center justify-between mb-6">
            <div
              className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center shadow-sm",
                color === 'blue' && "bg-blue-500",
                color === 'green' && "bg-green-500",
                color === 'purple' && "bg-purple-500",
                color === 'orange' && "bg-orange-500",
                color === 'red' && "bg-red-500"
              )}
            >
              <Icon className="w-6 h-6 text-white" />
            </div>

            {change !== undefined && (
              <div
                className={cn(
                  "flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium",
                  change > 0 && "bg-green-50 text-green-700",
                  change < 0 && "bg-red-50 text-red-700",
                  change === 0 && "bg-gray-50 text-gray-700"
                )}
              >
                <ChangeIcon className="w-3 h-3" />
                <span>{Math.abs(change).toFixed(1)}%</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">
              {title}
            </p>

            {loading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <p className="text-3xl font-bold text-gray-900 tracking-tight">
                {formatValue(value)}
              </p>
            )}

            {changeLabel && (
              <p className="text-xs text-gray-500">
                {changeLabel}
              </p>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
