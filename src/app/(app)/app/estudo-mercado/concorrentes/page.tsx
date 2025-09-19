/**
 * Análise de Concorrentes - Estudo de Mercado
 * Mapeamento dos principais sellers e análise de reputação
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
  Users, 
  Star, 
  TrendingUp, 
  Store, 
  Package, 
  DollarSign,
  Search,
  Filter,
  Download,
  ExternalLink,
  Crown,
  Award,
  Shield
} from 'lucide-react'

interface Competitor {
  id: string
  nickname: string
  reputation: {
    level: string
    score: number
    transactions: number
  }
  isOfficialStore: boolean
  category: string
  totalListings: number
  averagePrice: number
  marketShare: number
  growth: number
  specialties: string[]
  location: string
}

export default function ConcorrentesPage() {
  const [competitors, setCompetitors] = useState<Competitor[]>([])
  const [selectedCompetitor, setSelectedCompetitor] = useState<Competitor | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortBy, setSortBy] = useState('marketShare')

  useEffect(() => {
    fetchCompetitors()
  }, [categoryFilter])

  const fetchCompetitors = async () => {
    try {
      const response = await fetch(`/api/market-research/competitors?category=${categoryFilter}`)
      if (response.ok) {
        const data = await response.json()
        setCompetitors(data.competitors)
        if (data.competitors.length > 0) {
          setSelectedCompetitor(data.competitors[0])
        }
      }
    } catch (error) {
      console.error('Erro ao carregar dados de concorrentes:', error)
    } finally {
      setLoading(false)
    }
  }

  const getReputationColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'platinum': return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'gold': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'silver': return 'bg-gray-100 text-gray-800 border-gray-200'
      case 'bronze': return 'bg-orange-100 text-orange-800 border-orange-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getReputationIcon = (level: string) => {
    switch (level.toLowerCase()) {
      case 'platinum': return <Crown className="w-4 h-4" />
      case 'gold': return <Award className="w-4 h-4" />
      case 'silver': return <Star className="w-4 h-4" />
      default: return <Shield className="w-4 h-4" />
    }
  }

  const filteredCompetitors = competitors.filter(competitor =>
    competitor.nickname.toLowerCase().includes(searchTerm.toLowerCase()) ||
    competitor.category.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => {
    switch (sortBy) {
      case 'marketShare': return b.marketShare - a.marketShare
      case 'reputation': return b.reputation.score - a.reputation.score
      case 'listings': return b.totalListings - a.totalListings
      case 'growth': return b.growth - a.growth
      default: return 0
    }
  })

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Análise de Concorrentes</h1>
            <p className="text-gray-600 mt-2">Carregando análise de concorrentes...</p>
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
          <h1 className="text-3xl font-bold text-gray-900">Análise de Concorrentes</h1>
          <p className="text-gray-600 mt-2">
            Mapeamento dos principais sellers e análise de reputação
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

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Buscar seller ou categoria..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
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
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="marketShare">Market Share</SelectItem>
                <SelectItem value="reputation">Reputação</SelectItem>
                <SelectItem value="listings">Número de anúncios</SelectItem>
                <SelectItem value="growth">Crescimento</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Competitors List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Top Sellers ({filteredCompetitors.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-96 overflow-y-auto">
                {filteredCompetitors.map((competitor, index) => (
                  <div
                    key={competitor.id}
                    className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                      selectedCompetitor?.id === competitor.id ? 'bg-blue-50 border-blue-200' : ''
                    }`}
                    onClick={() => setSelectedCompetitor(competitor)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-400">#{index + 1}</span>
                        <h3 className="font-medium text-sm">{competitor.nickname}</h3>
                        {competitor.isOfficialStore && (
                          <Store className="w-3 h-3 text-blue-500" />
                        )}
                      </div>
                      <Badge className={getReputationColor(competitor.reputation.level)}>
                        {getReputationIcon(competitor.reputation.level)}
                        <span className="ml-1">{competitor.reputation.level}</span>
                      </Badge>
                    </div>
                    
                    <div className="space-y-1 text-xs text-gray-600">
                      <div className="flex justify-between">
                        <span>Market Share:</span>
                        <span className="font-medium">{competitor.marketShare.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Anúncios:</span>
                        <span className="font-medium">{competitor.totalListings.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Reputação:</span>
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-yellow-500" />
                          <span className="font-medium">{competitor.reputation.score}/5</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Crescimento:</span>
                        <span className={`font-medium ${competitor.growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {competitor.growth > 0 ? '+' : ''}{competitor.growth}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Competitor Details */}
        <div className="lg:col-span-2 space-y-6">
          {selectedCompetitor && (
            <>
              {/* Overview Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-600">Market Share</p>
                        <p className="text-lg font-bold">{selectedCompetitor.marketShare.toFixed(1)}%</p>
                      </div>
                      <TrendingUp className="w-6 h-6 text-blue-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-600">Anúncios</p>
                        <p className="text-lg font-bold">{selectedCompetitor.totalListings.toLocaleString()}</p>
                      </div>
                      <Package className="w-6 h-6 text-green-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-600">Preço Médio</p>
                        <p className="text-lg font-bold">R$ {selectedCompetitor.averagePrice.toFixed(2)}</p>
                      </div>
                      <DollarSign className="w-6 h-6 text-yellow-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-600">Crescimento</p>
                        <p className={`text-lg font-bold ${selectedCompetitor.growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {selectedCompetitor.growth > 0 ? '+' : ''}{selectedCompetitor.growth}%
                        </p>
                      </div>
                      <TrendingUp className="w-6 h-6 text-purple-500" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Seller Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Informações do Seller
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium text-sm mb-2">Identificação</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Nickname:</span>
                            <span className="font-medium">{selectedCompetitor.nickname}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Tipo:</span>
                            <div className="flex items-center gap-2">
                              {selectedCompetitor.isOfficialStore ? (
                                <>
                                  <Store className="w-4 h-4 text-blue-500" />
                                  <span className="font-medium">Loja Oficial</span>
                                </>
                              ) : (
                                <span className="font-medium">Seller Comum</span>
                              )}
                            </div>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Localização:</span>
                            <span className="font-medium">{selectedCompetitor.location}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Categoria Principal:</span>
                            <Badge variant="outline">{selectedCompetitor.category}</Badge>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium text-sm mb-2">Reputação</h4>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Nível:</span>
                            <Badge className={getReputationColor(selectedCompetitor.reputation.level)}>
                              {getReputationIcon(selectedCompetitor.reputation.level)}
                              <span className="ml-1">{selectedCompetitor.reputation.level}</span>
                            </Badge>
                          </div>
                          <div>
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-sm text-gray-600">Score:</span>
                              <span className="text-sm font-medium">{selectedCompetitor.reputation.score}/5</span>
                            </div>
                            <Progress value={(selectedCompetitor.reputation.score / 5) * 100} className="h-2" />
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Transações:</span>
                            <span className="text-sm font-medium">{selectedCompetitor.reputation.transactions.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Specialties */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="w-5 h-5" />
                    Especialidades
                  </CardTitle>
                  <CardDescription>
                    Principais categorias e nichos de atuação
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {selectedCompetitor.specialties.map((specialty) => (
                      <Badge key={specialty} variant="outline" className="cursor-pointer hover:bg-gray-100">
                        {specialty}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Ações</CardTitle>
                  <CardDescription>
                    Ferramentas para análise detalhada do concorrente
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3">
                    <Button variant="outline" size="sm">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Ver perfil no ML
                    </Button>
                    <Button variant="outline" size="sm">
                      <Package className="w-4 h-4 mr-2" />
                      Analisar produtos
                    </Button>
                    <Button variant="outline" size="sm">
                      <DollarSign className="w-4 h-4 mr-2" />
                      Comparar preços
                    </Button>
                    <Button variant="outline" size="sm">
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Monitorar crescimento
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
