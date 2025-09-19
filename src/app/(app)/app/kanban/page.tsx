/**
 * Kanban Pós-Oportunidade - Dashboard principal
 * Sistema completo de acompanhamento do desenvolvimento ao lançamento
 */

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { 
  Package, 
  CheckCircle, 
  AlertTriangle,
  XCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  Eye,
  Edit,
  Play,
  BarChart3,
  Calendar,
  Target
} from 'lucide-react'

interface ProductCard {
  id: string
  sku_interno: string
  categoria_id: string
  titulo_proposto: string
  mlb_id?: string
  estado: 'CRIAR_ANUNCIO' | 'VALIDAR_TITULO' | 'ACOMPANHAR'
  status_semaforo: 'VERDE' | 'AMARELO' | 'VERMELHO' | 'PENDENTE'
  preco_alvo: number
  cmv_definitivo: number
  vendas_mensais_proj?: number
  conversao_proj?: number
  data_publicacao?: string
  data_estoque_disponivel?: string
  bench_titulo_score?: number
  latest_metrics?: Array<{
    periodo_inicio: string
    periodo_fim: string
    vendas: number
    gmv: number
    conversao: number
    status_semaforo: string
    performance_vendas: number
    performance_conversao: number
  }>
  checkpoints?: Array<{
    tipo: string
    data_checkpoint: string
    executado: boolean
    status_resultado?: string
  }>
}

interface KanbanStats {
  total: number
  byEstado: Record<string, number>
  bySemaforo: Record<string, number>
}

