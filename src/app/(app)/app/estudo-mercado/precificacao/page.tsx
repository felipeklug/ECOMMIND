/**
 * Precificação & Posicionamento - Estudo de Mercado
 * Análise de distribuição de preços e gaps de mercado
 */

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { 
  DollarSign, 
  TrendingUp, 
  BarChart3, 
  Target, 
  Package,
  Search,
  Filter,
  Download,
  AlertCircle,
  Truck
} from 'lucide-react'

interface PriceAnalysis {
  category: string
  priceRanges: Array<{
    range: string
    min: number
    max: number
    count: number
    percentage: number
    averagePrice: number
  }>
  gaps: Array<{
    range: string
    min: number
    max: number
    opportunity: 'high' | 'medium' | 'low'
    reason: string
  }>
  freeShippingImpact: {
    withFreeShipping: number
    withoutFreeShipping: number
    priceIncrease: number
  }
}

export default function PrecificacaoPage() {
  const [analysis, setAnalysis] = useState<PriceAnalysis | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('electronics')

  useEffect(() => {
    fetchPriceAnalysis()
  }, [selectedCategory])

  const fetchPriceAnalysis = async () => {
    try {
      const response = await fetch(`/api/market-research/pricing?category=${selectedCategory}`)
      if (response.ok) {
        const data = await response.json()
        setAnalysis(data)
      }
    } catch (error) {
      console.error('Erro ao carregar análise de preços:', error)
    } finally {
      setLoading(false)
    }
  }

  const getOpportunityColor = (level: string) => {
    switch (level) {
      case 'high': return 'bg-green-100 text-green-800 border-green-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Precificação & Posicionamento</h1>
            <p className="text-gray-600 mt-2">Carregando análise de preços...</p>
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
          <h1 className="text-3xl font-bold text-gray-900">Precificação & Posicionamento</h1>
          <p className="text-gray-600 mt-2">
            Análise de distribuição de preços e gaps de mercado
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filtros
          </Button>
        </div>
      </div>

      {/* Category Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium">Categoria:</label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Selecionar categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="electronics">Eletrônicos</SelectItem>
                <SelectItem value="fashion">Moda</SelectItem>
                <SelectItem value="home">Casa e Jardim</SelectItem>
                <SelectItem value="sports">Esportes</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {analysis && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Price Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Distribuição de Preços
              </CardTitle>
              <CardDescription>
                Análise por faixas de preço na categoria {analysis.category}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis.priceRanges.map((range, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">{range.range}</span>
                      <div className="text-right">
                        <div className="text-sm font-medium">{range.percentage}%</div>
                        <div className="text-xs text-gray-600">{range.count.toLocaleString()} produtos</div>
                      </div>
                    </div>
                    <Progress value={range.percentage} className="h-2" />
                    <div className="text-xs text-gray-600">
                      Preço médio: R$ {range.averagePrice.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Price Gaps */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Gaps de Preço
              </CardTitle>
              <CardDescription>
                Oportunidades de posicionamento identificadas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis.gaps.map((gap, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">{gap.range}</span>
                      <Badge className={getOpportunityColor(gap.opportunity)}>
                        {gap.opportunity === 'high' ? 'Alta' : gap.opportunity === 'medium' ? 'Média' : 'Baixa'} Oportunidade
                      </Badge>
                    </div>
                    <div className="text-sm text-gray-600 mb-2">
                      Faixa: R$ {gap.min.toFixed(2)} - R$ {gap.max.toFixed(2)}
                    </div>
                    <div className="text-sm">
                      {gap.reason}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Free Shipping Impact */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="w-5 h-5" />
                Impacto do Frete Grátis
              </CardTitle>
              <CardDescription>
                Análise do impacto do frete grátis nos preços
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {analysis.freeShippingImpact.withFreeShipping}%
                  </div>
                  <div className="text-sm text-gray-600">Produtos com frete grátis</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {analysis.freeShippingImpact.withoutFreeShipping}%
                  </div>
                  <div className="text-sm text-gray-600">Produtos sem frete grátis</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    +{analysis.freeShippingImpact.priceIncrease}%
                  </div>
                  <div className="text-sm text-gray-600">Aumento médio no preço</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
