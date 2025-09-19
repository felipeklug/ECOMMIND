'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, TrendingUp, TrendingDown, Calendar, Download } from 'lucide-react'
import Link from 'next/link'

export default function CashFlowPage() {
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
          <h1 className="text-3xl font-bold text-gray-900">Fluxo de Caixa</h1>
          <p className="text-gray-600">Acompanhe entradas e saídas de dinheiro</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Calendar className="w-4 h-4 mr-2" />
            Período
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">R$ 156,890</p>
                <p className="text-sm text-gray-600">Entradas do Mês</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-red-600">R$ 67,420</p>
                <p className="text-sm text-gray-600">Saídas do Mês</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-600">R$ 89,470</p>
                <p className="text-sm text-gray-600">Saldo Líquido</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cash Flow Projection */}
      <Card>
        <CardHeader>
          <CardTitle>Projeção de Fluxo de Caixa</CardTitle>
          <CardDescription>Previsão de entradas e saídas para os próximos 30 dias</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              {
                date: 'Hoje',
                description: 'Liquidação Mercado Livre',
                type: 'entrada',
                amount: 18500,
                status: 'confirmado'
              },
              {
                date: 'Amanhã',
                description: 'Pagamento Fornecedor A',
                type: 'saida',
                amount: 25000,
                status: 'agendado'
              },
              {
                date: '18/01',
                description: 'Recebimento Shopee',
                type: 'entrada',
                amount: 8100,
                status: 'previsto'
              },
              {
                date: '20/01',
                description: 'Aluguel Escritório',
                type: 'saida',
                amount: 4500,
                status: 'agendado'
              },
              {
                date: '22/01',
                description: 'Vendas Site Próprio',
                type: 'entrada',
                amount: 5150,
                status: 'previsto'
              },
              {
                date: '25/01',
                description: 'Marketing Digital',
                type: 'saida',
                amount: 3800,
                status: 'agendado'
              }
            ].map((item, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${
                    item.type === 'entrada' ? 'bg-green-500' : 'bg-red-500'
                  }`}></div>
                  <div>
                    <p className="font-medium">{item.description}</p>
                    <p className="text-sm text-gray-600">{item.date}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className={`font-medium ${
                      item.type === 'entrada' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {item.type === 'entrada' ? '+' : '-'}R$ {item.amount.toLocaleString('pt-BR')}
                    </p>
                  </div>
                  
                  <Badge 
                    variant={
                      item.status === 'confirmado' ? 'default' :
                      item.status === 'agendado' ? 'secondary' :
                      'outline'
                    }
                  >
                    {item.status === 'confirmado' ? 'Confirmado' :
                     item.status === 'agendado' ? 'Agendado' :
                     'Previsto'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Monthly Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Entradas por Canal</CardTitle>
            <CardDescription>Receitas por fonte de vendas</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Mercado Livre</p>
                  <p className="text-sm text-gray-600">58% do total</p>
                </div>
                <span className="font-medium text-green-600">R$ 91,200</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Shopee</p>
                  <p className="text-sm text-gray-600">25% do total</p>
                </div>
                <span className="font-medium text-green-600">R$ 39,100</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Site Próprio</p>
                  <p className="text-sm text-gray-600">17% do total</p>
                </div>
                <span className="font-medium text-green-600">R$ 26,590</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Principais Despesas</CardTitle>
            <CardDescription>Maiores saídas do mês</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Fornecedores</p>
                  <p className="text-sm text-gray-600">45% do total</p>
                </div>
                <span className="font-medium text-red-600">R$ 30,340</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Marketing</p>
                  <p className="text-sm text-gray-600">22% do total</p>
                </div>
                <span className="font-medium text-red-600">R$ 14,830</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Operacional</p>
                  <p className="text-sm text-gray-600">33% do total</p>
                </div>
                <span className="font-medium text-red-600">R$ 22,250</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
