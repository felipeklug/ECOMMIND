'use client'

import { useState } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DataTable } from '@/components/ui/data-table'
import { usePaginatedData } from '@/hooks/usePaginatedData'
import { 
  ArrowUpDown, 
  ExternalLink, 
  Eye, 
  Package,
  Truck,
  CheckCircle,
  Clock,
  AlertTriangle,
  DollarSign,
  User,
  Calendar,
  Download
} from 'lucide-react'
import Link from 'next/link'
import { formatCurrency, formatDate } from '@/lib/utils'

interface MLOrder {
  id: string
  meli_order_id: string
  status: 'pending' | 'confirmed' | 'payment_required' | 'payment_in_process' | 'paid' | 'shipped' | 'delivered' | 'cancelled'
  date_created: string
  date_closed?: string
  buyer: {
    id: number
    nickname: string
    email?: string
  }
  items: Array<{
    id: string
    title: string
    quantity: number
    unit_price: number
    sku?: string
  }>
  payments: Array<{
    id: string
    status: string
    payment_method_id: string
    payment_type_id: string
    total_paid_amount: number
  }>
  shipping: {
    id: string
    status: string
    tracking_number?: string
    tracking_method?: string
    estimated_delivery_time?: string
  }
  total_amount: number
  fees: {
    ml_fee: number
    payment_fee: number
    shipping_fee: number
    total_fees: number
  }
  permalink: string
}

