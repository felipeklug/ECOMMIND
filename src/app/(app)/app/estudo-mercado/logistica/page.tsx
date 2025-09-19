/**
 * Logística & SLA - Estudo de Mercado
 * Análise de modalidades de envio e SLA de entrega
 */

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  Truck, 
  Clock, 
  MapPin, 
  Package, 
  Star,
  TrendingUp,
  Download
} from 'lucide-react'

interface LogisticsData {
  shippingMethods: Array<{
    method: string
    percentage: number
    averageCost: number
    averageTime: string
    satisfaction: number
  }>
  fastDelivery: {
    percentage: number
    impact: number
    averagePremium: number
  }
  fulfillment: {
    mercadoEnvios: number
    flex: number
    full: number
    standard: number
  }
  regions: Array<{
    region: string
    coverage: number
    averageTime: string
    cost: number
  }>
}

export default function LogisticaPage() {
  const [data, setData] = useState<LogisticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLogisticsData()
  }, [])

  const fetchLogisticsData = async () => {
    try {
      const response = await fetch('/api/market-research/logistics')
      if (response.ok) {
        const logisticsData = await response.json()
        setData(logisticsData)
      }
    } catch (error) {
      console.error('Erro ao carregar dados de logística:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Logística & SLA</h1>
            <p className="text-gray-600 mt-2">Carregando análise de logística...</p>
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
          <h1 className="text-3xl font-bold text-gray-900">Logística & SLA</h1>
          <p className="text-gray-600 mt-2">
            Análise de modalidades de envio e SLA de entrega
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            <Truck className="w-3 h-3 mr-1" />
            Dados atualizados
          </Badge>
        </div>
      </div>

      {data && (
        <>
          {/* Fast Delivery Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-600">Entrega Rápida</p>
                    <p className="text-2xl font-bold text-green-600">{data.fastDelivery.percentage}%</p>
                    <p className="text-xs text-gray-500">dos anúncios</p>
                  </div>
                  <Clock className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-600">Impacto na Conversão</p>
                    <p className="text-2xl font-bold text-blue-600">+{data.fastDelivery.impact}%</p>
                    <p className="text-xs text-gray-500">vs entrega padrão</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-600">Premium Médio</p>
                    <p className="text-2xl font-bold text-orange-600">+{data.fastDelivery.averagePremium}%</p>
                    <p className="text-xs text-gray-500">no preço</p>
                  </div>
                  <Package className="w-8 h-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Shipping Methods */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="w-5 h-5" />
                Modalidades de Envio
              </CardTitle>
              <CardDescription>
                Distribuição e performance das diferentes modalidades
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.shippingMethods.map((method, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">{method.method}</h4>
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span className="text-sm font-medium">{method.satisfaction}/5</span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Participação</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Progress value={method.percentage} className="flex-1 h-2" />
                          <span className="font-medium">{method.percentage}%</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-gray-600">Custo Médio</p>
                        <p className="font-medium mt-1">R$ {method.averageCost.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Tempo Médio</p>
                        <p className="font-medium mt-1">{method.averageTime}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Satisfação</p>
                        <p className="font-medium mt-1">{method.satisfaction}/5</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Fulfillment Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                Distribuição por Fulfillment
              </CardTitle>
              <CardDescription>
                Tipos de fulfillment utilizados pelos sellers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{data.fulfillment.mercadoEnvios}%</div>
                  <div className="text-sm text-gray-600">Mercado Envios</div>
                  <Progress value={data.fulfillment.mercadoEnvios} className="mt-2 h-2" />
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{data.fulfillment.flex}%</div>
                  <div className="text-sm text-gray-600">Flex</div>
                  <Progress value={data.fulfillment.flex} className="mt-2 h-2" />
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{data.fulfillment.full}%</div>
                  <div className="text-sm text-gray-600">Full</div>
                  <Progress value={data.fulfillment.full} className="mt-2 h-2" />
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-600">{data.fulfillment.standard}%</div>
                  <div className="text-sm text-gray-600">Padrão</div>
                  <Progress value={data.fulfillment.standard} className="mt-2 h-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Regional Coverage */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Cobertura Regional
              </CardTitle>
              <CardDescription>
                Performance de entrega por região
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.regions.map((region, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <MapPin className="w-4 h-4 text-gray-500" />
                      <span className="font-medium">{region.region}</span>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <div className="text-center">
                        <div className="font-medium">{region.coverage}%</div>
                        <div className="text-gray-600">Cobertura</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium">{region.averageTime}</div>
                        <div className="text-gray-600">Tempo médio</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium">R$ {region.cost.toFixed(2)}</div>
                        <div className="text-gray-600">Custo médio</div>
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
                <TrendingUp className="w-5 h-5 text-blue-500" />
                Recomendações Estratégicas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <h4 className="font-medium mb-2">🚀 Entrega Rápida</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• Considere oferecer entrega rápida para aumentar conversão</li>
                    <li>• Avalie o impacto do premium no preço final</li>
                    <li>• Monitore a satisfação do cliente</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">📦 Fulfillment</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• Mercado Envios oferece melhor experiência</li>
                    <li>• Flex pode reduzir custos operacionais</li>
                    <li>• Full garante maior velocidade de entrega</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">🗺️ Cobertura</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• Foque nas regiões com melhor cobertura</li>
                    <li>• Considere parcerias regionais</li>
                    <li>• Otimize custos por região</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">⭐ Satisfação</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• Monitore métricas de satisfação</li>
                    <li>• Invista em modalidades bem avaliadas</li>
                    <li>• Comunique prazos claramente</li>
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