export default function KanbanDashboard() {
  const [cards, setCards] = useState<ProductCard[]>([])
  const [stats, setStats] = useState<KanbanStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => {
    fetchCards()
  }, [])

  const fetchCards = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/kanban/cards')
      
      if (response.ok) {
        const data = await response.json()
        setCards(data.cards)
        setStats(data.stats)
      } else {
        console.error('Erro ao carregar cards')
      }
    } catch (error) {
      console.error('Erro ao carregar cards:', error)
    } finally {
      setLoading(false)
    }
  }

  const getEstadoIcon = (estado: string) => {
    switch (estado) {
      case 'CRIAR_ANUNCIO': return <Package className="w-4 h-4" />
      case 'VALIDAR_TITULO': return <CheckCircle className="w-4 h-4" />
      case 'ACOMPANHAR': return <BarChart3 className="w-4 h-4" />
      default: return <Clock className="w-4 h-4" />
    }
  }

  const getSemaforoColor = (status: string) => {
    switch (status) {
      case 'VERDE': return 'bg-green-100 text-green-800 border-green-200'
      case 'AMARELO': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'VERMELHO': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getSemaforoIcon = (status: string) => {
    switch (status) {
      case 'VERDE': return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'AMARELO': return <AlertTriangle className="w-4 h-4 text-yellow-600" />
      case 'VERMELHO': return <XCircle className="w-4 h-4 text-red-600" />
      default: return <Clock className="w-4 h-4 text-gray-600" />
    }
  }

  const filteredCards = cards.filter(card => {
    if (activeTab === 'all') return true
    if (activeTab === 'criar') return card.estado === 'CRIAR_ANUNCIO'
    if (activeTab === 'validar') return card.estado === 'VALIDAR_TITULO'
    if (activeTab === 'acompanhar') return card.estado === 'ACOMPANHAR'
    if (activeTab === 'criticos') return card.status_semaforo === 'VERMELHO'
    return true
  })

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Kanban Pós-Oportunidade</h1>
            <p className="text-gray-600 mt-2">Carregando pipeline...</p>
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
          <h1 className="text-3xl font-bold text-gray-900">Kanban Pós-Oportunidade</h1>
          <p className="text-gray-600 mt-2">
            Acompanhamento completo do desenvolvimento ao lançamento
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Calendar className="w-4 h-4 mr-2" />
            Executar Checkpoints
          </Button>
          <Button>
            <Package className="w-4 h-4 mr-2" />
            Novo Card
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Total Cards</p>
                  <p className="text-2xl font-bold">{stats.total}</p>
                </div>
                <Package className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Criar Anúncio</p>
                  <p className="text-2xl font-bold">{stats.byEstado.CRIAR_ANUNCIO || 0}</p>
                </div>
                <Package className="w-8 h-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Validar Título</p>
                  <p className="text-2xl font-bold">{stats.byEstado.VALIDAR_TITULO || 0}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Acompanhar</p>
                  <p className="text-2xl font-bold">{stats.byEstado.ACOMPANHAR || 0}</p>
                </div>
                <BarChart3 className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Críticos</p>
                  <p className="text-2xl font-bold">{stats.bySemaforo.VERMELHO || 0}</p>
                </div>
                <XCircle className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">Todos ({cards.length})</TabsTrigger>
          <TabsTrigger value="criar">Criar Anúncio ({stats?.byEstado.CRIAR_ANUNCIO || 0})</TabsTrigger>
          <TabsTrigger value="validar">Validar Título ({stats?.byEstado.VALIDAR_TITULO || 0})</TabsTrigger>
          <TabsTrigger value="acompanhar">Acompanhar ({stats?.byEstado.ACOMPANHAR || 0})</TabsTrigger>
          <TabsTrigger value="criticos">Críticos ({stats?.bySemaforo.VERMELHO || 0})</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          {filteredCards.map((card) => (
            <Card key={card.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-3">
                    {getEstadoIcon(card.estado)}
                    <div>
                      <h3 className="font-semibold text-lg">{card.titulo_proposto}</h3>
                      <p className="text-sm text-gray-600">
                        SKU: {card.sku_interno} • Categoria: {card.categoria_id}
                      </p>
                      {card.mlb_id && (
                        <p className="text-sm text-blue-600">MLB: {card.mlb_id}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {getSemaforoIcon(card.status_semaforo)}
                    <Badge className={getSemaforoColor(card.status_semaforo)}>
                      {card.status_semaforo}
                    </Badge>
                  </div>
                </div>

                {/* Card Details */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                  <div>
                    <p className="text-gray-600">Preço Alvo</p>
                    <p className="font-semibold">R$ {card.preco_alvo.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">CMV</p>
                    <p className="font-semibold">R$ {card.cmv_definitivo.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Margem</p>
                    <p className="font-semibold">
                      {((card.preco_alvo - card.cmv_definitivo) / card.preco_alvo * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Estado</p>
                    <p className="font-semibold">{card.estado.replace('_', ' ')}</p>
                  </div>
                </div>

                {/* Title Validation Score */}
                {card.bench_titulo_score !== null && card.bench_titulo_score !== undefined && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Score do Título</span>
                      <span className={`text-sm font-bold ${
                        card.bench_titulo_score >= 80 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {card.bench_titulo_score}/100
                      </span>
                    </div>
                    <Progress value={card.bench_titulo_score} className="h-2" />
                    {card.bench_titulo_score < 80 && (
                      <p className="text-xs text-red-600 mt-1">
                        Score abaixo do gate de 80 pontos - ajustes necessários
                      </p>
                    )}
                  </div>
                )}

                {/* Latest Metrics */}
                {card.latest_metrics && card.latest_metrics.length > 0 && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <h4 className="font-medium mb-2">Métricas Recentes</h4>
                    {card.latest_metrics.slice(0, 1).map((metric, index) => (
                      <div key={index} className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Vendas</p>
                          <p className="font-semibold">{metric.vendas}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">GMV</p>
                          <p className="font-semibold">R$ {metric.gmv.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Conversão</p>
                          <p className="font-semibold">{(metric.conversao * 100).toFixed(2)}%</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Performance</p>
                          <div className="flex items-center gap-1">
                            {metric.performance_vendas >= 0.9 ? (
                              <TrendingUp className="w-3 h-3 text-green-500" />
                            ) : (
                              <TrendingDown className="w-3 h-3 text-red-500" />
                            )}
                            <span className="font-semibold">
                              {(metric.performance_vendas * 100).toFixed(0)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Checkpoints */}
                {card.checkpoints && card.checkpoints.length > 0 && (
                  <div className="mb-4">
                    <h4 className="font-medium mb-2">Checkpoints</h4>
                    <div className="flex gap-2">
                      {card.checkpoints.map((checkpoint, index) => (
                        <Badge 
                          key={index}
                          variant={checkpoint.executado ? "default" : "outline"}
                          className={checkpoint.executado && checkpoint.status_resultado === 'VERMELHO' ? 'bg-red-100 text-red-800' : ''}
                        >
                          {checkpoint.tipo}
                          {checkpoint.executado && checkpoint.status_resultado && (
                            <span className="ml-1">
                              {checkpoint.status_resultado === 'VERDE' ? '✅' : 
                               checkpoint.status_resultado === 'AMARELO' ? '⚠️' : '❌'}
                            </span>
                          )}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <Eye className="w-4 h-4 mr-2" />
                    Ver Detalhes
                  </Button>
                  <Button variant="outline" size="sm">
                    <Edit className="w-4 h-4 mr-2" />
                    Editar
                  </Button>
                  {card.estado === 'CRIAR_ANUNCIO' && (
                    <Button size="sm">
                      <Play className="w-4 h-4 mr-2" />
                      Publicar
                    </Button>
                  )}
                  {card.estado === 'VALIDAR_TITULO' && (
                    <Button size="sm">
                      <Target className="w-4 h-4 mr-2" />
                      Validar Título
                    </Button>
                  )}
                  {card.estado === 'ACOMPANHAR' && (
                    <Button size="sm">
                      <BarChart3 className="w-4 h-4 mr-2" />
                      Atualizar Métricas
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>

      {filteredCards.length === 0 && !loading && (
        <Card>
          <CardContent className="p-8 text-center">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhum card encontrado</h3>
            <p className="text-gray-600 mb-4">
              {activeTab === 'all' 
                ? 'Não há cards no pipeline. Crie um novo card para começar.'
                : `Não há cards no estado "${activeTab}".`
              }
            </p>
            <Button>
              <Package className="w-4 h-4 mr-2" />
              Criar Primeiro Card
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
