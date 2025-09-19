/**
 * Oportunidades de Produto - Estudo de Mercado
 * Identificação de gaps no catálogo e novos produtos
 */

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { 
  Target, 
  TrendingUp, 
  Package, 
  Star, 
  AlertCircle,
  Lightbulb,
  Download,
  ExternalLink
} from 'lucide-react'

interface Opportunity {
  id: string
  title: string
  category: string
  description: string
  score: number
  potential: 'high' | 'medium' | 'low'
  competition: 'low' | 'medium' | 'high'
  demand: number
  averagePrice: number
  suggestedActions: string[]
  relatedProducts: string[]
}

export default function OportunidadesPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchOpportunities()
  }, [])

  const fetchOpportunities = async () => {
    try {
      const response = await fetch('/api/market-research/opportunities')
      if (response.ok) {
        const data = await response.json()
        setOpportunities(data.opportunities)
      }
    } catch (error) {
      console.error('Erro ao carregar oportunidades:', error)
    } finally {
      setLoading(false)
    }
  }

  const getPotentialColor = (level: string) => {
    switch (level) {
      case 'high': return 'bg-green-100 text-green-800 border-green-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getCompetitionColor = (level: string) => {
    switch (level) {
      case 'low': return 'bg-green-100 text-green-800 border-green-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'high': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Oportunidades de Produto</h1>
            <p className="text-gray-600 mt-2">Carregando oportunidades...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-32 bg-gray-200 rounded"></div>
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
          <h1 className="text-3xl font-bold text-gray-900">Oportunidades de Produto</h1>
          <p className="text-gray-600 mt-2">
            Identificação de gaps no catálogo e novos produtos
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Exportar relatório
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Total Oportunidades</p>
                <p className="text-2xl font-bold">{opportunities.length}</p>
              </div>
              <Target className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Alto Potencial</p>
                <p className="text-2xl font-bold text-green-600">
                  {opportunities.filter(o => o.potential === 'high').length}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Baixa Concorrência</p>
                <p className="text-2xl font-bold text-purple-600">
                  {opportunities.filter(o => o.competition === 'low').length}
                </p>
              </div>
              <Package className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Score Médio</p>
                <p className="text-2xl font-bold text-orange-600">
                  {Math.round(opportunities.reduce((acc, o) => acc + o.score, 0) / opportunities.length)}/100
                </p>
              </div>
              <Star className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Opportunities Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {opportunities.map((opportunity) => (
          <Card key={opportunity.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg">{opportunity.title}</CardTitle>
                  <CardDescription className="mt-1">
                    {opportunity.category}
                  </CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-600">{opportunity.score}/100</div>
                  <div className="text-xs text-gray-600">Score</div>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-700">{opportunity.description}</p>
              
              {/* Metrics */}
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <Badge className={getPotentialColor(opportunity.potential)}>
                    {opportunity.potential === 'high' ? 'Alto' : 
                     opportunity.potential === 'medium' ? 'Médio' : 'Baixo'} Potencial
                  </Badge>
                </div>
                <div>
                  <Badge className={getCompetitionColor(opportunity.competition)}>
                    {opportunity.competition === 'low' ? 'Baixa' : 
                     opportunity.competition === 'medium' ? 'Média' : 'Alta'} Concorrência
                  </Badge>
                </div>
                <div>
                  <div className="text-sm font-medium">R$ {opportunity.averagePrice.toFixed(2)}</div>
                  <div className="text-xs text-gray-600">Preço médio</div>
                </div>
              </div>

              {/* Demand Progress */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Demanda</span>
                  <span className="text-sm text-gray-600">{opportunity.demand.toLocaleString()} buscas/mês</span>
                </div>
                <Progress value={Math.min(opportunity.demand / 1000, 100)} className="h-2" />
              </div>

              {/* Suggested Actions */}
              <div>
                <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-yellow-500" />
                  Ações Sugeridas
                </h4>
                <ul className="space-y-1">
                  {opportunity.suggestedActions.slice(0, 3).map((action, index) => (
                    <li key={index} className="text-xs text-gray-600 flex items-start gap-2">
                      <span className="text-blue-500 mt-1">•</span>
                      {action}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Related Products */}
              <div>
                <h4 className="text-sm font-medium mb-2">Produtos Relacionados</h4>
                <div className="flex flex-wrap gap-1">
                  {opportunity.relatedProducts.slice(0, 3).map((product) => (
                    <Badge key={product} variant="outline" className="text-xs">
                      {product}
                    </Badge>
                  ))}
                  {opportunity.relatedProducts.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{opportunity.relatedProducts.length - 3} mais
                    </Badge>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <Button variant="outline" size="sm" className="flex-1">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Ver detalhes
                </Button>
                <Button size="sm" className="flex-1">
                  <Package className="w-4 h-4 mr-2" />
                  Analisar produtos
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-blue-500" />
            Dicas para Aproveitar Oportunidades
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium mb-2">🎯 Foque no Score</h4>
              <p className="text-gray-600">Priorize oportunidades com score acima de 70 para maximizar o retorno.</p>
            </div>
            <div>
              <h4 className="font-medium mb-2">⚡ Aja Rapidamente</h4>
              <p className="text-gray-600">Oportunidades de baixa concorrência podem mudar rapidamente.</p>
            </div>
            <div>
              <h4 className="font-medium mb-2">📊 Valide a Demanda</h4>
              <p className="text-gray-600">Confirme a demanda real antes de investir em novos produtos.</p>
            </div>
            <div>
              <h4 className="font-medium mb-2">🔍 Analise Concorrentes</h4>
              <p className="text-gray-600">Estude como os concorrentes estão posicionados no mercado.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
