/**
 * Tendências & Sazonalidade - Estudo de Mercado
 * Ranking de termos em crescimento e análise temporal
 */

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  TrendingUp, 
  TrendingDown, 
  Search, 
  Calendar, 
  Filter,
  Download,
  Eye,
  Clock,
  BarChart3,
  LineChart,
  Hash,
  Flame
} from 'lucide-react'

interface TrendingKeyword {
  keyword: string
  searches: number
  growth: number
  category: string
  relatedTerms: string[]
  seasonality: 'high' | 'medium' | 'low'
  trend: 'rising' | 'falling' | 'stable'
}

interface SeasonalData {
  month: string
  searches: number
  growth: number
}

interface RelatedTerm {
  term: string
  correlation: number
  searches: number
}

export default function TendenciasPage() {
  const [trendingKeywords, setTrendingKeywords] = useState<TrendingKeyword[]>([])
  const [selectedKeyword, setSelectedKeyword] = useState<TrendingKeyword | null>(null)
  const [seasonalData, setSeasonalData] = useState<SeasonalData[]>([])
  const [relatedTerms, setRelatedTerms] = useState<RelatedTerm[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [timeRange, setTimeRange] = useState('30d')
  const [categoryFilter, setCategoryFilter] = useState('all')

  useEffect(() => {
    fetchTrendingData()
  }, [timeRange, categoryFilter])

  const fetchTrendingData = async () => {
    try {
      const response = await fetch(`/api/market-research/trends?timeRange=${timeRange}&category=${categoryFilter}`)
      if (response.ok) {
        const data = await response.json()
        setTrendingKeywords(data.keywords)
        if (data.keywords.length > 0) {
          setSelectedKeyword(data.keywords[0])
          fetchKeywordDetails(data.keywords[0].keyword)
        }
      }
    } catch (error) {
      console.error('Erro ao carregar dados de tendências:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchKeywordDetails = async (keyword: string) => {
    try {
      const [seasonalResponse, relatedResponse] = await Promise.all([
        fetch(`/api/market-research/trends/${encodeURIComponent(keyword)}/seasonal`),
        fetch(`/api/market-research/trends/${encodeURIComponent(keyword)}/related`)
      ])

      if (seasonalResponse.ok) {
        const seasonalData = await seasonalResponse.json()
        setSeasonalData(seasonalData)
      }

      if (relatedResponse.ok) {
        const relatedData = await relatedResponse.json()
        setRelatedTerms(relatedData)
      }
    } catch (error) {
      console.error('Erro ao carregar detalhes da keyword:', error)
    }
  }

  const handleKeywordSelect = (keyword: TrendingKeyword) => {
    setSelectedKeyword(keyword)
    fetchKeywordDetails(keyword.keyword)
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'rising': return <TrendingUp className="w-4 h-4 text-green-500" />
      case 'falling': return <TrendingDown className="w-4 h-4 text-red-500" />
      default: return <BarChart3 className="w-4 h-4 text-gray-500" />
    }
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'rising': return 'text-green-600'
      case 'falling': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  const getSeasonalityBadge = (level: string) => {
    switch (level) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const filteredKeywords = trendingKeywords.filter(keyword =>
    keyword.keyword.toLowerCase().includes(searchTerm.toLowerCase()) ||
    keyword.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Tendências & Sazonalidade</h1>
            <p className="text-gray-600 mt-2">Carregando análise de tendências...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
          <h1 className="text-3xl font-bold text-gray-900">Tendências & Sazonalidade</h1>
          <p className="text-gray-600 mt-2">
            Ranking de termos em crescimento e análise temporal
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filtros avançados
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Buscar termo ou categoria..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Período" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Últimos 7 dias</SelectItem>
                <SelectItem value="30d">Últimos 30 dias</SelectItem>
                <SelectItem value="90d">Últimos 90 dias</SelectItem>
                <SelectItem value="1y">Último ano</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as categorias</SelectItem>
                <SelectItem value="electronics">Eletrônicos</SelectItem>
                <SelectItem value="fashion">Moda</SelectItem>
                <SelectItem value="home">Casa e Jardim</SelectItem>
                <SelectItem value="sports">Esportes</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trending Keywords List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-500" />
                Termos em Alta ({filteredKeywords.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-96 overflow-y-auto">
                {filteredKeywords.map((keyword, index) => (
                  <div
                    key={keyword.keyword}
                    className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                      selectedKeyword?.keyword === keyword.keyword ? 'bg-blue-50 border-blue-200' : ''
                    }`}
                    onClick={() => handleKeywordSelect(keyword)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-400">#{index + 1}</span>
                        <h3 className="font-medium text-sm">{keyword.keyword}</h3>
                      </div>
                      {getTrendIcon(keyword.trend)}
                    </div>
                    
                    <div className="space-y-1 text-xs text-gray-600">
                      <div className="flex justify-between">
                        <span>Buscas:</span>
                        <span className="font-medium">{keyword.searches.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Crescimento:</span>
                        <span className={`font-medium ${getTrendColor(keyword.trend)}`}>
                          {keyword.growth > 0 ? '+' : ''}{keyword.growth}%
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Categoria:</span>
                        <Badge variant="outline" className="text-xs">
                          {keyword.category}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Sazonalidade:</span>
                        <Badge className={`text-xs ${getSeasonalityBadge(keyword.seasonality)}`}>
                          {keyword.seasonality}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Keyword Details */}
        <div className="lg:col-span-2">
          {selectedKeyword && (
            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Visão Geral</TabsTrigger>
                <TabsTrigger value="seasonal">Sazonalidade</TabsTrigger>
                <TabsTrigger value="related">Termos Relacionados</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                {/* Overview Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-600">Buscas Totais</p>
                          <p className="text-lg font-bold">{selectedKeyword.searches.toLocaleString()}</p>
                        </div>
                        <Search className="w-6 h-6 text-blue-500" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-600">Crescimento</p>
                          <p className={`text-lg font-bold ${getTrendColor(selectedKeyword.trend)}`}>
                            {selectedKeyword.growth > 0 ? '+' : ''}{selectedKeyword.growth}%
                          </p>
                        </div>
                        {getTrendIcon(selectedKeyword.trend)}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-600">Categoria</p>
                          <p className="text-lg font-bold">{selectedKeyword.category}</p>
                        </div>
                        <Hash className="w-6 h-6 text-purple-500" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-600">Sazonalidade</p>
                          <p className="text-lg font-bold capitalize">{selectedKeyword.seasonality}</p>
                        </div>
                        <Calendar className="w-6 h-6 text-orange-500" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Quick Related Terms */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Hash className="w-5 h-5" />
                      Termos Relacionados Principais
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {selectedKeyword.relatedTerms.slice(0, 8).map((term) => (
                        <Badge key={term} variant="outline" className="cursor-pointer hover:bg-gray-100">
                          {term}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="seasonal" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <LineChart className="w-5 h-5" />
                      Análise Sazonal - {selectedKeyword.keyword}
                    </CardTitle>
                    <CardDescription>
                      Variação de buscas ao longo dos últimos 12 meses
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {seasonalData.map((data, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <Calendar className="w-4 h-4 text-gray-500" />
                            <span className="font-medium">{data.month}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-sm text-gray-600">
                              {data.searches.toLocaleString()} buscas
                            </span>
                            <div className="flex items-center gap-1">
                              {data.growth > 0 ? (
                                <TrendingUp className="w-4 h-4 text-green-500" />
                              ) : (
                                <TrendingDown className="w-4 h-4 text-red-500" />
                              )}
                              <span className={`text-sm font-medium ${data.growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {data.growth > 0 ? '+' : ''}{data.growth}%
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="related" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Hash className="w-5 h-5" />
                      Termos Relacionados - {selectedKeyword.keyword}
                    </CardTitle>
                    <CardDescription>
                      Termos frequentemente buscados junto com "{selectedKeyword.keyword}"
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {relatedTerms.map((term, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-bold text-gray-400">#{index + 1}</span>
                            <span className="font-medium">{term.term}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className="text-sm font-medium">{term.searches.toLocaleString()}</p>
                              <p className="text-xs text-gray-600">buscas</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium">{Math.round(term.correlation * 100)}%</p>
                              <p className="text-xs text-gray-600">correlação</p>
                            </div>
                            <Button variant="ghost" size="sm">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>
    </div>
  )
}
