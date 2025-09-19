'use client'

import { useState, useEffect } from 'react'
import useSWR from 'swr'

// Types
export interface DashboardSummary {
  sales: {
    today: number
    yesterday: number
    change: number
    changeType: 'increase' | 'decrease' | 'neutral'
  }
  orders: {
    today: number
    yesterday: number
    change: number
    changeType: 'increase' | 'decrease' | 'neutral'
  }
  stockOut: {
    count: number
    items: Array<{
      id: string
      name: string
      sku: string
      currentStock: number
      minStock: number
      channel: string
    }>
  }
  tickets: {
    open: number
    urgent: number
    items: Array<{
      id: string
      title: string
      priority: 'low' | 'medium' | 'high' | 'urgent'
      channel: string
      createdAt: string
    }>
  }
  aiAlerts: {
    count: number
    items: Array<{
      id: string
      type: 'opportunity' | 'warning' | 'critical'
      title: string
      description: string
      confidence: number
      createdAt: string
    }>
  }
}

export interface ETLFeedItem {
  id: string
  source: string
  type: 'sync' | 'import' | 'export'
  status: 'running' | 'success' | 'error' | 'pending'
  message: string
  startedAt: string
  completedAt?: string
  recordsProcessed?: number
  recordsTotal?: number
  error?: string
}

// Fetcher function
const fetcher = (url: string) => fetch(url).then(res => res.json())

// Hook for dashboard summary
export function useDashboardSummary() {
  const { data, error, isLoading, mutate } = useSWR<DashboardSummary>(
    '/api/dashboard/summary',
    fetcher,
    {
      refreshInterval: 30000, // Refresh every 30 seconds
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
    }
  )

  return {
    data,
    error,
    isLoading,
    refresh: mutate,
  }
}

// Hook for ETL feed
export function useETLFeed() {
  const { data, error, isLoading, mutate } = useSWR<ETLFeedItem[]>(
    '/api/dashboard/etl-feed',
    fetcher,
    {
      refreshInterval: 10000, // Refresh every 10 seconds
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
    }
  )

  return {
    data: data || [],
    error,
    isLoading,
    refresh: mutate,
  }
}

// Hook for analytics tracking
export function useDashboardAnalytics() {
  useEffect(() => {
    // Track dashboard view
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'dashboard_view', {
        page_title: 'Dashboard Principal',
        page_location: window.location.href,
      })
    }
  }, [])
}

// Hook for real-time updates
export function useRealTimeUpdates() {
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date())
    }, 30000) // Update timestamp every 30 seconds

    return () => clearInterval(interval)
  }, [])

  return {
    lastUpdate,
    formatLastUpdate: () => {
      const now = new Date()
      const diff = Math.floor((now.getTime() - lastUpdate.getTime()) / 1000)
      
      if (diff < 60) return 'Agora mesmo'
      if (diff < 3600) return `${Math.floor(diff / 60)}m atrás`
      if (diff < 86400) return `${Math.floor(diff / 3600)}h atrás`
      return lastUpdate.toLocaleDateString()
    }
  }
}

// Utility functions
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

export const formatNumber = (value: number): string => {
  return new Intl.NumberFormat('pt-BR').format(value)
}

export const formatPercentage = (value: number): string => {
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(1)}%`
}

export const getChangeType = (current: number, previous: number): 'increase' | 'decrease' | 'neutral' => {
  if (current > previous) return 'increase'
  if (current < previous) return 'decrease'
  return 'neutral'
}

export const calculateChange = (current: number, previous: number): number => {
  if (previous === 0) return 0
  return ((current - previous) / previous) * 100
}
