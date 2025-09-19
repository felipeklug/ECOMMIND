/**
 * Oportunidades de Mercado - Varredura automática com scoring
 * Sistema inteligente de detecção de oportunidades baseado em regras
 */

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Progress } from '@/components/ui/progress'
import { Checkbox } from '@/components/ui/checkbox'
import { 
  Target, 
  TrendingUp, 
  Users, 
  DollarSign,
  Package,
  Star,
  Search,
  Settings,
  Send,
  Eye,
  Filter
} from 'lucide-react'

interface OpportunityRule {
  id: string
  name: string
  weight: number
  enabled: boolean
}

interface Opportunity {
  id: string
  title: string
  brand: string
  model: string
  capacity: string
  score: number
  potential: 'high' | 'medium' | 'low'
  competition: {
    totalListings: number
    uniqueSellers: number
    officialStores: number
    averagePrice: number
    priceRange: { min: number; max: number }
  }
  ruleScores: Record<string, { score: number; reason: string }>
  reasons: string[]
  suggestedActions: string[]
  sampleItems: Array<{
    id: string
    title: string
    price: number
    seller: string
  }>
}

const DEFAULT_RULES: OpportunityRule[] = [
  { id: 'low_competition', name: 'Baixa concorrência', weight: 25, enabled: true },
  { id: 'low_platinum_presence', name: 'Baixa presença Platinum/Oficial', weight: 20, enabled: true },
  { id: 'price_gap', name: 'Gap de preço atraente', weight: 20, enabled: true },
  { id: 'validated_demand', name: 'Demanda validada (seus dados)', weight: 15, enabled: true },
  { id: 'sales_velocity', name: 'Velocidade de vendas (proxy)', weight: 10, enabled: true },
  { id: 'attribute_coverage', name: 'Atributos mal especificados', weight: 10, enabled: true }
]

