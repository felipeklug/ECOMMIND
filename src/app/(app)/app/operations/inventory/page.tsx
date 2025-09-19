'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Package, AlertTriangle, TrendingDown, Plus } from 'lucide-react'
import Link from 'next/link'

export default function InventoryPage() {
  return (
    <div className="max-w-7xl mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/app/operations">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Estoque</h1>
          <p className="text-gray-600">Gerencie seu inventário</p>
        </div>
        <Button size="sm">
          <Plus className="w-4 h-4 mr-2" />
          Nova Entrada
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Package className="w-8 h-8 text-blue-600" />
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
              <AlertTriangle className="w-8 h-8 text-orange-600" />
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
              <TrendingDown className="w-8 h-8 text-red-600" />
              <div>
                <p className="text-2xl font-bold">8</p>
                <p className="text-sm text-gray-600">Sem Estoque</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Package className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">R$ 287k</p>
                <p className="text-sm text-gray-600">Valor Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Inventory Alerts */}
      <Card>
        <CardHeader>
          <CardTitle>Alertas de Estoque</CardTitle>
          <CardDescription>Produtos que precisam de atenção</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              {
                name: 'Smartphone XYZ Pro',
                sku: 'SPH-XYZ-PRO',
                current: 3,
                minimum: 10,
                status: 'critical'
              },
              {
                name: 'Fone Bluetooth Premium',
                sku: 'FON-BT-PREM',
                current: 8,
                minimum: 15,
                status: 'low'
              },
              {
                name: 'Mouse Wireless',
                sku: 'MOU-WL-001',
                current: 0,
                minimum: 5,
                status: 'out'
              }
            ].map((item, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-gray-600">SKU: {item.sku}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="font-medium">{item.current}</p>
                    <p className="text-xs text-gray-600">Atual</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium">{item.minimum}</p>
                    <p className="text-xs text-gray-600">Mínimo</p>
                  </div>
                  <Badge variant={
                    item.status === 'critical' ? 'destructive' :
                    item.status === 'low' ? 'secondary' :
                    'outline'
                  }>
                    {item.status === 'critical' ? 'Crítico' :
                     item.status === 'low' ? 'Baixo' :
                     'Sem Estoque'}
                  </Badge>
                  <Button size="sm" variant="outline">
                    Repor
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
