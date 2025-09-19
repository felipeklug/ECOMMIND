'use client'

import { MessageCircle, Clock, AlertCircle, ExternalLink } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/Tooltip'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Skeleton } from '@/components/ui/Skeleton'

interface TicketItem {
  id: string
  title: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  channel: string
  createdAt: string
}

interface WidgetTicketsOpenProps {
  data?: {
    open: number
    urgent: number
    items: TicketItem[]
  }
  loading?: boolean
  error?: string
  onRetry?: () => void
}

export function WidgetTicketsOpen({ data, loading, error, onRetry }: WidgetTicketsOpenProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'danger'
      case 'high':
        return 'danger'
      case 'medium':
        return 'warning'
      default:
        return 'default'
    }
  }

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'urgent':
      case 'high':
        return <AlertCircle className="w-3 h-3" />
      default:
        return <Clock className="w-3 h-3" />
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
            <MessageCircle className="w-5 h-5" />
            <h3 className="text-lg font-semibold">Tickets Abertos</h3>
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-6 w-8" />
            <Skeleton className="h-6 w-8" />
          </div>
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div className="space-y-1">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-5 w-12" />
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
            <MessageCircle className="w-5 h-5" />
            <h3 className="text-lg font-semibold">Tickets Abertos</h3>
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

  const tickets = data?.items || []
  const hasTickets = tickets.length > 0

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5" />
          <h3 className="text-lg font-semibold">Tickets Abertos</h3>
        </div>
        <div className="flex gap-2">
          <Tooltip content={`${data?.open || 0} tickets abertos`}>
            <Badge variant="default">
              {data?.open || 0}
            </Badge>
          </Tooltip>
          {(data?.urgent || 0) > 0 && (
            <Tooltip content={`${data?.urgent} tickets urgentes`}>
              <Badge variant="danger">
                {data?.urgent}
              </Badge>
            </Tooltip>
          )}
        </div>
      </div>

      {!hasTickets ? (
        <EmptyState
          icon={<MessageCircle className="w-8 h-8" />}
          title="Nenhum ticket aberto"
          description="Todos os atendimentos foram resolvidos"
          size="sm"
        />
      ) : (
        <div className="space-y-3">
          {tickets.slice(0, 5).map((ticket) => (
            <div
              key={ticket.id}
              className="flex items-center justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium text-sm truncate">{ticket.title}</p>
                  <Badge 
                    variant={getPriorityColor(ticket.priority) as any}
                    className="text-xs flex items-center gap-1"
                  >
                    {getPriorityIcon(ticket.priority)}
                    {ticket.priority}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{ticket.channel}</span>
                  <span>•</span>
                  <span>{formatTimeAgo(ticket.createdAt)}</span>
                </div>
              </div>
              
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                <ExternalLink className="w-3 h-3" />
              </Button>
            </div>
          ))}
          
          {tickets.length > 5 && (
            <div className="pt-2 border-t">
              <Button variant="ghost" size="sm" className="w-full">
                Ver todos os {data?.open} tickets
                <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
