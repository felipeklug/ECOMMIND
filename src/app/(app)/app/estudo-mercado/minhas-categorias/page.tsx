/**
 * Minhas Categorias - Detecção automática de categorias principais
 * Descobre onde o seller realmente atua baseado em estoque e vendas
 */

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { 
  TrendingUp, 
  TrendingDown, 
  Package, 
  DollarSign,
  ShoppingCart,
  BarChart3,
  RefreshCw,
  Eye
} from 'lucide-react'

interface CategoryData {
  categoryId: string
  name: string
  activeItems: number
  totalStock: number
  averagePrice: number
  totalValue: number
  orders30d: number
  orders60d: number
  gmv30d: number
  gmv60d: number
  growth: number
  score: number
}

interface CategorySummary {
  totalActiveItems: number
  totalOrders: number
  period: number
  metric: string
}

export default function MinhasCategorias() {
  const [categories, setCategories] = useState<CategoryData[]>([])
  const [summary, setSummary] = useState<CategorySummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('60')
  const [metric, setMetric] = useState('gmv')

  useEffect(() => {
    fetchCategories()
  }, [period, metric])

  const fetchCategories = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/market-research/my-categories?period=${period}&metric=${metric}`)
      
      if (response.ok) {
        const data = await response.json()
        setCategories(data.categories)
        setSummary(data.summary)
      } else {
        console.error('Erro ao carregar categorias')
      }
    } catch (error) {
      console.error('Erro ao carregar categorias:', error)
    } finally {
      setLoading(false)
    }
  }

  const getMetricValue = (category: CategoryData) => {
    switch (metric) {
      case 'gmv':
        return period === '30' ? category.gmv30d : category.gmv60d
      case 'orders':
        return period === '30' ? category.orders30d : category.orders60d
      case 'stock':
        return category.totalValue
      case 'growth':
        return category.growth
      default:
        return category.gmv60d
    }
  }

  const getMetricLabel = () => {
    switch (metric) {
      case 'gmv':
        return `GMV ${period}d`
      case 'orders':
        return `Pedidos ${period}d`
      case 'stock':
        return 'Valor Estoque'
      case 'growth':
        return 'Crescimento'
      default:
        return 'GMV'
    }
  }

  const formatValue = (value: number) => {
    if (metric === 'growth') {
      return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`
    }
    if (metric === 'orders') {
      return value.toString()
    }
    return `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Minhas Categorias</h1>
            <p className="text-gray-600 mt-2">Carregando análise de categorias...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-64 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Minhas Categorias</h1>
          <p className="text-gray-600 mt-2">
            Descoberta automática das suas categorias principais baseada em estoque e vendas
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={fetchCategories} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium">Período:</label>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="30">30d</SelectItem>
              <SelectItem value="60">60d</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium">Métrica:</label>
          <Select value={metric} onValueChange={setMetric}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gmv">GMV (Faturamento)</SelectItem>
              <SelectItem value="orders">Pedidos</SelectItem>
              <SelectItem value="stock">Valor Estoque</SelectItem>
              <SelectItem value="growth">Crescimento</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Itens Ativos</p>
                  <p className="text-2xl font-bold">{summary.totalActiveItems}</p>
                </div>
                <Package className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Pedidos {period}d</p>
                  <p className="text-2xl font-bold">{summary.totalOrders}</p>
                </div>
                <ShoppingCart className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Categorias</p>
                  <p className="text-2xl font-bold">{categories.length}</p>
                </div>
                <BarChart3 className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Métrica</p>
                  <p className="text-lg font-bold">{getMetricLabel()}</p>
                </div>
                <DollarSign className="w-8 h-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Categories List */}
      <div className="space-y-4">
        {categories.map((category, index) => {
          const metricValue = getMetricValue(category)
          const maxValue = Math.max(...categories.map(c => getMetricValue(c)))
          const percentage = maxValue > 0 ? (metricValue / maxValue) * 100 : 0

          return (
            <Card key={category.categoryId} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-full font-bold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{category.name}</h3>
                      <p className="text-sm text-gray-600">ID: {category.categoryId}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {category.growth !== 0 && (
                      <div className="flex items-center gap-1">
                        {category.growth > 0 ? (
                          <TrendingUp className="w-4 h-4 text-green-500" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-red-500" />
                        )}
                        <span className={`text-sm font-medium ${
                          category.growth > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {category.growth > 0 ? '+' : ''}{category.growth.toFixed(1)}%
                        </span>
                      </div>
                    )}
                    
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      Analisar
                    </Button>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">{getMetricLabel()}</span>
                    <span className="text-lg font-bold text-blue-600">
                      {formatValue(metricValue)}
                    </span>
                  </div>
                  <Progress value={percentage} className="h-2" />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Itens Ativos</p>
                    <p className="font-semibold">{category.activeItems}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Estoque Total</p>
                    <p className="font-semibold">{category.totalStock.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Preço Médio</p>
                    <p className="font-semibold">R$ {category.averagePrice.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Valor Estoque</p>
                    <p className="font-semibold">R$ {category.totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                  </div>
                </div>

                {(category.orders30d > 0 || category.orders60d > 0) && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Pedidos 30d</p>
                        <p className="font-semibold">{category.orders30d}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">GMV 30d</p>
                        <p className="font-semibold">R$ {category.gmv30d.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Pedidos 60d</p>
                        <p className="font-semibold">{category.orders60d}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">GMV 60d</p>
                        <p className="font-semibold">R$ {category.gmv60d.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {categories.length === 0 && !loading && (
        <Card>
          <CardContent className="p-8 text-center">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhuma categoria encontrada</h3>
            <p className="text-gray-600 mb-4">
              Não foram encontradas categorias com atividade no período selecionado.
            </p>
            <p className="text-sm text-gray-500">
              Verifique se sua integração com o Mercado Livre está ativa e se você possui itens ou pedidos no período.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
