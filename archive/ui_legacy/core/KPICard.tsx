import * as React from "react"
import { motion } from "framer-motion"
import { TrendingUp, TrendingDown, Minus, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { fadeInUp } from "@/lib/motion"

interface KPICardProps {
  label: string
  value: string | number
  trend?: {
    value: number
    period?: string
  }
  variant?: "positive" | "negative" | "neutral"
  icon?: React.ReactNode
  description?: string
  loading?: boolean
  className?: string
  onClick?: () => void
}

export function KPICard({
  label,
  value,
  trend,
  variant = "neutral",
  icon,
  description,
  loading = false,
  className,
  onClick,
}: KPICardProps) {
  const isClickable = !!onClick

  const getTrendIcon = () => {
    if (!trend) return null
    
    if (trend.value > 0) {
      return <TrendingUp className="h-4 w-4" />
    } else if (trend.value < 0) {
      return <TrendingDown className="h-4 w-4" />
    } else {
      return <Minus className="h-4 w-4" />
    }
  }

  const getTrendVariant = () => {
    if (!trend) return "neutral"
    
    if (trend.value > 0) {
      return variant === "negative" ? "danger" : "success"
    } else if (trend.value < 0) {
      return variant === "negative" ? "success" : "danger"
    } else {
      return "neutral"
    }
  }

  const formatTrendValue = (value: number) => {
    const sign = value > 0 ? "+" : ""
    return `${sign}${value}%`
  }

  return (
    <motion.div
      variants={fadeInUp}
      initial="initial"
      animate="animate"
      whileHover={isClickable ? { scale: 1.02 } : undefined}
      whileTap={isClickable ? { scale: 0.98 } : undefined}
    >
      <Card
        variant="default"
        className={cn(
          "relative overflow-hidden",
          {
            "cursor-pointer hover:shadow-brand": isClickable,
            "border-success/30 bg-success/5": variant === "positive",
            "border-danger/30 bg-danger/5": variant === "negative",
          },
          className
        )}
        onClick={onClick}
      >
        {/* Loading Overlay */}
        {loading && (
          <div className="absolute inset-0 bg-surface-2/80 backdrop-blur-sm flex items-center justify-center z-10">
            <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
          </div>
        )}

        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              {icon && (
                <div className="p-2 rounded-xl bg-brand-900 text-brand-400">
                  {icon}
                </div>
              )}
              <div>
                <p className="text-caption text-text-brand-400 font-medium">
                  {label}
                </p>
              </div>
            </div>

            {/* Trend Badge */}
            {trend && (
              <Badge
                variant={getTrendVariant()}
                size="sm"
                className="flex items-center gap-1"
              >
                {getTrendIcon()}
                {formatTrendValue(trend.value)}
              </Badge>
            )}
          </div>

          {/* Value */}
          <div className="mb-2">
            <div className="text-h2 font-bold text-text-brand-100 kpi">
              {loading ? "---" : value}
            </div>
          </div>

          {/* Description & Period */}
          <div className="flex items-center justify-between">
            {description && (
              <p className="text-caption text-text-brand-400">
                {description}
              </p>
            )}
            
            {trend?.period && (
              <p className="text-xs text-text-brand-400 ml-auto">
                vs {trend.period}
              </p>
            )}
          </div>
        </div>

        {/* Accent Border */}
        <div
          className={cn(
            "absolute bottom-0 left-0 right-0 h-1",
            {
              "bg-gradient-to-r from-success/50 to-success": variant === "positive",
              "bg-gradient-to-r from-danger/50 to-danger": variant === "negative",
              "bg-gradient-to-r from-brand-600/50 to-brand-600": variant === "neutral",
            }
          )}
        />
      </Card>
    </motion.div>
  )
}

// Skeleton version for loading states
export function KPICardSkeleton({ className }: { className?: string }) {
  return (
    <Card variant="default" className={cn("animate-pulse", className)}>
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-900" />
            <div className="h-4 w-24 bg-brand-900 rounded" />
          </div>
          <div className="h-6 w-16 bg-brand-900 rounded-xl" />
        </div>
        
        <div className="h-8 w-32 bg-brand-900 rounded mb-2" />
        
        <div className="flex items-center justify-between">
          <div className="h-3 w-20 bg-brand-900 rounded" />
          <div className="h-3 w-16 bg-brand-900 rounded" />
        </div>
      </div>
      
      <div className="h-1 bg-gradient-to-r from-brand-600/50 to-brand-600" />
    </Card>
  )
}
