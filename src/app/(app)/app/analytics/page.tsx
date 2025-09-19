'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { BarChart3, TrendingUp, TrendingDown, Eye, Download, Filter } from 'lucide-react'

export default function AnalyticsPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics & Insights</h1>
          <p className="text-gray-600">Análise avançada de dados e insights de negócio</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filtros
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversão Geral</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3.2%</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+0.4%</span> vs mês anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ticket Médio</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 264</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+12%</span> vs mês anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">CAC Médio</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 45</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-red-600">+8%</span> vs mês anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">LTV/CAC</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5.8x</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+0.3x</span> vs mês anterior
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Channel Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Performance por Canal</CardTitle>
          <CardDescription>Análise comparativa de vendas e conversão</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Mercado Livre</p>
                  <p className="text-sm text-gray-600">Conversão: 4.2%</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">R$ 45,200</p>
                <Badge variant="default">+18%</Badge>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Shopee</p>
                  <p className="text-sm text-gray-600">Conversão: 2.8%</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">R$ 23,100</p>
                <Badge variant="secondary">+12%</Badge>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Site Próprio</p>
                  <p className="text-sm text-gray-600">Conversão: 1.9%</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">R$ 18,750</p>
                <Badge variant="outline">+8%</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Product Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Top Produtos por Margem</CardTitle>
            <CardDescription>Produtos mais rentáveis</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Smartphone XYZ Pro</p>
                  <p className="text-sm text-gray-600">Margem: 28%</p>
                </div>
                <span className="font-medium text-green-600">R$ 250</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Fone Bluetooth Premium</p>
                  <p className="text-sm text-gray-600">Margem: 35%</p>
                </div>
                <span className="font-medium text-green-600">R$ 56</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Notebook Gamer ABC</p>
                  <p className="text-sm text-gray-600">Margem: 22%</p>
                </div>
                <span className="font-medium text-green-600">R$ 550</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Análise de Sazonalidade</CardTitle>
            <CardDescription>Padrões de vendas por período</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Black Friday</p>
                  <p className="text-sm text-gray-600">Nov 24-26</p>
                </div>
                <Badge variant="default">+340%</Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Natal</p>
                  <p className="text-sm text-gray-600">Dez 15-25</p>
                </div>
                <Badge variant="secondary">+180%</Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Dia das Mães</p>
                  <p className="text-sm text-gray-600">Mai 8-12</p>
                </div>
                <Badge variant="outline">+95%</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