export default function OportunidadesMercado() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [rules, setRules] = useState<OpportunityRule[]>(DEFAULT_RULES)
  const [loading, setLoading] = useState(false)
  const [selectedOpportunities, setSelectedOpportunities] = useState<Set<string>>(new Set())
  const [showRulesConfig, setShowRulesConfig] = useState(false)
  
  // Filters
  const [categoryId, setCategoryId] = useState('')
  const [keyword, setKeyword] = useState('')
  const [minScore, setMinScore] = useState(0)
  const [potentialFilter, setPotentialFilter] = useState('all')

  const fetchOpportunities = async () => {
    if (!categoryId && !keyword) {
      alert('Informe uma categoria ou palavra-chave para buscar oportunidades')
      return
    }

    try {
      setLoading(true)
      const params = new URLSearchParams()
      
      if (categoryId) params.append('categoryId', categoryId)
      if (keyword) params.append('keyword', keyword)
      params.append('rules', JSON.stringify(
        rules.reduce((acc, rule) => ({
          ...acc,
          [rule.id]: { enabled: rule.enabled, weight: rule.weight }
        }), {})
      ))

      const response = await fetch(`/api/market-research/market-opportunities?${params.toString()}`)
      
      if (response.ok) {
        const data = await response.json()
        setOpportunities(data.opportunities)
      } else {
        console.error('Erro ao carregar oportunidades')
      }
    } catch (error) {
      console.error('Erro ao carregar oportunidades:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateRule = (ruleId: string, updates: Partial<OpportunityRule>) => {
    setRules(rules.map(rule => 
      rule.id === ruleId ? { ...rule, ...updates } : rule
    ))
  }

  const toggleOpportunitySelection = (opportunityId: string) => {
    const newSelection = new Set(selectedOpportunities)
    if (newSelection.has(opportunityId)) {
      newSelection.delete(opportunityId)
    } else {
      newSelection.add(opportunityId)
    }
    setSelectedOpportunities(newSelection)
  }

  const sendToCRM = async () => {
    if (selectedOpportunities.size === 0) {
      alert('Selecione pelo menos uma oportunidade para enviar ao CRM')
      return
    }

    try {
      const selectedOppData = opportunities.filter(opp =>
        selectedOpportunities.has(opp.id)
      )

      const response = await fetch('/api/product-development/from-opportunity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ opportunities: selectedOppData })
      })

      if (response.ok) {
        const result = await response.json()
        alert(`${result.created} oportunidades enviadas para o CRM com sucesso!`)
        setSelectedOpportunities(new Set())
      } else {
        alert('Erro ao enviar oportunidades para o CRM')
      }
    } catch (error) {
      console.error('Erro ao enviar para CRM:', error)
      alert('Erro ao enviar oportunidades para o CRM')
    }
  }

  const sendToKanban = async () => {
    if (selectedOpportunities.size === 0) {
      alert('Selecione pelo menos uma oportunidade para enviar ao Kanban')
      return
    }

    try {
      const selectedOppData = opportunities.filter(opp =>
        selectedOpportunities.has(opp.id)
      )

      const response = await fetch('/api/kanban/from-opportunity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ opportunities: selectedOppData })
      })

      if (response.ok) {
        const result = await response.json()
        alert(`${result.created} oportunidades enviadas para o Kanban com sucesso!`)
        setSelectedOpportunities(new Set())
      } else {
        alert('Erro ao enviar oportunidades para o Kanban')
      }
    } catch (error) {
      console.error('Erro ao enviar para Kanban:', error)
      alert('Erro ao enviar oportunidades para o Kanban')
    }
  }

  const filteredOpportunities = opportunities.filter(opp => {
    if (minScore > 0 && opp.score < minScore) return false
    if (potentialFilter !== 'all' && opp.potential !== potentialFilter) return false
    return true
  })

  const getPotentialColor = (potential: string) => {
    switch (potential) {
      case 'high': return 'bg-green-100 text-green-800 border-green-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-gray-100 text-gray-800 border-gray-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Oportunidades de Mercado</h1>
          <p className="text-gray-600 mt-2">
            Varredura automática com scoring inteligente para identificar oportunidades
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => setShowRulesConfig(!showRulesConfig)}>
            <Settings className="w-4 h-4 mr-2" />
            Configurar Regras
          </Button>
          {selectedOpportunities.size > 0 && (
            <div className="flex items-center gap-2">
              <Button onClick={sendToCRM} variant="outline">
                <Send className="w-4 h-4 mr-2" />
                Enviar ao CRM ({selectedOpportunities.size})
              </Button>
              <Button onClick={sendToKanban}>
                <Package className="w-4 h-4 mr-2" />
                Enviar ao Kanban ({selectedOpportunities.size})
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Search Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5" />
            Buscar Oportunidades
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Categoria (ID)</label>
              <Input
                placeholder="Ex: MLB1051 (Celulares)"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Palavra-chave</label>
              <Input
                placeholder="Ex: smartphone, notebook"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
          </div>
          
          <Button onClick={fetchOpportunities} disabled={loading} className="w-full">
            <Target className="w-4 h-4 mr-2" />
            {loading ? 'Analisando...' : 'Buscar Oportunidades'}
          </Button>
        </CardContent>
      </Card>

      {/* Rules Configuration */}
      {showRulesConfig && (
        <Card>
          <CardHeader>
            <CardTitle>Configuração de Regras</CardTitle>
            <CardDescription>
              Ajuste os pesos e ative/desative regras para personalizar o scoring
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {rules.map(rule => (
                <div key={rule.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={rule.enabled}
                      onCheckedChange={(enabled) => updateRule(rule.id, { enabled })}
                    />
                    <div>
                      <p className="font-medium">{rule.name}</p>
                      <p className="text-sm text-gray-600">Peso: {rule.weight}%</p>
                    </div>
                  </div>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={rule.weight}
                    onChange={(e) => updateRule(rule.id, { weight: parseInt(e.target.value) || 0 })}
                    className="w-20"
                    disabled={!rule.enabled}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      {opportunities.length > 0 && (
        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            <label className="text-sm font-medium">Filtros:</label>
          </div>
          
          <div className="flex items-center gap-2">
            <label className="text-sm">Score mínimo:</label>
            <Input
              type="number"
              min="0"
              max="100"
              value={minScore}
              onChange={(e) => setMinScore(parseInt(e.target.value) || 0)}
              className="w-20"
            />
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm">Potencial:</label>
            <Select value={potentialFilter} onValueChange={setPotentialFilter}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="high">Alto</SelectItem>
                <SelectItem value="medium">Médio</SelectItem>
                <SelectItem value="low">Baixo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="ml-auto text-sm text-gray-600">
            {filteredOpportunities.length} de {opportunities.length} oportunidades
          </div>
        </div>
      )}

      {/* Opportunities List */}
      <div className="space-y-4">
        {filteredOpportunities.map((opportunity) => (
          <Card key={opportunity.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={selectedOpportunities.has(opportunity.id)}
                    onCheckedChange={() => toggleOpportunitySelection(opportunity.id)}
                  />
                  <div>
                    <h3 className="font-semibold text-lg">{opportunity.title}</h3>
                    <p className="text-sm text-gray-600">
                      {opportunity.brand} • {opportunity.model} • {opportunity.capacity}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">{opportunity.score}</div>
                    <div className="text-xs text-gray-600">Score</div>
                  </div>
                  <Badge className={getPotentialColor(opportunity.potential)}>
                    {opportunity.potential === 'high' ? 'Alto' : 
                     opportunity.potential === 'medium' ? 'Médio' : 'Baixo'} Potencial
                  </Badge>
                </div>
              </div>

              {/* Competition Info */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4 text-sm">
                <div>
                  <p className="text-gray-600">Anúncios</p>
                  <p className="font-semibold">{opportunity.competition.totalListings}</p>
                </div>
                <div>
                  <p className="text-gray-600">Sellers</p>
                  <p className="font-semibold">{opportunity.competition.uniqueSellers}</p>
                </div>
                <div>
                  <p className="text-gray-600">Lojas Oficiais</p>
                  <p className="font-semibold">{opportunity.competition.officialStores}</p>
                </div>
                <div>
                  <p className="text-gray-600">Preço Médio</p>
                  <p className="font-semibold">R$ {opportunity.competition.averagePrice.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-gray-600">Faixa de Preço</p>
                  <p className="font-semibold">
                    R$ {opportunity.competition.priceRange.min.toFixed(0)} - 
                    R$ {opportunity.competition.priceRange.max.toFixed(0)}
                  </p>
                </div>
              </div>

              {/* Rule Scores */}
              <div className="mb-4">
                <h4 className="font-medium mb-2">Pontuação por Regra:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {Object.entries(opportunity.ruleScores).map(([ruleId, data]) => {
                    const rule = rules.find(r => r.id === ruleId)
                    if (!rule?.enabled) return null
                    
                    return (
                      <div key={ruleId} className="flex items-center justify-between text-sm">
                        <span>{rule.name}</span>
                        <div className="flex items-center gap-2">
                          <Progress value={data.score} className="w-16 h-2" />
                          <span className="font-medium w-8">{data.score}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Suggested Actions */}
              <div className="mb-4">
                <h4 className="font-medium mb-2">Ações Sugeridas:</h4>
                <ul className="text-sm space-y-1">
                  {opportunity.suggestedActions.map((action, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-blue-500 mt-1">•</span>
                      {action}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Sample Items */}
              {opportunity.sampleItems.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Exemplos de Anúncios:</h4>
                  <div className="space-y-2">
                    {opportunity.sampleItems.map((item, index) => (
                      <div key={index} className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded">
                        <span className="flex-1 truncate">{item.title}</span>
                        <span className="font-medium">R$ {item.price.toFixed(2)}</span>
                        <span className="text-gray-600 ml-2">{item.seller}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredOpportunities.length === 0 && opportunities.length > 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Filter className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhuma oportunidade encontrada</h3>
            <p className="text-gray-600">
              Ajuste os filtros para ver mais oportunidades.
            </p>
          </CardContent>
        </Card>
      )}

      {opportunities.length === 0 && !loading && (
        <Card>
          <CardContent className="p-8 text-center">
            <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Busque por oportunidades</h3>
            <p className="text-gray-600 mb-4">
              Informe uma categoria ou palavra-chave para começar a análise.
            </p>
            <p className="text-sm text-gray-500">
              O sistema analisará o mercado e identificará oportunidades baseadas nas regras configuradas.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
