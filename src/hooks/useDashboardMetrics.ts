'use client'

import { useState, useEffect } from 'react'

interface DashboardMetrics {
  sales: {
    today: number
    yesterday: number
    change_percentage: number
  }
  orders: {
    today: number
    yesterday: number
    change_percentage: number
  }
  average_ticket: {
    current: number
    previous: number
    change_percentage: number
  }
  margin: {
    current: number
    previous: number
    change_percentage: number
  }
  channels: {
    mercado_livre: number
    shopee: number
    website: number
  }
  alerts: Array<{
    id: string
    type: 'critical' | 'warning' | 'info'
    title: string
    description: string
    created_at: string
  }>
  has_integrations: boolean
  loading?: boolean
}

export function useDashboardMetrics() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchMetrics = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/dashboard/metrics')
      
      if (!response.ok) {
        throw new Error('Erro ao carregar métricas')
      }
      
      const data = await response.json()
      setMetrics(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMetrics()
  }, [])

  const refresh = () => {
    fetchMetrics()
  }

  return {
    metrics,
    loading,
    error,
    refresh
  }
}

// Utility functions
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

export function formatPercentage(value: number): string {
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(1)}%`
}

export function getChangeColor(value: number): string {
  if (value > 0) return 'text-green-600'
  if (value < 0) return 'text-red-600'
  return 'text-gray-600'
}
