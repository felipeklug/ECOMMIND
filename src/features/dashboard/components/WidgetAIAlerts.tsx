'use client'

import { Brain, Lightbulb, AlertTriangle, Zap, ExternalLink } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/Tooltip'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Skeleton } from '@/components/ui/Skeleton'

interface AIAlert {
  id: string
  type: 'opportunity' | 'warning' | 'critical'
  title: string
  description: string
  confidence: number
  createdAt: string
}

interface WidgetAIAlertsProps {
  data?: {
    count: number
    items: AIAlert[]
  }
  loading?: boolean
  error?: string
  onRetry?: () => void
}

export function WidgetAIAlerts({ data, loading, error, onRetry }: WidgetAIAlertsProps) {
  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'opportunity':
        return <Lightbulb className="w-4 h-4 text-green-600" />
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />
      case 'critical':
        return <Zap className="w-4 h-4 text-red-600" />
      default:
        return <Brain className="w-4 h-4" />
    }
  }

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'opportunity':
        return 'success'
      case 'warning':
        return 'warning'
      case 'critical':
        return 'danger'
      default:
        return 'default'
    }
  }

  const getAlertLabel = (type: string) => {
    switch (type) {
      case 'opportunity':
        return 'Oportunidade'
      case 'warning':
        return 'Atenção'
      case 'critical':
        return 'Crítico'
      default:
        return 'Info'
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000)
    
    if (diff < 60) return 'Agora'
    if (diff < 3600) return `${Math.floor(diff / 60)}m`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`
    return `${Math.floor(diff / 86400)}d`
  }

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            <h3 className="text-lg font-semibold">Alertas de IA</h3>
          </div>
          <Skeleton className="h-6 w-8" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
              <Skeleton className="h-4 w-4 mt-1" />
              <div className="flex-1 space-y-1">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            <h3 className="text-lg font-semibold">Alertas de IA</h3>
          </div>
        </div>
        <ErrorState
          message={error}
          onRetry={onRetry}
          size="sm"
        />
      </Card>
    )
  }

  const alerts = data?.items || []
  const hasAlerts = alerts.length > 0

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5" />
          <h3 className="text-lg font-semibold">Alertas de IA</h3>
        </div>
        <Tooltip content={`${data?.count || 0} insights da IA disponíveis`}>
          <Badge variant={hasAlerts ? 'default' : 'default'}>
            {data?.count || 0}
          </Badge>
        </Tooltip>
      </div>

      {!hasAlerts ? (
        <EmptyState
          icon={<Brain className="w-8 h-8" />}
          title="Nenhum alerta novo"
          description="A IA está analisando seus dados"
          size="sm"
        />
      ) : (
        <div className="space-y-3">
          {alerts.slice(0, 4).map((alert) => (
            <div
              key={alert.id}
              className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
            >
              <div className="mt-1">
                {getAlertIcon(alert.type)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium text-sm">{alert.title}</p>
                  <Badge 
                    variant={getAlertColor(alert.type) as any}
                    className="text-xs"
                  >
                    {getAlertLabel(alert.type)}
                  </Badge>
                </div>
                
                <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                  {alert.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{Math.round(alert.confidence)}% confiança</span>
                    <span>•</span>
                    <span>{formatTimeAgo(alert.createdAt)}</span>
                  </div>
                  
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <ExternalLink className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
          
          {alerts.length > 4 && (
            <div className="pt-2 border-t">
              <Button variant="ghost" size="sm" className="w-full">
                Ver todos os {data?.count} alertas
                <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
