/**
 * Qualidade de Anúncio - Estudo de Mercado
 * Benchmarking de qualidade e sugestões de melhoria
 */

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { 
  Star, 
  Image, 
  Video, 
  FileText, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  Download,
  Eye
} from 'lucide-react'

interface QualityMetrics {
  category: string
  averageScore: number
  benchmarks: {
    photos: { average: number; recommended: number }
    videos: { percentage: number; impact: number }
    variations: { percentage: number; impact: number }
    descriptions: { averageLength: number; recommended: number }
    attributes: { completeness: number; recommended: number }
  }
  checklist: Array<{
    item: string
    importance: 'high' | 'medium' | 'low'
    compliance: number
    impact: string
  }>
}

export default function QualidadeAnuncioPage() {
  const [metrics, setMetrics] = useState<QualityMetrics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchQualityMetrics()
  }, [])

  const fetchQualityMetrics = async () => {
    try {
      const response = await fetch('/api/market-research/ad-quality')
      if (response.ok) {
        const data = await response.json()
        setMetrics(data)
      }
    } catch (error) {
      console.error('Erro ao carregar métricas de qualidade:', error)
    } finally {
      setLoading(false)
    }
  }

  const getImportanceColor = (level: string) => {
    switch (level) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getComplianceIcon = (compliance: number) => {
    if (compliance >= 80) return <CheckCircle className="w-4 h-4 text-green-500" />
    if (compliance >= 60) return <AlertCircle className="w-4 h-4 text-yellow-500" />
    return <XCircle className="w-4 h-4 text-red-500" />
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Qualidade de Anúncio</h1>
            <p className="text-gray-600 mt-2">Carregando análise de qualidade...</p>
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
          <h1 className="text-3xl font-bold text-gray-900">Qualidade de Anúncio</h1>
          <p className="text-gray-600 mt-2">
            Benchmarking de qualidade e sugestões de melhoria
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Exportar checklist
          </Button>
        </div>
      </div>

      {metrics && (
        <>
          {/* Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500" />
                Score Geral de Qualidade
              </CardTitle>
              <CardDescription>
                Categoria: {metrics.category}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="text-4xl font-bold text-blue-600">
                  {metrics.averageScore}/10
                </div>
                <div className="flex-1">
                  <Progress value={metrics.averageScore * 10} className="h-3" />
                  <p className="text-sm text-gray-600 mt-1">
                    Score médio dos anúncios na categoria
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Benchmarks */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Image className="w-5 h-5" />
                  Fotos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Média atual:</span>
                    <span className="font-medium">{metrics.benchmarks.photos.average} fotos</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Recomendado:</span>
                    <span className="font-medium text-green-600">{metrics.benchmarks.photos.recommended}+ fotos</span>
                  </div>
                  <Progress 
                    value={(metrics.benchmarks.photos.average / metrics.benchmarks.photos.recommended) * 100} 
                    className="h-2" 
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Video className="w-5 h-5" />
                  Vídeos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Com vídeo:</span>
                    <span className="font-medium">{metrics.benchmarks.videos.percentage}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Impacto no CTR:</span>
                    <span className="font-medium text-green-600">+{metrics.benchmarks.videos.impact}%</span>
                  </div>
                  <Progress value={metrics.benchmarks.videos.percentage} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileText className="w-5 h-5" />
                  Descrições
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Tamanho médio:</span>
                    <span className="font-medium">{metrics.benchmarks.descriptions.averageLength} chars</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Recomendado:</span>
                    <span className="font-medium text-green-600">{metrics.benchmarks.descriptions.recommended}+ chars</span>
                  </div>
                  <Progress 
                    value={(metrics.benchmarks.descriptions.averageLength / metrics.benchmarks.descriptions.recommended) * 100} 
                    className="h-2" 
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quality Checklist */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Checklist de Qualidade
              </CardTitle>
              <CardDescription>
                Itens essenciais para um anúncio de alta qualidade
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {metrics.checklist.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getComplianceIcon(item.compliance)}
                      <div>
                        <h4 className="font-medium">{item.item}</h4>
                        <p className="text-sm text-gray-600">{item.impact}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={getImportanceColor(item.importance)}>
                        {item.importance === 'high' ? 'Alta' : 
                         item.importance === 'medium' ? 'Média' : 'Baixa'} Importância
                      </Badge>
                      <div className="text-right">
                        <div className="font-medium">{item.compliance}%</div>
                        <div className="text-xs text-gray-600">Conformidade</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-blue-500" />
                Recomendações de Melhoria
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <h4 className="font-medium mb-2">📸 Fotos de Qualidade</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• Use pelo menos {metrics.benchmarks.photos.recommended} fotos por anúncio</li>
                    <li>• Inclua fotos de diferentes ângulos</li>
                    <li>• Mostre o produto em uso</li>
                    <li>• Use fundo neutro e boa iluminação</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">🎥 Conteúdo em Vídeo</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• Adicione vídeos para aumentar conversão</li>
                    <li>• Mostre o produto funcionando</li>
                    <li>• Mantenha vídeos entre 15-30 segundos</li>
                    <li>• Use boa qualidade de áudio</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">📝 Descrições Completas</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• Escreva pelo menos {metrics.benchmarks.descriptions.recommended} caracteres</li>
                    <li>• Inclua especificações técnicas</li>
                    <li>• Destaque benefícios principais</li>
                    <li>• Use formatação clara</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">🏷️ Atributos e Variações</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• Preencha todos os atributos obrigatórios</li>
                    <li>• Crie variações para cores/tamanhos</li>
                    <li>• Use títulos descritivos</li>
                    <li>• Mantenha informações atualizadas</li>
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
