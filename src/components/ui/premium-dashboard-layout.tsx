'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface MetricCardProps {
  title: string
  value: string
  change?: string
  changeType?: 'positive' | 'negative' | 'neutral'
  icon?: React.ReactNode
  description?: string
}

export function MetricCard({ 
  title, 
  value, 
  change, 
  changeType = 'neutral', 
  icon, 
  description 
}: MetricCardProps) {
  return (
    <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-gray-50/50 hover:shadow-xl transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-3xl font-bold text-gray-900">{value}</p>
            {description && (
              <p className="text-xs text-gray-500">{description}</p>
            )}
          </div>
          {icon && (
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              {icon}
            </div>
          )}
        </div>
        {change && (
          <div className="mt-4">
            <Badge 
              variant="secondary" 
              className={cn(
                "text-xs font-medium",
                changeType === 'positive' && "bg-green-100 text-green-700 border-green-200",
                changeType === 'negative' && "bg-red-100 text-red-700 border-red-200",
                changeType === 'neutral' && "bg-gray-100 text-gray-700 border-gray-200"
              )}
            >
              {change}
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

interface PremiumSectionProps {
  title: string
  description?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}

export function PremiumSection({ 
  title, 
  description, 
  action, 
  children, 
  className 
}: PremiumSectionProps) {
  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
            {title}
          </h2>
          {description && (
            <p className="text-gray-600 mt-1">{description}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}

interface PremiumTableProps {
  headers: string[]
  rows: Array<{
    id: string
    cells: React.ReactNode[]
    status?: 'success' | 'warning' | 'error' | 'neutral'
  }>
  emptyMessage?: string
}

export function PremiumTable({ headers, rows, emptyMessage = "Nenhum dado encontrado" }: PremiumTableProps) {
  if (rows.length === 0) {
    return (
      <Card className="border-0 shadow-lg">
        <CardContent className="p-12 text-center">
          <div className="text-gray-400 text-lg mb-2">📊</div>
          <p className="text-gray-600">{emptyMessage}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-0 shadow-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
            <tr>
              {headers.map((header, index) => (
                <th 
                  key={index} 
                  className="px-6 py-4 text-left text-sm font-semibold text-gray-700 border-b border-gray-200"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((row) => (
              <tr 
                key={row.id} 
                className={cn(
                  "hover:bg-gray-50/50 transition-colors duration-150",
                  row.status === 'success' && "bg-green-50/30",
                  row.status === 'warning' && "bg-yellow-50/30",
                  row.status === 'error' && "bg-red-50/30"
                )}
              >
                {row.cells.map((cell, index) => (
                  <td key={index} className="px-6 py-4 text-sm text-gray-900">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

interface PremiumAlertProps {
  type: 'info' | 'success' | 'warning' | 'error'
  title: string
  message: string
  action?: React.ReactNode
}

export function PremiumAlert({ type, title, message, action }: PremiumAlertProps) {
  const styles = {
    info: "bg-blue-50 border-blue-200 text-blue-800",
    success: "bg-green-50 border-green-200 text-green-800",
    warning: "bg-yellow-50 border-yellow-200 text-yellow-800",
    error: "bg-red-50 border-red-200 text-red-800"
  }

  const icons = {
    info: "ℹ️",
    success: "✅",
    warning: "⚠️",
    error: "❌"
  }

  return (
    <div className={cn("p-4 rounded-xl border-2", styles[type])}>
      <div className="flex items-start gap-3">
        <span className="text-lg">{icons[type]}</span>
        <div className="flex-1">
          <h4 className="font-semibold mb-1">{title}</h4>
          <p className="text-sm opacity-90">{message}</p>
        </div>
        {action && (
          <div className="flex-shrink-0">
            {action}
          </div>
        )}
      </div>
    </div>
  )
}

interface PremiumStatsGridProps {
  stats: Array<{
    label: string
    value: string
    icon?: React.ReactNode
    trend?: {
      value: string
      direction: 'up' | 'down' | 'neutral'
    }
  }>
}

export function PremiumStatsGrid({ stats }: PremiumStatsGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <Card key={index} className="border-0 shadow-lg bg-gradient-to-br from-white to-gray-50/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm font-medium text-gray-600">{stat.label}</div>
              {stat.icon && (
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white text-sm">
                  {stat.icon}
                </div>
              )}
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-2">{stat.value}</div>
            {stat.trend && (
              <div className={cn(
                "text-xs font-medium flex items-center gap-1",
                stat.trend.direction === 'up' && "text-green-600",
                stat.trend.direction === 'down' && "text-red-600",
                stat.trend.direction === 'neutral' && "text-gray-600"
              )}>
                <span>
                  {stat.trend.direction === 'up' && '↗️'}
                  {stat.trend.direction === 'down' && '↘️'}
                  {stat.trend.direction === 'neutral' && '➡️'}
                </span>
                {stat.trend.value}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

interface PremiumDashboardLayoutProps {
  children: React.ReactNode
  className?: string
}

export function PremiumDashboardLayout({ children, className }: PremiumDashboardLayoutProps) {
  return (
    <div className={cn("min-h-screen bg-gradient-to-br from-gray-50 to-white p-6", className)}>
      <div className="max-w-7xl mx-auto space-y-8">
        {children}
      </div>
    </div>
  )
}
