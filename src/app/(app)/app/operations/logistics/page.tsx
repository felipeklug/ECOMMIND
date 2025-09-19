'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, MapPin, Truck, Package, Clock, Plus } from 'lucide-react'
import Link from 'next/link'

export default function LogisticsPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/app/operations">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">Logística</h1>
          <p className="text-gray-600">Gerencie entregas e transportadoras</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Nova Transportadora
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Package className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">156</p>
                <p className="text-sm text-gray-600">Entregas Hoje</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Truck className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">89</p>
                <p className="text-sm text-gray-600">Em Trânsito</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Clock className="w-8 h-8 text-orange-600" />
              <div>
                <p className="text-2xl font-bold">23</p>
                <p className="text-sm text-gray-600">Atrasadas</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <MapPin className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">12</p>
                <p className="text-sm text-gray-600">Transportadoras</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Shipping Companies */}
      <Card>
        <CardHeader>
          <CardTitle>Transportadoras</CardTitle>
          <CardDescription>Empresas de entrega cadastradas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              {
                name: 'Correios',
                type: 'PAC/SEDEX',
                deliveries: 45,
                avgTime: '3-5 dias',
                cost: 'R$ 12,50',
                status: 'active'
              },
              {
                name: 'Jadlog',
                type: 'Expressa',
                deliveries: 32,
                avgTime: '2-4 dias',
                cost: 'R$ 15,80',
                status: 'active'
              },
              {
                name: 'Total Express',
                type: 'Econômica',
                deliveries: 28,
                avgTime: '4-6 dias',
                cost: 'R$ 9,90',
                status: 'active'
              },
              {
                name: 'Mercado Envios',
                type: 'Full',
                deliveries: 51,
                avgTime: '1-2 dias',
                cost: 'R$ 18,00',
                status: 'active'
              }
            ].map((carrier, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Truck className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">{carrier.name}</p>
                    <p className="text-sm text-gray-600">{carrier.type}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <p className="font-medium">{carrier.deliveries}</p>
                    <p className="text-xs text-gray-600">Entregas</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="font-medium">{carrier.avgTime}</p>
                    <p className="text-xs text-gray-600">Prazo Médio</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="font-medium">{carrier.cost}</p>
                    <p className="text-xs text-gray-600">Custo Médio</p>
                  </div>
                  
                  <Badge variant="default">
                    Ativo
                  </Badge>
                  
                  <Button size="sm" variant="outline">
                    Configurar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Shipments */}
      <Card>
        <CardHeader>
          <CardTitle>Entregas Recentes</CardTitle>
          <CardDescription>Últimas movimentações de entrega</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              {
                tracking: 'BR123456789',
                customer: 'João Silva',
                destination: 'São Paulo - SP',
                carrier: 'Correios',
                status: 'delivered',
                date: 'Hoje, 14:30'
              },
              {
                tracking: 'JD987654321',
                customer: 'Maria Santos',
                destination: 'Rio de Janeiro - RJ',
                carrier: 'Jadlog',
                status: 'in_transit',
                date: 'Ontem, 16:45'
              },
              {
                tracking: 'TE456789123',
                customer: 'Carlos Oliveira',
                destination: 'Belo Horizonte - MG',
                carrier: 'Total Express',
                status: 'delayed',
                date: '2 dias atrás'
              }
            ].map((shipment, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                    <Package className="w-5 h-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="font-medium">{shipment.tracking}</p>
                    <p className="text-sm text-gray-600">{shipment.customer} • {shipment.destination}</p>
                    <p className="text-xs text-gray-500">{shipment.carrier} • {shipment.date}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <Badge variant={
                    shipment.status === 'delivered' ? 'default' :
                    shipment.status === 'in_transit' ? 'secondary' :
                    'destructive'
                  }>
                    {shipment.status === 'delivered' ? 'Entregue' :
                     shipment.status === 'in_transit' ? 'Em Trânsito' :
                     'Atrasado'}
                  </Badge>
                  
                  <Button size="sm" variant="outline">
                    Rastrear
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
