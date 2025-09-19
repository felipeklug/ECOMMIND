'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Package, Truck, AlertTriangle, CheckCircle, Clock, Plus } from 'lucide-react'

export default function OperationsPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Operações</h1>
          <p className="text-gray-600">Gestão de estoque, fornecedores e logística</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Nova Entrada
          </Button>
          <Button size="sm">
            <Package className="w-4 h-4 mr-2" />
            Reposição
          </Button>
        </div>
      </div>

      {/* Operations KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Produtos em Estoque</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,247</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+5%</span> vs semana anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estoque Baixo</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">23</div>
            <p className="text-xs text-muted-foreground">
              Produtos precisam reposição
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pedidos Pendentes</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">156</div>
            <p className="text-xs text-muted-foreground">
              Aguardando processamento
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Entrega</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">98.5%</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+0.3%</span> vs mês anterior
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Inventory Alerts */}
      <Card>
        <CardHeader>
          <CardTitle>Alertas de Estoque</CardTitle>
          <CardDescription>Produtos que precisam de atenção imediata</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg bg-red-50">
              <div className="flex items-center gap-4">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <div>
                  <p className="font-medium">Smartphone XYZ Pro</p>
                  <p className="text-sm text-gray-600">Estoque: 3 unidades (Crítico)</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant="destructive">Crítico</Badge>
                <Button size="sm" variant="outline">Repor</Button>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg bg-orange-50">
              <div className="flex items-center gap-4">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                <div>
                  <p className="font-medium">Fone Bluetooth Premium</p>
                  <p className="text-sm text-gray-600">Estoque: 8 unidades (Baixo)</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant="secondary">Baixo</Badge>
                <Button size="sm" variant="outline">Repor</Button>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg bg-yellow-50">
              <div className="flex items-center gap-4">
                <Clock className="w-5 h-5 text-yellow-600" />
                <div>
                  <p className="font-medium">Notebook Gamer ABC</p>
                  <p className="text-sm text-gray-600">Estoque: 15 unidades (Atenção)</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant="outline">Atenção</Badge>
                <Button size="sm" variant="outline">Monitorar</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Inventory by Channel */}
      <Card>
        <CardHeader>
          <CardTitle>Distribuição de Estoque</CardTitle>
          <CardDescription>Estoque alocado por canal de venda</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Mercado Livre</p>
                  <p className="text-sm text-gray-600">45% do estoque total</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">561 produtos</p>
                <Badge variant="default">Ativo</Badge>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Shopee</p>
                  <p className="text-sm text-gray-600">30% do estoque total</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">374 produtos</p>
                <Badge variant="secondary">Ativo</Badge>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Site Próprio</p>
                  <p className="text-sm text-gray-600">25% do estoque total</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">312 produtos</p>
                <Badge variant="outline">Ativo</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Últimas Movimentações</CardTitle>
            <CardDescription>Entradas e saídas recentes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <div>
                    <p className="font-medium">Entrada - Fornecedor A</p>
                    <p className="text-sm text-gray-600">50 unidades</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500">2h atrás</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  <div>
                    <p className="font-medium">Saída - Mercado Livre</p>
                    <p className="text-sm text-gray-600">12 unidades</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500">4h atrás</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div>
                    <p className="font-medium">Transferência - Shopee</p>
                    <p className="text-sm text-gray-600">25 unidades</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500">6h atrás</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fornecedores Ativos</CardTitle>
            <CardDescription>Status dos principais fornecedores</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">TechDistrib Ltda</p>
                  <p className="text-sm text-gray-600">Eletrônicos</p>
                </div>
                <Badge variant="default">Ativo</Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">MegaSupply Corp</p>
                  <p className="text-sm text-gray-600">Acessórios</p>
                </div>
                <Badge variant="secondary">Ativo</Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">FastLogistics</p>
                  <p className="text-sm text-gray-600">Logística</p>
                </div>
                <Badge variant="outline">Pendente</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
