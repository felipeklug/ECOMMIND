'use client'

import { Package, AlertTriangle, ExternalLink } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/Tooltip'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Skeleton } from '@/components/ui/Skeleton'

interface StockOutItem {
  id: string
  name: string
  sku: string
  currentStock: number
  minStock: number
  channel: string
}

interface WidgetStockOutProps {
  data?: {
    count: number
    items: StockOutItem[]
  }
  loading?: boolean
  error?: string
  onRetry?: () => void
}

export function WidgetStockOut({ data, loading, error, onRetry }: WidgetStockOutProps) {
  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            <h3 className="text-lg font-semibold">Itens com Ruptura</h3>
          </div>
          <Skeleton className="h-6 w-8" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div className="space-y-1">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-20" />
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
            <Package className="w-5 h-5" />
            <h3 className="text-lg font-semibold">Itens com Ruptura</h3>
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

  const stockOutItems = data?.items || []
  const hasItems = stockOutItems.length > 0

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5" />
          <h3 className="text-lg font-semibold">Itens com Ruptura</h3>
        </div>
        <Tooltip content={`${data?.count || 0} itens com estoque baixo ou zerado`}>
          <Badge variant={hasItems ? 'danger' : 'default'}>
            {data?.count || 0}
          </Badge>
        </Tooltip>
      </div>

      {!hasItems ? (
        <EmptyState
          icon={<Package className="w-8 h-8" />}
          title="Nenhum item em ruptura"
          description="Todos os produtos estão com estoque adequado"
          size="sm"
        />
      ) : (
        <div className="space-y-3">
          {stockOutItems.slice(0, 5).map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium text-sm truncate">{item.name}</p>
                  <Badge variant="info" className="text-xs">
                    {item.channel}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  SKU: {item.sku}
                </p>
              </div>
              
              <div className="flex items-center gap-2">
                <Tooltip content={`Estoque atual: ${item.currentStock} | Mínimo: ${item.minStock}`}>
                  <div className="flex items-center gap-1 text-sm">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    <span className="font-medium text-red-600">
                      {item.currentStock}
                    </span>
                  </div>
                </Tooltip>
                
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <ExternalLink className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))}
          
          {stockOutItems.length > 5 && (
            <div className="pt-2 border-t">
              <Button variant="ghost" size="sm" className="w-full">
                Ver todos os {data?.count} itens
                <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
