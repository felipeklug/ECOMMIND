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
  Edit, 
  Pause, 
  Play,
  Plus,
  Upload,
  Download,
  AlertTriangle,
  CheckCircle,
  Clock,
  Package
} from 'lucide-react'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'

interface MLProduct {
  id: string
  meli_id: string
  title: string
  sku: string
  category_name: string
  price: number
  available_quantity: number
  sold_quantity: number
  listing_type: string
  status: 'active' | 'paused' | 'closed' | 'under_review'
  health: number
  last_updated: string
  permalink: string
  thumbnail: string
  fees: {
    listing_fee: number
    sale_fee: number
    total_fee_percentage: number
  }
}

const statusConfig = {
  active: { label: 'Ativo', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  paused: { label: 'Pausado', color: 'bg-yellow-100 text-yellow-800', icon: Pause },
  closed: { label: 'Finalizado', color: 'bg-gray-100 text-gray-800', icon: Clock },
  under_review: { label: 'Em Análise', color: 'bg-orange-100 text-orange-800', icon: AlertTriangle },
}

const listingTypeConfig = {
  gold_special: { label: 'Clássico', color: 'bg-blue-100 text-blue-800' },
  gold_pro: { label: 'Premium', color: 'bg-purple-100 text-purple-800' },
  free: { label: 'Gratuito', color: 'bg-gray-100 text-gray-800' },
}

export default function MLProductsPage() {
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])

  const {
    data: products,
    isLoading,
    error,
    paginationProps,
    updateFilter,
    filters,
    refresh,
  } = usePaginatedData<MLProduct>('/api/meli/products', {
    initialPageSize: 20,
  })

  const columns: ColumnDef<MLProduct>[] = [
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
            <Badge 
              className={`text-xs ${listingTypeConfig[row.original.listing_type as keyof typeof listingTypeConfig]?.color || 'bg-gray-100 text-gray-800'}`}
            >
              {listingTypeConfig[row.original.listing_type as keyof typeof listingTypeConfig]?.label || row.original.listing_type}
            </Badge>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'category_name',
      header: 'Categoria',
      cell: ({ row }) => (
        <span className="text-sm text-gray-600">{row.original.category_name}</span>
      ),
    },
    {
      accessorKey: 'price',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 font-medium"
        >
          Preço
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="space-y-1">
          <p className="font-medium">{formatCurrency(row.original.price)}</p>
          <p className="text-xs text-gray-500">
            Taxa: {row.original.fees.total_fee_percentage.toFixed(1)}%
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'available_quantity',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 font-medium"
        >
          Estoque
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="space-y-1">
          <p className="font-medium">{row.original.available_quantity}</p>
          <p className="text-xs text-gray-500">
            Vendidos: {row.original.sold_quantity}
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
      accessorKey: 'health',
      header: 'Saúde',
      cell: ({ row }) => {
        const health = row.original.health
        const color = health >= 80 ? 'text-green-600' : health >= 60 ? 'text-yellow-600' : 'text-red-600'
        return (
          <div className={`font-medium ${color}`}>
            {health}%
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
            <Link href={`/app/mercado-livre/produtos/${row.original.id}`}>
              <Eye className="w-4 h-4" />
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link href={`/app/mercado-livre/produtos/${row.original.id}/edit`}>
              <Edit className="w-4 h-4" />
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
    console.log(`Bulk action: ${action} on products:`, selectedProducts)
  }

  const handleExport = () => {
    // TODO: Implement export functionality
    console.log('Exporting products...')
  }

  const filters_component = (
    <div className="flex items-center gap-2">
      <select
        value={filters.status || ''}
        onChange={(e) => updateFilter('status', e.target.value || undefined)}
        className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
      >
        <option value="">Todos os status</option>
        <option value="active">Ativo</option>
        <option value="paused">Pausado</option>
        <option value="closed">Finalizado</option>
        <option value="under_review">Em Análise</option>
      </select>
      
      <select
        value={filters.listing_type || ''}
        onChange={(e) => updateFilter('listing_type', e.target.value || undefined)}
        className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
      >
        <option value="">Todos os tipos</option>
        <option value="gold_special">Clássico</option>
        <option value="gold_pro">Premium</option>
        <option value="free">Gratuito</option>
      </select>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Produtos Mercado Livre</h1>
          <p className="text-muted-foreground">
            Gerencie seus anúncios e produtos no Mercado Livre
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Upload className="w-4 h-4 mr-2" />
            Importar
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Novo Anúncio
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
              <p className="text-sm text-muted-foreground">Ativos</p>
              <p className="text-2xl font-bold">1,234</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Pause className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pausados</p>
              <p className="text-2xl font-bold">56</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Problemas</p>
              <p className="text-2xl font-bold">12</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total</p>
              <p className="text-2xl font-bold">1,302</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Bulk Actions */}
      {selectedProducts.length > 0 && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {selectedProducts.length} produto(s) selecionado(s)
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => handleBulkAction('pause')}>
                <Pause className="w-4 h-4 mr-2" />
                Pausar
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleBulkAction('activate')}>
                <Play className="w-4 h-4 mr-2" />
                Ativar
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleBulkAction('update_stock')}>
                <Package className="w-4 h-4 mr-2" />
                Atualizar Estoque
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Data Table */}
      <Card className="p-6">
        <DataTable
          columns={columns}
          data={products}
          loading={isLoading}
          searchKey="title"
          searchPlaceholder="Buscar produtos..."
          pagination={paginationProps}
          filters={filters_component}
          onRefresh={refresh}
          onExport={handleExport}
        />
      </Card>
    </div>
  )
}
