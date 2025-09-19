/**
 * Panorama de Categoria - Estudo de Mercado
 * Análise completa de volume, preços e saturação por categoria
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
  Search, 
  Filter, 
  Download, 
  TrendingUp, 
  TrendingDown, 
  Package, 
  DollarSign,
  Store,
  AlertCircle,
  BarChart3,
  PieChart,
  ExternalLink
} from 'lucide-react'

interface CategoryData {
  id: string
  name: string
  totalListings: number
  averagePrice: number
  priceRange: { min: number; max: number }
  newVsUsed: { new: number; used: number }
  officialStores: number
  saturationLevel: 'low' | 'medium' | 'high' | 'critical'
  growth: number
  subcategories: Array<{
    id: string
    name: string
    listings: number
    growth: number
  }>
}

interface PriceDistribution {
  range: string
  count: number
  percentage: number
}

export default function PanoramaCategoriaPage() {
  const [categories, setCategories] = useState<CategoryData[]>([])
  const [selectedCategory, setSelectedCategory] = useState<CategoryData | null>(null)
  const [priceDistribution, setPriceDistribution] = useState<PriceDistribution[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('listings')

  useEffect(() => {
    fetchCategoryData()
  }, [])

  const fetchCategoryData = async () => {
    try {
      const response = await fetch('/api/market-research/categories')
      if (response.ok) {
        const data = await response.json()
        setCategories(data.categories)
        if (data.categories.length > 0) {
          setSelectedCategory(data.categories[0])
          fetchPriceDistribution(data.categories[0].id)
        }
      }
    } catch (error) {
      console.error('Erro ao carregar dados de categoria:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchPriceDistribution = async (categoryId: string) => {
    try {
      const response = await fetch(`/api/market-research/categories/${categoryId}/price-distribution`)
      if (response.ok) {
        const data = await response.json()
        setPriceDistribution(data)
      }
    } catch (error) {
      console.error('Erro ao carregar distribuição de preços:', error)
    }
  }

  const handleCategorySelect = (category: CategoryData) => {
    setSelectedCategory(category)
    fetchPriceDistribution(category.id)
  }

  const getSaturationColor = (level: string) => {
    switch (level) {
      case 'low': return 'bg-green-100 text-green-800 border-green-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'critical': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getSaturationLabel = (level: string) => {
    switch (level) {
      case 'low': return 'Baixa Saturação'
      case 'medium': return 'Saturação Média'
      case 'high': return 'Alta Saturação'
      case 'critical': return 'Saturação Crítica'
      default: return 'Indefinido'
    }
  }

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => {
    switch (sortBy) {
      case 'listings': return b.totalListings - a.totalListings
      case 'price': return b.averagePrice - a.averagePrice
      case 'growth': return b.growth - a.growth
      case 'name': return a.name.localeCompare(b.name)
      default: return 0
    }
  })

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Panorama de Categoria</h1>
            <p className="text-gray-600 mt-2">Carregando análise de categorias...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <Card className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-16 bg-gray-200 rounded"></div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-2">
            <Card className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Panorama de Categoria</h1>
          <p className="text-gray-600 mt-2">
            Análise completa de volume, preços e saturação por categoria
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
                placeholder="Buscar categoria..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="listings">Número de anúncios</SelectItem>
                <SelectItem value="price">Preço médio</SelectItem>
                <SelectItem value="growth">Crescimento</SelectItem>
                <SelectItem value="name">Nome</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Categories List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Categorias ({filteredCategories.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-96 overflow-y-auto">
                {filteredCategories.map((category) => (
                  <div
                    key={category.id}
                    className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                      selectedCategory?.id === category.id ? 'bg-blue-50 border-blue-200' : ''
                    }`}
                    onClick={() => handleCategorySelect(category)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-sm">{category.name}</h3>
                      <Badge className={getSaturationColor(category.saturationLevel)}>
                        {getSaturationLabel(category.saturationLevel)}
                      </Badge>
                    </div>
                    
                    <div className="space-y-1 text-xs text-gray-600">
                      <div className="flex justify-between">
                        <span>Anúncios:</span>
                        <span className="font-medium">{category.totalListings.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Preço médio:</span>
                        <span className="font-medium">R$ {category.averagePrice.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Crescimento:</span>
                        <div className="flex items-center gap-1">
                          {category.growth > 0 ? (
                            <TrendingUp className="w-3 h-3 text-green-500" />
                          ) : (
                            <TrendingDown className="w-3 h-3 text-red-500" />
                          )}
                          <span className={`font-medium ${category.growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {category.growth > 0 ? '+' : ''}{category.growth}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Category Details */}
        <div className="lg:col-span-2 space-y-6">
          {selectedCategory && (
            <>
              {/* Overview Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-600">Total Anúncios</p>
                        <p className="text-lg font-bold">{selectedCategory.totalListings.toLocaleString()}</p>
                      </div>
                      <Package className="w-6 h-6 text-blue-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-600">Preço Médio</p>
                        <p className="text-lg font-bold">R$ {selectedCategory.averagePrice.toFixed(2)}</p>
                      </div>
                      <DollarSign className="w-6 h-6 text-green-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-600">Lojas Oficiais</p>
                        <p className="text-lg font-bold">{selectedCategory.officialStores}</p>
                      </div>
                      <Store className="w-6 h-6 text-purple-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-600">Crescimento</p>
                        <p className={`text-lg font-bold ${selectedCategory.growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {selectedCategory.growth > 0 ? '+' : ''}{selectedCategory.growth}%
                        </p>
                      </div>
                      {selectedCategory.growth > 0 ? (
                        <TrendingUp className="w-6 h-6 text-green-500" />
                      ) : (
                        <TrendingDown className="w-6 h-6 text-red-500" />
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* New vs Used */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="w-5 h-5" />
                    Distribuição Novo vs Usado
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Produtos Novos</span>
                        <span className="text-sm text-gray-600">
                          {selectedCategory.newVsUsed.new}% ({Math.round(selectedCategory.totalListings * selectedCategory.newVsUsed.new / 100).toLocaleString()} anúncios)
                        </span>
                      </div>
                      <Progress value={selectedCategory.newVsUsed.new} className="h-2" />
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Produtos Usados</span>
                        <span className="text-sm text-gray-600">
                          {selectedCategory.newVsUsed.used}% ({Math.round(selectedCategory.totalListings * selectedCategory.newVsUsed.used / 100).toLocaleString()} anúncios)
                        </span>
                      </div>
                      <Progress value={selectedCategory.newVsUsed.used} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Price Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Distribuição de Preços
                  </CardTitle>
                  <CardDescription>
                    Faixa: R$ {selectedCategory.priceRange.min.toFixed(2)} - R$ {selectedCategory.priceRange.max.toFixed(2)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {priceDistribution.map((range, index) => (
                      <div key={index}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm font-medium">{range.range}</span>
                          <span className="text-sm text-gray-600">
                            {range.percentage}% ({range.count.toLocaleString()} anúncios)
                          </span>
                        </div>
                        <Progress value={range.percentage} className="h-2" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Subcategories */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="w-5 h-5" />
                    Principais Subcategorias
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {selectedCategory.subcategories.slice(0, 5).map((sub) => (
                      <div key={sub.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <h4 className="font-medium text-sm">{sub.name}</h4>
                          <p className="text-xs text-gray-600">{sub.listings.toLocaleString()} anúncios</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            {sub.growth > 0 ? (
                              <TrendingUp className="w-3 h-3 text-green-500" />
                            ) : (
                              <TrendingDown className="w-3 h-3 text-red-500" />
                            )}
                            <span className={`text-xs font-medium ${sub.growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {sub.growth > 0 ? '+' : ''}{sub.growth}%
                            </span>
                          </div>
                          <Button variant="ghost" size="sm">
                            <ExternalLink className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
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
