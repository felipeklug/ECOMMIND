'use client'

import { useState } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DataTable } from '@/components/ui/data-table'
import { Input } from '@/components/ui/input'
import { usePaginatedData } from '@/hooks/usePaginatedData'
import { 
  ArrowUpDown, 
  Package,
  AlertTriangle,
  CheckCircle,
  Clock,

  Edit,
  TrendingUp,
  TrendingDown,
  Minus,
  RefreshCw
} from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

interface MLInventoryItem {
  id: string
  meli_id: string
  sku: string
  title: string
  thumbnail?: string
  internal_stock: number
  ml_available_quantity: number
  ml_sold_quantity: number
  sync_status: 'synced' | 'pending' | 'error' | 'disabled'
  last_sync: string
  price: number
  status: 'active' | 'paused' | 'closed'
  sales_velocity: number // vendas por dia
  stock_coverage_days: number
  low_stock_threshold: number
  auto_sync_enabled: boolean
  sync_error?: string
}

const syncStatusConfig = {
  synced: { label: 'Sincronizado', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  error: { label: 'Erro', color: 'bg-red-100 text-red-800', icon: AlertTriangle },
  disabled: { label: 'Desabilitado', color: 'bg-gray-100 text-gray-800', icon: Minus },
}

const getStockStatus = (item: MLInventoryItem) => {
  const diff = item.internal_stock - item.ml_available_quantity
  if (diff === 0) return { label: 'Sincronizado', color: 'bg-green-100 text-green-800', icon: CheckCircle }
  if (diff > 0) return { label: 'ML Menor', color: 'bg-blue-100 text-blue-800', icon: TrendingDown }
  return { label: 'ML Maior', color: 'bg-orange-100 text-orange-800', icon: TrendingUp }
}

const getCoverageStatus = (days: number) => {
  if (days <= 7) return { label: 'Crítico', color: 'bg-red-100 text-red-800' }
  if (days <= 15) return { label: 'Baixo', color: 'bg-yellow-100 text-yellow-800' }
  if (days <= 30) return { label: 'Normal', color: 'bg-green-100 text-green-800' }
  return { label: 'Alto', color: 'bg-blue-100 text-blue-800' }
}

export default function MLInventoryPage() {
  const [selectedItems, setSelectedItems] = useState<string[]>([])
  const [bulkUpdateQuantity, setBulkUpdateQuantity] = useState('')

  const {
    data: inventory,
    isLoading,
    error,
    paginationProps,
    updateFilter,
    filters,
    refresh,
  } = usePaginatedData<MLInventoryItem>('/api/meli/inventory', {
    initialPageSize: 20,
  })

  const columns: ColumnDef<MLInventoryItem>[] = [
    {
      id: 'select',
      header: ({ table }) => (
        <input
          type="checkbox"
          checked={table.getIsAllPageRowsSelected()}
          onChange={(e) => table.toggleAllPageRowsSelected(!!e.target.checked)}
          className="rounded border-gray-300"
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          checked={row.getIsSelected()}
          onChange={(e) => row.toggleSelected(!!e.target.checked)}
          className="rounded border-gray-300"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: 'thumbnail',
      header: '',
      cell: ({ row }) => (
        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
          {row.original.thumbnail ? (
            <img 
              src={row.original.thumbnail} 
              alt={row.original.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <Package className="w-6 h-6 text-gray-400" />
          )}
        </div>
      ),
      enableSorting: false,
    },
    {
      accessorKey: 'title',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 font-medium"
        >
          Produto
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="space-y-1">
          <p className="font-medium text-sm leading-tight">{row.original.title}</p>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {row.original.sku}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {row.original.meli_id}
            </Badge>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'stock_comparison',
      header: 'Estoque',
      cell: ({ row }) => {
        const stockStatus = getStockStatus(row.original)
        const Icon = stockStatus.icon
        const diff = row.original.internal_stock - row.original.ml_available_quantity
        
        return (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="text-center">
                <p className="text-xs text-gray-500">Interno</p>
                <p className="font-medium">{row.original.internal_stock}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-500">ML</p>
                <p className="font-medium">{row.original.ml_available_quantity}</p>
              </div>
            </div>
            <Badge className={stockStatus.color}>
              <Icon className="w-3 h-3 mr-1" />
              {diff !== 0 && (
                <span className="mr-1">
                  {diff > 0 ? '+' : ''}{diff}
                </span>
              )}
              {stockStatus.label}
            </Badge>
          </div>
        )
      },
    },
    {
      accessorKey: 'sales_velocity',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 font-medium"
        >
          Velocidade
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="space-y-1">
          <p className="font-medium">{row.original.sales_velocity.toFixed(1)}/dia</p>
          <p className="text-xs text-gray-500">
            Vendidos: {row.original.ml_sold_quantity}
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'stock_coverage_days',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 font-medium"
        >
          Cobertura
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const coverage = row.original.stock_coverage_days
        const status = getCoverageStatus(coverage)
        
        return (
          <div className="space-y-1">
            <p className="font-medium">{coverage} dias</p>
            <Badge className={status.color}>
              {status.label}
            </Badge>
          </div>
        )
      },
    },
    {
      accessorKey: 'sync_status',
      header: 'Sincronização',
      cell: ({ row }) => {
        const syncStatus = syncStatusConfig[row.original.sync_status]
        const Icon = syncStatus.icon
        
        return (
          <div className="space-y-1">
            <Badge className={syncStatus.color}>
              <Icon className="w-3 h-3 mr-1" />
              {syncStatus.label}
            </Badge>
            <p className="text-xs text-gray-500">
              {formatDate(row.original.last_sync)}
            </p>
            {row.original.sync_error && (
              <p className="text-xs text-red-500 truncate max-w-[100px]" title={row.original.sync_error}>
                {row.original.sync_error}
              </p>
            )}
          </div>
        )
      },
    },
    {
      id: 'actions',
      header: 'Ações',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => handleSyncSingle(row.original.id)}
            disabled={row.original.sync_status === 'pending'}
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <Edit className="w-4 h-4" />
          </Button>
        </div>
      ),
      enableSorting: false,
    },
  ]

  const handleSyncSingle = async (itemId: string) => {
    // TODO: Implement single item sync
    console.log('Syncing item:', itemId)
  }

  const handleBulkSync = async () => {
    // TODO: Implement bulk sync
    console.log('Bulk syncing items:', selectedItems)
  }

  const handleBulkUpdate = async () => {
    if (!bulkUpdateQuantity || selectedItems.length === 0) return
    
    // TODO: Implement bulk quantity update
    console.log('Bulk updating quantity:', bulkUpdateQuantity, 'for items:', selectedItems)
  }

  const handleSyncAll = async () => {
    // TODO: Implement sync all
    console.log('Syncing all items...')
  }

  const filters_component = (
    <div className="flex items-center gap-2">
      <select
        value={filters.sync_status || ''}
        onChange={(e) => updateFilter('sync_status', e.target.value || undefined)}
        className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
      >
        <option value="">Todos os status</option>
        <option value="synced">Sincronizado</option>
        <option value="pending">Pendente</option>
        <option value="error">Erro</option>
        <option value="disabled">Desabilitado</option>
      </select>
      
      <select
        value={filters.stock_status || ''}
        onChange={(e) => updateFilter('stock_status', e.target.value || undefined)}
        className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
      >
        <option value="">Todos os estoques</option>
        <option value="synced">Sincronizado</option>
        <option value="ml_lower">ML Menor</option>
        <option value="ml_higher">ML Maior</option>
      </select>
      
      <select
        value={filters.coverage || ''}
        onChange={(e) => updateFilter('coverage', e.target.value || undefined)}
        className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
      >
        <option value="">Todas as coberturas</option>
        <option value="critical">Crítico (≤7 dias)</option>
        <option value="low">Baixo (≤15 dias)</option>
        <option value="normal">Normal (≤30 dias)</option>
        <option value="high">Alto (&gt;30 dias)</option>
      </select>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Estoque Mercado Livre</h1>
          <p className="text-muted-foreground">
            Sincronize e gerencie o estoque entre seu sistema e o Mercado Livre
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleSyncAll}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Sincronizar Tudo
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Sincronizados</p>
              <p className="text-2xl font-bold">1,156</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pendentes</p>
              <p className="text-2xl font-bold">23</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Com Erro</p>
              <p className="text-2xl font-bold">8</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Estoque Baixo</p>
              <p className="text-2xl font-bold">45</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Bulk Actions */}
      {selectedItems.length > 0 && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {selectedItems.length} item(s) selecionado(s)
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleBulkSync}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Sincronizar
              </Button>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  placeholder="Quantidade"
                  value={bulkUpdateQuantity}
                  onChange={(e) => setBulkUpdateQuantity(e.target.value)}
                  className="w-24 h-8"
                />
                <Button variant="outline" size="sm" onClick={handleBulkUpdate}>
                  <Edit className="w-4 h-4 mr-2" />
                  Atualizar
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Data Table */}
      <Card className="p-6">
        <DataTable
          columns={columns}
          data={inventory}
          loading={isLoading}
          searchKey="title"
          searchPlaceholder="Buscar produtos..."
          pagination={paginationProps}
          filters={filters_component}
          onRefresh={refresh}
        />
      </Card>
    </div>
  )
}
