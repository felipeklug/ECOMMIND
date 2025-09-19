/**
 * Voz do Cliente - Estudo de Mercado
 * Análise de perguntas frequentes e dores do cliente
 */

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  MessageCircle, 
  Search, 
  TrendingUp, 
  AlertCircle,
  Hash,
  Download,
  Eye,
  Filter
} from 'lucide-react'

interface CustomerInsights {
  totalQuestions: number
  responseRate: number
  averageResponseTime: string
  topTopics: Array<{
    topic: string
    count: number
    sentiment: 'positive' | 'neutral' | 'negative'
    growth: number
  }>
  frequentQuestions: Array<{
    question: string
    frequency: number
    category: string
    suggestedAnswer: string
  }>
  painPoints: Array<{
    issue: string
    frequency: number
    impact: 'high' | 'medium' | 'low'
    suggestions: string[]
  }>
}

export default function VozClientePage() {
  const [insights, setInsights] = useState<CustomerInsights | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null)

  useEffect(() => {
    fetchCustomerInsights()
  }, [])

  const fetchCustomerInsights = async () => {
    try {
      const response = await fetch('/api/market-research/customer-voice')
      if (response.ok) {
        const data = await response.json()
        setInsights(data)
      }
    } catch (error) {
      console.error('Erro ao carregar insights do cliente:', error)
    } finally {
      setLoading(false)
    }
  }

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'bg-green-100 text-green-800 border-green-200'
      case 'negative': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const filteredQuestions = insights?.frequentQuestions.filter(q =>
    q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.category.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Voz do Cliente</h1>
            <p className="text-gray-600 mt-2">Carregando análise da voz do cliente...</p>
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
          <h1 className="text-3xl font-bold text-gray-900">Voz do Cliente</h1>
          <p className="text-gray-600 mt-2">
            Análise de perguntas frequentes e dores do cliente
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Exportar insights
          </Button>
        </div>
      </div>

      {insights && (
        <>
          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-600">Total Perguntas</p>
                    <p className="text-2xl font-bold">{insights.totalQuestions.toLocaleString()}</p>
                  </div>
                  <MessageCircle className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-600">Taxa de Resposta</p>
                    <p className="text-2xl font-bold text-green-600">{insights.responseRate}%</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-600">Tempo Médio</p>
                    <p className="text-2xl font-bold text-orange-600">{insights.averageResponseTime}</p>
                  </div>
                  <AlertCircle className="w-8 h-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-600">Tópicos</p>
                    <p className="text-2xl font-bold text-purple-600">{insights.topTopics.length}</p>
                  </div>
                  <Hash className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Top Topics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Hash className="w-5 h-5" />
                Principais Tópicos
              </CardTitle>
              <CardDescription>
                Temas mais discutidos nas perguntas dos clientes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {insights.topTopics.map((topic, index) => (
                  <div
                    key={index}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedTopic === topic.topic ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedTopic(topic.topic)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{topic.topic}</h4>
                      <Badge className={getSentimentColor(topic.sentiment)}>
                        {topic.sentiment === 'positive' ? 'Positivo' : 
                         topic.sentiment === 'negative' ? 'Negativo' : 'Neutro'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">{topic.count.toLocaleString()} perguntas</span>
                      <div className="flex items-center gap-1">
                        {topic.growth > 0 ? (
                          <TrendingUp className="w-3 h-3 text-green-500" />
                        ) : (
                          <TrendingUp className="w-3 h-3 text-red-500 rotate-180" />
                        )}
                        <span className={`text-xs font-medium ${topic.growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {topic.growth > 0 ? '+' : ''}{topic.growth}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Frequent Questions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5" />
                Perguntas Frequentes
              </CardTitle>
              <CardDescription>
                Perguntas mais comuns dos clientes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <Input
                  placeholder="Buscar pergunta ou categoria..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
              
              <div className="space-y-4">
                {filteredQuestions.slice(0, 10).map((faq, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{faq.question}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {faq.category}
                          </Badge>
                          <span className="text-xs text-gray-600">
                            {faq.frequency} vezes perguntada
                          </span>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <div className="mt-3 p-3 bg-gray-50 rounded text-sm">
                      <p className="font-medium text-gray-700 mb-1">Resposta sugerida:</p>
                      <p className="text-gray-600">{faq.suggestedAnswer}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Pain Points */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Principais Dores dos Clientes
              </CardTitle>
              <CardDescription>
                Problemas e preocupações mais frequentes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {insights.painPoints.map((pain, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">{pain.issue}</h4>
                      <div className="flex items-center gap-2">
                        <Badge className={getImpactColor(pain.impact)}>
                          {pain.impact === 'high' ? 'Alto' : 
                           pain.impact === 'medium' ? 'Médio' : 'Baixo'} Impacto
                        </Badge>
                        <span className="text-sm text-gray-600">
                          {pain.frequency} ocorrências
                        </span>
                      </div>
                    </div>
                    
                    <div>
                      <h5 className="text-sm font-medium mb-2">Sugestões de melhoria:</h5>
                      <ul className="space-y-1">
                        {pain.suggestions.map((suggestion, idx) => (
                          <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                            <span className="text-blue-500 mt-1">•</span>
                            {suggestion}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Action Items */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-500" />
                Ações Recomendadas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <h4 className="font-medium mb-2">📝 Melhore Descrições</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• Inclua informações sobre dúvidas frequentes</li>
                    <li>• Detalhe especificações técnicas</li>
                    <li>• Adicione guias de uso e instalação</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">⚡ Responda Rapidamente</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• Mantenha tempo de resposta baixo</li>
                    <li>• Use respostas automáticas para FAQs</li>
                    <li>• Monitore perguntas não respondidas</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">🎯 Foque nos Pain Points</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• Priorize problemas de alto impacto</li>
                    <li>• Implemente melhorias sugeridas</li>
                    <li>• Monitore redução de reclamações</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">📊 Monitore Tendências</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• Acompanhe novos tópicos emergentes</li>
                    <li>• Identifique mudanças no sentimento</li>
                    <li>• Ajuste estratégias conforme feedback</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
