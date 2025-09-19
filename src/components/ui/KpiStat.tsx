'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Card } from './Card'

const kpiStatVariants = cva(
  'relative overflow-hidden',
  {
    variants: {
      variant: {
        default: 'bg-surface text-text',
        success: 'bg-success/10 text-success border-success/20',
        warning: 'bg-warning/10 text-warning border-warning/20',
        danger: 'bg-danger/10 text-danger border-danger/20',
        info: 'bg-primary/10 text-primary border-primary/20',
      },
      size: {
        sm: 'p-4',
        md: 'p-6',
        lg: 'p-8',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
)

interface KpiStatProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof kpiStatVariants> {
  title: string
  value: string | number
  change?: {
    value: string | number
    type: 'increase' | 'decrease' | 'neutral'
    period?: string
  }
  icon?: React.ReactNode
  loading?: boolean
  error?: string
}

const KpiStat = React.forwardRef<HTMLDivElement, KpiStatProps>(
  ({ className, variant, size, title, value, change, icon, loading, error, ...props }, ref) => {
    if (loading) {
      return (
        <Card ref={ref} className={cn(kpiStatVariants({ variant, size, className }))} {...props}>
          <div className="animate-pulse">
            <div className="flex items-center justify-between space-y-0 pb-2">
              <div className="h-4 bg-gray-200 rounded w-20"></div>
              {icon && <div className="h-5 w-5 bg-gray-200 rounded"></div>}
            </div>
            <div className="h-8 bg-gray-200 rounded w-24 mb-1"></div>
            <div className="h-3 bg-gray-200 rounded w-32"></div>
          </div>
        </Card>
      )
    }

    if (error) {
      return (
        <Card ref={ref} className={cn(kpiStatVariants({ variant: 'danger', size, className }))} {...props}>
          <div className="flex items-center justify-between space-y-0 pb-2">
            <h3 className="text-sm font-medium">{title}</h3>
            {icon}
          </div>
          <div className="text-2xl font-bold">--</div>
          <p className="text-xs text-red-600">{error}</p>
        </Card>
      )
    }

    const getChangeColor = () => {
      if (!change) return ''
      switch (change.type) {
        case 'increase':
          return 'text-green-600'
        case 'decrease':
          return 'text-red-600'
        default:
          return 'text-gray-600'
      }
    }

    const getChangeIcon = () => {
      if (!change) return null
      switch (change.type) {
        case 'increase':
          return '↗'
        case 'decrease':
          return '↘'
        default:
          return '→'
      }
    }

    return (
      <Card ref={ref} className={cn(kpiStatVariants({ variant, size, className }))} {...props}>
        <div className="flex items-center justify-between space-y-0 pb-2">
          <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
          {icon && <div className="text-muted-foreground">{icon}</div>}
        </div>
        <div className="text-2xl font-bold">{value}</div>
        {change && (
          <p className={cn('text-xs flex items-center gap-1', getChangeColor())}>
            <span>{getChangeIcon()}</span>
            <span>{change.value}</span>
            {change.period && <span className="text-muted-foreground">vs {change.period}</span>}
          </p>
        )}
      </Card>
    )
  }
)

KpiStat.displayName = 'KpiStat'

export { KpiStat, kpiStatVariants }
