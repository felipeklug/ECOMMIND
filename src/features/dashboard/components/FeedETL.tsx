'use client'

import { Database, RefreshCw, CheckCircle, XCircle, Clock, Play, RotateCcw } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/Tooltip'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Skeleton } from '@/components/ui/Skeleton'
import { useETLFeed, type ETLFeedItem } from '../hooks/useDashboard'

interface FeedETLProps {
  onRetry?: (itemId: string) => void
}

export function FeedETL({ onRetry }: FeedETLProps) {
  const { data: feedItems, isLoading, error, refresh } = useETLFeed()

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'error':
        return <XCircle className="w-4 h-4 text-red-600" />
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-600" />
      default:
        return <Database className="w-4 h-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'info'
      case 'success':
        return 'success'
      case 'error':
        return 'danger'
      case 'pending':
        return 'warning'
      default:
        return 'default'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'running':
        return 'Executando'
      case 'success':
        return 'Sucesso'
      case 'error':
        return 'Erro'
      case 'pending':
        return 'Pendente'
      default:
        return status
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'sync':
        return '🔄'
      case 'import':
        return '📥'
      case 'export':
        return '📤'
      default:
        return '📊'
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000)
    
    if (diff < 60) return 'Agora'
    if (diff < 3600) return `${Math.floor(diff / 60)}m atrás`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h atrás`
    return date.toLocaleDateString()
  }

  const formatProgress = (item: ETLFeedItem) => {
    if (!item.recordsTotal || item.recordsTotal === 0) return null
    const processed = item.recordsProcessed || 0
    const percentage = Math.round((processed / item.recordsTotal) * 100)
    return `${processed}/${item.recordsTotal} (${percentage}%)`
  }

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            <h3 className="text-lg font-semibold">Feed ETL</h3>
          </div>
          <Skeleton className="h-8 w-20" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <Skeleton className="h-4 w-4" />
              <div className="flex-1 space-y-1">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48" />
              </div>
              <Skeleton className="h-5 w-16" />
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
            <Database className="w-5 h-5" />
            <h3 className="text-lg font-semibold">Feed ETL</h3>
          </div>
        </div>
        <ErrorState
          message={error}
          onRetry={refresh}
          size="sm"
        />
      </Card>
    )
  }

  const hasItems = feedItems.length > 0

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5" />
          <h3 className="text-lg font-semibold">Feed ETL</h3>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={refresh}
          className="h-8"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Atualizar
        </Button>
      </div>

      {!hasItems ? (
        <EmptyState
          icon={<Database className="w-8 h-8" />}
          title="Nenhuma sincronização"
          description="Aguardando processos ETL"
          size="sm"
        />
      ) : (
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {feedItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
            >
              <div className="flex items-center gap-2">
                {getStatusIcon(item.status)}
                <span className="text-lg">{getTypeIcon(item.type)}</span>
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium text-sm truncate">
                    {item.source} - {item.message}
                  </p>
                  <Badge 
                    variant={getStatusColor(item.status) as any}
                    className="text-xs"
                  >
                    {getStatusLabel(item.status)}
                  </Badge>
                </div>
                
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{formatTimeAgo(item.startedAt)}</span>
                  {formatProgress(item) && (
                    <>
                      <span>•</span>
                      <span>{formatProgress(item)}</span>
                    </>
                  )}
                  {item.completedAt && (
                    <>
                      <span>•</span>
                      <span>Concluído em {formatTimeAgo(item.completedAt)}</span>
                    </>
                  )}
                </div>
                
                {item.error && (
                  <p className="text-xs text-red-600 mt-1 truncate">
                    {item.error}
                  </p>
                )}
              </div>
              
              <div className="flex items-center gap-1">
                {item.status === 'error' && onRetry && (
                  <Tooltip content="Tentar novamente">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onRetry(item.id)}
                      className="h-6 w-6 p-0"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </Button>
                  </Tooltip>
                )}
                
                {item.status === 'pending' && (
                  <Tooltip content="Iniciar processo">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                    >
                      <Play className="w-3 h-3" />
                    </Button>
                  </Tooltip>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
