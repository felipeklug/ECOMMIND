'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  AlertTriangle,
  CheckCircle,
  Clock,
  Package,
  MessageCircle,
  TrendingDown,
  X,
  Check,
  RefreshCw,
  ExternalLink
} from 'lucide-react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface MLAlert {
  id: string
  rule_id: string
  title: string
  description: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  type: 'stock' | 'sync' | 'health' | 'questions' | 'performance'
  data: any
  status: 'active' | 'acknowledged' | 'resolved'
  created_at: string
  acknowledged_at?: string
  resolved_at?: string
}

interface AlertsSummary {
  total: number
  by_severity: {
    critical: number
    high: number
    medium: number
    low: number
  }
  by_type: {
    stock: number
    sync: number
    health: number
    questions: number
    performance: number
  }
}

const severityConfig = {
  critical: { 
    color: 'bg-red-100 text-red-800 border-red-200', 
    icon: AlertTriangle,
    iconColor: 'text-red-600'
  },
  high: { 
    color: 'bg-orange-100 text-orange-800 border-orange-200', 
    icon: AlertTriangle,
    iconColor: 'text-orange-600'
  },
  medium: { 
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200', 
    icon: Clock,
    iconColor: 'text-yellow-600'
  },
  low: { 
    color: 'bg-blue-100 text-blue-800 border-blue-200', 
    icon: Clock,
    iconColor: 'text-blue-600'
  }
}

const typeConfig = {
  stock: { icon: Package, label: 'Estoque', color: 'text-red-600' },
  sync: { icon: RefreshCw, label: 'Sincronização', color: 'text-orange-600' },
  health: { icon: TrendingDown, label: 'Performance', color: 'text-yellow-600' },
  questions: { icon: MessageCircle, label: 'Perguntas', color: 'text-blue-600' },
  performance: { icon: CheckCircle, label: 'Desempenho', color: 'text-purple-600' }
}

export function MLAlertsCard() {
  const [alerts, setAlerts] = useState<MLAlert[]>([])
  const [summary, setSummary] = useState<AlertsSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    fetchAlerts()
  }, [])

  const fetchAlerts = async () => {
    try {
      const response = await fetch('/api/meli/alerts?status=active')
      const data = await response.json()
      
      if (data.data) {
        setAlerts(data.data.slice(0, 5)) // Show only top 5 alerts
        setSummary(data.summary)
      }
    } catch (error) {
      console.error('Error fetching ML alerts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      // Trigger alert check
      await fetch('/api/meli/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'check_all' })
      })
      
      // Refresh alerts list
      await fetchAlerts()
    } catch (error) {
      console.error('Error refreshing alerts:', error)
    } finally {
      setRefreshing(false)
    }
  }

  const handleAcknowledge = async (alertId: string) => {
    try {
      await fetch('/api/meli/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'acknowledge', alertId })
      })
      
      // Update local state
      setAlerts(alerts.map(alert => 
        alert.id === alertId 
          ? { ...alert, status: 'acknowledged', acknowledged_at: new Date().toISOString() }
          : alert
      ))
    } catch (error) {
      console.error('Error acknowledging alert:', error)
    }
  }

  const handleResolve = async (alertId: string) => {
    try {
      await fetch('/api/meli/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'resolve', alertId })
      })
      
      // Remove from local state
      setAlerts(alerts.filter(alert => alert.id !== alertId))
    } catch (error) {
      console.error('Error resolving alert:', error)
    }
  }

  const getActionUrl = (alert: MLAlert): string => {
    switch (alert.type) {
      case 'stock':
        return '/app/mercado-livre/estoque?filter=low_stock'
      case 'sync':
        return '/app/mercado-livre/estoque?filter=sync_error'
      case 'health':
        return '/app/mercado-livre/produtos?filter=low_health'
      case 'questions':
        return '/app/mercado-livre/perguntas?filter=unanswered'
      case 'performance':
        return '/app/mercado-livre/produtos?filter=paused'
      default:
        return '/app/mercado-livre'
    }
  }

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-sm text-muted-foreground">Carregando alertas...</span>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-orange-600" />
          <h3 className="text-lg font-semibold">Alertas ML</h3>
          {summary && summary.total > 0 && (
            <Badge className="bg-red-100 text-red-800">
              {summary.total}
            </Badge>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
          
          <Button variant="outline" size="sm" asChild>
            <Link href="/app/mercado-livre/alertas">
              Ver Todos
              <ExternalLink className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Summary */}
      {summary && summary.total > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
          <div className="text-center p-2 bg-red-50 rounded-lg">
            <p className="text-xs text-muted-foreground">Críticos</p>
            <p className="text-lg font-bold text-red-600">{summary.by_severity.critical}</p>
          </div>
          <div className="text-center p-2 bg-orange-50 rounded-lg">
            <p className="text-xs text-muted-foreground">Altos</p>
            <p className="text-lg font-bold text-orange-600">{summary.by_severity.high}</p>
          </div>
          <div className="text-center p-2 bg-yellow-50 rounded-lg">
            <p className="text-xs text-muted-foreground">Médios</p>
            <p className="text-lg font-bold text-yellow-600">{summary.by_severity.medium}</p>
          </div>
          <div className="text-center p-2 bg-blue-50 rounded-lg">
            <p className="text-xs text-muted-foreground">Baixos</p>
            <p className="text-lg font-bold text-blue-600">{summary.by_severity.low}</p>
          </div>
        </div>
      )}

      {/* Alerts List */}
      <div className="space-y-3">
        {alerts.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
            <p className="text-muted-foreground">Nenhum alerta ativo</p>
            <p className="text-sm text-muted-foreground">Sua integração com o ML está funcionando perfeitamente!</p>
          </div>
        ) : (
          alerts.map((alert) => {
            const severityConf = severityConfig[alert.severity]
            const typeConf = typeConfig[alert.type]
            const SeverityIcon = severityConf.icon
            const TypeIcon = typeConf.icon
            
            return (
              <Alert key={alert.id} className={`${severityConf.color} border`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="flex items-center gap-2">
                      <SeverityIcon className={`w-4 h-4 ${severityConf.iconColor}`} />
                      <TypeIcon className={`w-4 h-4 ${typeConf.color}`} />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-sm">{alert.title}</h4>
                        <Badge variant="outline" className="text-xs">
                          {typeConf.label}
                        </Badge>
                      </div>
                      
                      <AlertDescription className="text-xs mb-2">
                        {alert.description}
                      </AlertDescription>
                      
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(alert.created_at), { 
                            addSuffix: true, 
                            locale: ptBR 
                          })}
                        </p>
                        
                        <div className="flex items-center gap-1">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 px-2 text-xs"
                            asChild
                          >
                            <Link href={getActionUrl(alert)}>
                              Ver
                            </Link>
                          </Button>
                          
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 px-2"
                            onClick={() => handleAcknowledge(alert.id)}
                          >
                            <Check className="w-3 h-3" />
                          </Button>
                          
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 px-2"
                            onClick={() => handleResolve(alert.id)}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Alert>
            )
          })
        )}
      </div>
    </Card>
  )
}
