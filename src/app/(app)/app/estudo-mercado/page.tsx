/**
 * Estudo de Mercado - Dashboard Principal
 * Análise completa do mercado baseada na API do Mercado Livre
 */

'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Package, 
  Star, 
  Truck, 
  MessageCircle, 
  AlertTriangle,
  BarChart3,
  Target,
  Search,
  ArrowRight
} from 'lucide-react'

interface MarketOverview {
  totalCategories: number
  totalListings: number
  averagePrice: number
  topCategories: Array<{
    id: string
    name: string
    listings: number
    growth: number
  }>
  marketTrends: Array<{
    keyword: string
    searches: number
    growth: number
  }>
  competitorCount: number
  opportunityScore: number
}

export default function EstudoMercadoPage() {
  const [overview, setOverview] = useState<MarketOverview | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMarketOverview()
  }, [])

  const fetchMarketOverview = async () => {
    try {
      const response = await fetch('/api/market-research/overview')
      if (response.ok) {
        const data = await response.json()
        setOverview(data)
      }
    } catch (error) {
      console.error('Erro ao carregar overview do mercado:', error)
    } finally {
      setLoading(false)
    }
  }

  const modules = [
    {
      id: 'panorama-categoria',
      title: 'Panorama de Categoria',
      description: 'Análise completa de volume, preços e saturação por categoria',
      icon: BarChart3,
      href: '/app/estudo-mercado/panorama-categoria',
      color: 'bg-blue-500',
      metrics: overview ? [
        { label: 'Categorias', value: overview.totalCategories },
        { label: 'Anúncios', value: overview.totalListings.toLocaleString() }
      ] : []
    },
    {
      id: 'tendencias',
      title: 'Tendências & Sazonalidade',
      description: 'Ranking de termos em crescimento e análise temporal',
      icon: TrendingUp,
      href: '/app/estudo-mercado/tendencias',
      color: 'bg-green-500',
      metrics: overview ? [
        { label: 'Termos em alta', value: overview.marketTrends.length },
        { label: 'Crescimento médio', value: `${Math.round(overview.marketTrends.reduce((acc, t) => acc + t.growth, 0) / overview.marketTrends.length)}%` }
      ] : []
    },
    {
      id: 'concorrentes',
      title: 'Análise de Concorrentes',
      description: 'Mapeamento dos principais sellers e análise de reputação',
      icon: Users,
      href: '/app/estudo-mercado/concorrentes',
      color: 'bg-purple-500',
      metrics: overview ? [
        { label: 'Concorrentes', value: overview.competitorCount },
        { label: 'Top Sellers', value: '20+' }
      ] : []
    },
    {
      id: 'precificacao',
      title: 'Precificação & Posicionamento',
      description: 'Análise de distribuição de preços e gaps de mercado',
      icon: DollarSign,
      href: '/app/estudo-mercado/precificacao',
      color: 'bg-yellow-500',
      metrics: overview ? [
        { label: 'Preço médio', value: `R$ ${overview.averagePrice.toFixed(2)}` },
        { label: 'Faixas', value: '5+' }
      ] : []
    },
    {
      id: 'oportunidades',
      title: 'Oportunidades de Produto',
      description: 'Identificação de gaps no catálogo e novos produtos',
      icon: Target,
      href: '/app/estudo-mercado/oportunidades',
      color: 'bg-orange-500',
      metrics: overview ? [
        { label: 'Score', value: `${overview.opportunityScore}/100` },
        { label: 'Gaps', value: '12+' }
      ] : []
    },
    {
      id: 'qualidade-anuncio',
      title: 'Qualidade de Anúncio',
      description: 'Benchmarking de qualidade e sugestões de melhoria',
      icon: Star,
      href: '/app/estudo-mercado/qualidade-anuncio',
      color: 'bg-pink-500',
      metrics: [
        { label: 'Checklist', value: '15 itens' },
        { label: 'Score médio', value: '7.2/10' }
      ]
    },
    {
      id: 'logistica',
      title: 'Logística & SLA',
      description: 'Análise de modalidades de envio e SLA de entrega',
      icon: Truck,
      href: '/app/estudo-mercado/logistica',
      color: 'bg-indigo-500',
      metrics: [
        { label: 'Modalidades', value: '8+' },
        { label: 'Entrega rápida', value: '65%' }
      ]
    },
    {
      id: 'voz-cliente',
      title: 'Voz do Cliente',
      description: 'Análise de perguntas frequentes e dores do cliente',
      icon: MessageCircle,
      href: '/app/estudo-mercado/voz-cliente',
      color: 'bg-teal-500',
      metrics: [
        { label: 'Perguntas', value: '1.2k+' },
        { label: 'Tópicos', value: '25+' }
      ]
    },
    {
      id: 'monitoramento',
      title: 'Monitoramento & Alertas',
      description: 'Alertas automáticos e relatórios de mudanças no mercado',
      icon: AlertTriangle,
      href: '/app/estudo-mercado/monitoramento',
      color: 'bg-red-500',
      metrics: [
        { label: 'Alertas ativos', value: '8' },
        { label: 'Frequência', value: 'Diária' }
      ]
    }
  ]

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Estudo de Mercado</h1>
            <p className="text-gray-600 mt-2">Análise inteligente do mercado baseada em dados do Mercado Livre</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 9 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-full mt-2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-20 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Estudo de Mercado</h1>
          <p className="text-gray-600 mt-2">
            Análise inteligente do mercado baseada em dados do Mercado Livre
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
            Dados atualizados
          </Badge>
          <Button variant="outline" size="sm">
            <Search className="w-4 h-4 mr-2" />
            Buscar categoria
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      {overview && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Categorias</p>
                  <p className="text-2xl font-bold">{overview.totalCategories}</p>
                </div>
                <BarChart3 className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total de Anúncios</p>
                  <p className="text-2xl font-bold">{overview.totalListings.toLocaleString()}</p>
                </div>
                <Package className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Preço Médio</p>
                  <p className="text-2xl font-bold">R$ {overview.averagePrice.toFixed(2)}</p>
                </div>
                <DollarSign className="w-8 h-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Score de Oportunidade</p>
                  <p className="text-2xl font-bold">{overview.opportunityScore}/100</p>
                </div>
                <Target className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modules.map((module) => {
          const Icon = module.icon
          return (
            <Link key={module.id} href={module.href}>
              <Card className="h-full hover:shadow-lg transition-all duration-200 cursor-pointer group">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className={`p-2 rounded-lg ${module.color} text-white`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
                  </div>
                  <CardTitle className="text-lg">{module.title}</CardTitle>
                  <CardDescription className="text-sm">
                    {module.description}
                  </CardDescription>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-2">
                    {module.metrics.map((metric, index) => (
                      <div key={index} className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">{metric.label}</span>
                        <span className="text-sm font-medium">{metric.value}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Ações Rápidas</CardTitle>
          <CardDescription>
            Acesse rapidamente as funcionalidades mais utilizadas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" size="sm">
              <Search className="w-4 h-4 mr-2" />
              Buscar produto
            </Button>
            <Button variant="outline" size="sm">
              <TrendingUp className="w-4 h-4 mr-2" />
              Ver tendências
            </Button>
            <Button variant="outline" size="sm">
              <Users className="w-4 h-4 mr-2" />
              Analisar concorrente
            </Button>
            <Button variant="outline" size="sm">
              <AlertTriangle className="w-4 h-4 mr-2" />
              Configurar alerta
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
