'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, CreditCard, Calendar, Download } from 'lucide-react'
import Link from 'next/link'

export default function ReceivablesPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/app/financial">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">Recebíveis</h1>
          <p className="text-gray-600">Acompanhe valores a receber</p>
        </div>
        <Button variant="outline" size="sm">
          <Download className="w-4 h-4 mr-2" />
          Exportar
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <CreditCard className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">R$ 43,280</p>
                <p className="text-sm text-gray-600">Total a Receber</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Calendar className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">R$ 18,500</p>
                <p className="text-sm text-gray-600">Próximos 7 dias</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Calendar className="w-8 h-8 text-orange-600" />
              <div>
                <p className="text-2xl font-bold">R$ 24,780</p>
                <p className="text-sm text-gray-600">Próximos 30 dias</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Receivables List */}
      <Card>
        <CardHeader>
          <CardTitle>Valores a Receber</CardTitle>
          <CardDescription>Lista de recebimentos programados</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              {
                source: 'Mercado Livre',
                amount: 18500,
                date: 'Hoje',
                status: 'confirmed'
              },
              {
                source: 'Shopee',
                amount: 8100,
                date: '18/01/2024',
                status: 'scheduled'
              },
              {
                source: 'Site Próprio',
                amount: 5150,
                date: '22/01/2024',
                status: 'pending'
              },
              {
                source: 'Amazon',
                amount: 11530,
                date: '25/01/2024',
                status: 'pending'
              }
            ].map((item, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">{item.source}</p>
                  <p className="text-sm text-gray-600">{item.date}</p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="font-medium text-green-600">
                    R$ {item.amount.toLocaleString('pt-BR')}
                  </p>
                  <Badge variant={
                    item.status === 'confirmed' ? 'default' :
                    item.status === 'scheduled' ? 'secondary' :
                    'outline'
                  }>
                    {item.status === 'confirmed' ? 'Confirmado' :
                     item.status === 'scheduled' ? 'Agendado' :
                     'Pendente'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