const statusConfig = {
  pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  confirmed: { label: 'Confirmado', color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
  payment_required: { label: 'Aguardando Pagamento', color: 'bg-orange-100 text-orange-800', icon: DollarSign },
  payment_in_process: { label: 'Processando Pagamento', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  paid: { label: 'Pago', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  shipped: { label: 'Enviado', color: 'bg-blue-100 text-blue-800', icon: Truck },
  delivered: { label: 'Entregue', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  cancelled: { label: 'Cancelado', color: 'bg-red-100 text-red-800', icon: AlertTriangle },
}

const shippingStatusConfig = {
  pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800' },
  handling: { label: 'Preparando', color: 'bg-blue-100 text-blue-800' },
  ready_to_ship: { label: 'Pronto para Envio', color: 'bg-purple-100 text-purple-800' },
  shipped: { label: 'Enviado', color: 'bg-blue-100 text-blue-800' },
  delivered: { label: 'Entregue', color: 'bg-green-100 text-green-800' },
  not_delivered: { label: 'Não Entregue', color: 'bg-red-100 text-red-800' },
}

export default function MLOrdersPage() {
  const [selectedOrders, setSelectedOrders] = useState<string[]>([])

  const {
    data: orders,
    isLoading,
    error,
    paginationProps,
    updateFilter,
    filters,
    refresh,
  } = usePaginatedData<MLOrder>('/api/meli/orders', {
    initialPageSize: 20,
  })

  const columns: ColumnDef<MLOrder>[] = [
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
      accessorKey: 'meli_order_id',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 font-medium"
        >
          Pedido
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="space-y-1">
          <p className="font-mono text-sm font-medium">#{row.original.meli_order_id}</p>
          <p className="text-xs text-gray-500">
            {formatDate(row.original.date_created)}
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'buyer',
      header: 'Comprador',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-gray-500" />
          </div>
          <div>
            <p className="font-medium text-sm">{row.original.buyer.nickname}</p>
            <p className="text-xs text-gray-500">ID: {row.original.buyer.id}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'items',
      header: 'Produtos',
      cell: ({ row }) => (
        <div className="space-y-1">
          {row.original.items.slice(0, 2).map((item, index) => (
            <div key={index} className="text-sm">
              <p className="font-medium truncate max-w-[200px]">{item.title}</p>
              <p className="text-xs text-gray-500">
                {item.quantity}x {formatCurrency(item.unit_price)}
                {item.sku && ` • SKU: ${item.sku}`}
              </p>
            </div>
          ))}
          {row.original.items.length > 2 && (
            <p className="text-xs text-gray-500">
              +{row.original.items.length - 2} item(s)
            </p>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'total_amount',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 font-medium"
        >
          Valor
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="space-y-1">
          <p className="font-medium">{formatCurrency(row.original.total_amount)}</p>
          <p className="text-xs text-gray-500">
            Taxas: {formatCurrency(row.original.fees.total_fees)}
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = statusConfig[row.original.status]
        const Icon = status.icon
        return (
          <Badge className={status.color}>
            <Icon className="w-3 h-3 mr-1" />
            {status.label}
          </Badge>
        )
      },
    },
    {
      accessorKey: 'shipping',
      header: 'Envio',
      cell: ({ row }) => {
        const shipping = row.original.shipping
        const shippingStatus = shippingStatusConfig[shipping.status as keyof typeof shippingStatusConfig]
        
        return (
          <div className="space-y-1">
            <Badge className={shippingStatus?.color || 'bg-gray-100 text-gray-800'}>
              {shippingStatus?.label || shipping.status}
            </Badge>
            {shipping.tracking_number && (
              <p className="text-xs text-gray-500 font-mono">
                {shipping.tracking_number}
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
          <Button variant="ghost" size="sm" asChild>
            <Link href={`/app/mercado-livre/pedidos/${row.original.id}`}>
              <Eye className="w-4 h-4" />
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <a href={row.original.permalink} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="w-4 h-4" />
            </a>
          </Button>
        </div>
      ),
      enableSorting: false,
    },
  ]

  const handleBulkAction = async (action: string) => {
    // TODO: Implement bulk actions
    console.log(`Bulk action: ${action} on orders:`, selectedOrders)
  }

  const handleExport = () => {
    // TODO: Implement export functionality
    console.log('Exporting orders...')
  }

  const filters_component = (
    <div className="flex items-center gap-2">
      <select
        value={filters.status || ''}
        onChange={(e) => updateFilter('status', e.target.value || undefined)}
        className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
      >
        <option value="">Todos os status</option>
        <option value="pending">Pendente</option>
        <option value="confirmed">Confirmado</option>
        <option value="paid">Pago</option>
        <option value="shipped">Enviado</option>
        <option value="delivered">Entregue</option>
        <option value="cancelled">Cancelado</option>
      </select>
      
      <select
        value={filters.date_range || ''}
        onChange={(e) => updateFilter('date_range', e.target.value || undefined)}
        className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
      >
        <option value="">Todos os períodos</option>
        <option value="today">Hoje</option>
        <option value="yesterday">Ontem</option>
        <option value="last_7_days">Últimos 7 dias</option>
        <option value="last_30_days">Últimos 30 dias</option>
        <option value="this_month">Este mês</option>
        <option value="last_month">Mês passado</option>
      </select>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pedidos Mercado Livre</h1>
          <p className="text-muted-foreground">
            Gerencie todos os pedidos recebidos no Mercado Livre
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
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
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pagos</p>
              <p className="text-2xl font-bold">156</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Truck className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Enviados</p>
              <p className="text-2xl font-bold">89</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Entregues</p>
              <p className="text-2xl font-bold">1,234</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Faturamento</p>
              <p className="text-2xl font-bold">R$ 45,6K</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Bulk Actions */}
      {selectedOrders.length > 0 && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {selectedOrders.length} pedido(s) selecionado(s)
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => handleBulkAction('mark_shipped')}>
                <Truck className="w-4 h-4 mr-2" />
                Marcar como Enviado
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleBulkAction('print_labels')}>
                <Package className="w-4 h-4 mr-2" />
                Imprimir Etiquetas
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Data Table */}
      <Card className="p-6">
        <DataTable
          columns={columns}
          data={orders}
          loading={isLoading}
          searchKey="meli_order_id"
          searchPlaceholder="Buscar por número do pedido..."
          pagination={paginationProps}
          filters={filters_component}
          onRefresh={refresh}
          onExport={handleExport}
        />
      </Card>
    </div>
  )
}
