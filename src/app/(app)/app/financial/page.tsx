'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DollarSign, TrendingUp, CreditCard, Receipt, Calendar, Download } from 'lucide-react'

export default function FinancialPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Financeiro</h1>
          <p className="text-gray-600">Gestão financeira e análise de fluxo de caixa</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Calendar className="w-4 h-4 mr-2" />
            Período
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Relatório
          </Button>
        </div>
      </div>

      {/* Financial KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo Atual</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">R$ 87,430</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+15.2%</span> vs mês anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Receita Mensal</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 156,890</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+22%</span> vs mês anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">A Receber</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 43,280</div>
            <p className="text-xs text-muted-foreground">
              Próximos 7 dias: R$ 18,500
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Despesas Mensais</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">R$ 67,420</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-red-600">+8%</span> vs mês anterior
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Cash Flow Projection */}
      <Card>
        <CardHeader>
          <CardTitle>Projeção de Fluxo de Caixa</CardTitle>
          <CardDescription>Previsão financeira para os próximos 30 dias</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg bg-green-50">
              <div>
                <p className="font-medium">Hoje</p>
                <p className="text-sm text-gray-600">Entrada confirmada</p>
              </div>
              <div className="text-right">
                <p className="font-medium text-green-600">+R$ 18,500</p>
                <Badge variant="default">Confirmado</Badge>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Próximos 7 dias</p>
                <p className="text-sm text-gray-600">Saldo projetado</p>
              </div>
              <div className="text-right">
                <p className="font-medium text-green-600">+R$ 95,200</p>
                <Badge variant="secondary">Projetado</Badge>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Próximos 30 dias</p>
                <p className="text-sm text-gray-600">Saldo estimado</p>
              </div>
              <div className="text-right">
                <p className="font-medium text-green-600">+R$ 287,800</p>
                <Badge variant="outline">Estimado</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Revenue by Channel */}
      <Card>
        <CardHeader>
          <CardTitle>Receita por Canal</CardTitle>
          <CardDescription>Distribuição de receitas por marketplace</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Mercado Livre</p>
                  <p className="text-sm text-gray-600">58% do total</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">R$ 91,200</p>
                <p className="text-sm text-green-600">+18%</p>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Shopee</p>
                  <p className="text-sm text-gray-600">25% do total</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">R$ 39,100</p>
                <p className="text-sm text-green-600">+12%</p>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Site Próprio</p>
                  <p className="text-sm text-gray-600">17% do total</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">R$ 26,590</p>
                <p className="text-sm text-green-600">+8%</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Últimas Entradas</CardTitle>
            <CardDescription>Recebimentos recentes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Mercado Livre</p>
                  <p className="text-sm text-gray-600">Liquidação semanal</p>
                </div>
                <span className="font-medium text-green-600">+R$ 18,200</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Shopee</p>
                  <p className="text-sm text-gray-600">Pagamento quinzenal</p>
                </div>
                <span className="font-medium text-green-600">+R$ 8,100</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Site Próprio</p>
                  <p className="text-sm text-gray-600">Vendas diretas</p>
                </div>
                <span className="font-medium text-green-600">+R$ 5,150</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Próximas Despesas</CardTitle>
            <CardDescription>Contas a pagar esta semana</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Fornecedor Principal</p>
                  <p className="text-sm text-gray-600">Vence em 2 dias</p>
                </div>
                <span className="font-medium text-red-600">-R$ 25,000</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Aluguel Escritório</p>
                  <p className="text-sm text-gray-600">Vence em 5 dias</p>
                </div>
                <span className="font-medium text-red-600">-R$ 4,500</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Marketing Digital</p>
                  <p className="text-sm text-gray-600">Vence em 7 dias</p>
                </div>
                <span className="font-medium text-red-600">-R$ 3,800</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
