'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Search, Filter, Download, Package, TrendingUp, AlertTriangle, Plus } from 'lucide-react'
import Link from 'next/link'

export default function ProductsPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/app/sales">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">Produtos</h1>
          <p className="text-gray-600">Gerencie seu catálogo de produtos</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Novo Produto
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Buscar produtos..."
            className="pl-10"
          />
        </div>
        <Button variant="outline" size="sm">
          <Filter className="w-4 h-4 mr-2" />
          Filtros
        </Button>
        <Button variant="outline" size="sm">
          <Download className="w-4 h-4 mr-2" />
          Exportar
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">1,247</p>
                <p className="text-sm text-gray-600">Total Produtos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">892</p>
                <p className="text-sm text-gray-600">Ativos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">23</p>
                <p className="text-sm text-gray-600">Estoque Baixo</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                <Package className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">332</p>
                <p className="text-sm text-gray-600">Inativos</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Products List */}
      <Card>
        <CardHeader>
          <CardTitle>Catálogo de Produtos</CardTitle>
          <CardDescription>Lista de todos os produtos com informações de estoque e vendas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              {
                id: 'PROD-001',
                name: 'Smartphone XYZ Pro 128GB',
                sku: 'SPH-XYZ-128',
                category: 'Eletrônicos',
                price: 'R$ 899,90',
                stock: 45,
                status: 'active',
                sales: 156
              },
              {
                id: 'PROD-002',
                name: 'Fone Bluetooth Premium',
                sku: 'FON-BT-PREM',
                category: 'Acessórios',
                price: 'R$ 159,90',
                stock: 8,
                status: 'low_stock',
                sales: 89
              },
              {
                id: 'PROD-003',
                name: 'Notebook Gamer ABC 16GB',
                sku: 'NTB-ABC-16',
                category: 'Informática',
                price: 'R$ 2.499,90',
                stock: 12,
                status: 'active',
                sales: 34
              },
              {
                id: 'PROD-004',
                name: 'Mouse Wireless Ergonômico',
                sku: 'MOU-WL-ERG',
                category: 'Acessórios',
                price: 'R$ 79,90',
                stock: 0,
                status: 'out_of_stock',
                sales: 267
              }
            ].map((product) => (
              <div key={product.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                    <Package className="w-6 h-6 text-gray-500" />
                  </div>
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-gray-600">SKU: {product.sku}</p>
                    <p className="text-sm text-gray-600">{product.category}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <p className="font-medium">{product.price}</p>
                    <p className="text-sm text-gray-600">Preço</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="font-medium">{product.stock}</p>
                    <p className="text-sm text-gray-600">Estoque</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="font-medium">{product.sales}</p>
                    <p className="text-sm text-gray-600">Vendas</p>
                  </div>
                  
                  <Badge 
                    variant={
                      product.status === 'active' ? 'default' :
                      product.status === 'low_stock' ? 'secondary' :
                      'destructive'
                    }
                  >
                    {product.status === 'active' ? 'Ativo' :
                     product.status === 'low_stock' ? 'Estoque Baixo' :
                     'Sem Estoque'}
                  </Badge>
                  
                  <Button size="sm" variant="outline">
                    Editar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
