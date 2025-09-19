/**
 * Monitoramento & Alertas - Estudo de Mercado
 * Alertas automáticos e relatórios de mudanças no mercado
 */

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { 
  AlertTriangle, 
  Bell, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  DollarSign,
  Package,
  Plus,
  Settings,
  Download,
  Play,
  Pause
} from 'lucide-react'

interface Alert {
  id: string
  name: string
  type: 'price' | 'competitor' | 'trend' | 'inventory' | 'review'
  status: 'active' | 'paused'
  frequency: 'realtime' | 'daily' | 'weekly'
  conditions: string
  lastTriggered: string
  triggerCount: number
}

interface MarketChange {
  id: string
  type: 'price_drop' | 'new_competitor' | 'trend_spike' | 'stock_out'
  title: string
  description: string
  impact: 'high' | 'medium' | 'low'
  timestamp: string
  category: string
  actionRequired: boolean
}

export default function MonitoramentoPage() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [recentChanges, setRecentChanges] = useState<MarketChange[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateAlert, setShowCreateAlert] = useState(false)

  useEffect(() => {
    fetchMonitoringData()
  }, [])

  const fetchMonitoringData = async () => {
    try {
      const [alertsResponse, changesResponse] = await Promise.all([
        fetch('/api/market-research/alerts'),
        fetch('/api/market-research/market-changes')
      ])

      if (alertsResponse.ok) {
        const alertsData = await alertsResponse.json()
        setAlerts(alertsData.alerts)
      }

      if (changesResponse.ok) {
        const changesData = await changesResponse.json()
        setRecentChanges(changesData.changes)
      }
    } catch (error) {
      console.error('Erro ao carregar dados de monitoramento:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleAlert = async (alertId: string) => {
    try {
      const alert = alerts.find(a => a.id === alertId)
      if (!alert) return

      const newStatus = alert.status === 'active' ? 'paused' : 'active'
      
      const response = await fetch(`/api/market-research/alerts/${alertId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      })

      if (response.ok) {
        setAlerts(alerts.map(a => 
          a.id === alertId ? { ...a, status: newStatus } : a
        ))
      }
    } catch (error) {
      console.error('Erro ao alterar status do alerta:', error)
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

  const getChangeIcon = (type: string) => {
    switch (type) {
      case 'price_drop': return <DollarSign className="w-4 h-4 text-green-500" />
      case 'new_competitor': return <Users className="w-4 h-4 text-blue-500" />
      case 'trend_spike': return <TrendingUp className="w-4 h-4 text-purple-500" />
      case 'stock_out': return <Package className="w-4 h-4 text-red-500" />
      default: return <AlertTriangle className="w-4 h-4 text-gray-500" />
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Monitoramento & Alertas</h1>
            <p className="text-gray-600 mt-2">Carregando sistema de monitoramento...</p>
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
          <h1 className="text-3xl font-bold text-gray-900">Monitoramento & Alertas</h1>
          <p className="text-gray-600 mt-2">
            Alertas automáticos e relatórios de mudanças no mercado
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Exportar relatório
          </Button>
          <Button onClick={() => setShowCreateAlert(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Criar alerta
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Alertas Ativos</p>
                <p className="text-2xl font-bold text-green-600">
                  {alerts.filter(a => a.status === 'active').length}
                </p>
              </div>
              <Bell className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Mudanças Hoje</p>
                <p className="text-2xl font-bold text-blue-600">
                  {recentChanges.filter(c => 
                    new Date(c.timestamp).toDateString() === new Date().toDateString()
                  ).length}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Alto Impacto</p>
                <p className="text-2xl font-bold text-red-600">
                  {recentChanges.filter(c => c.impact === 'high').length}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Ação Necessária</p>
                <p className="text-2xl font-bold text-orange-600">
                  {recentChanges.filter(c => c.actionRequired).length}
                </p>
              </div>
              <Settings className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Alertas Configurados ({alerts.length})
            </CardTitle>
            <CardDescription>
              Gerencie seus alertas de monitoramento
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {alerts.map((alert) => (
                <div key={alert.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={alert.status === 'active'}
                        onCheckedChange={() => toggleAlert(alert.id)}
                      />
                      <h4 className="font-medium">{alert.name}</h4>
                    </div>
                    <Badge variant={alert.status === 'active' ? 'default' : 'secondary'}>
                      {alert.status === 'active' ? 'Ativo' : 'Pausado'}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between">
                      <span>Tipo:</span>
                      <span className="font-medium capitalize">{alert.type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Frequência:</span>
                      <span className="font-medium">
                        {alert.frequency === 'realtime' ? 'Tempo real' : 
                         alert.frequency === 'daily' ? 'Diário' : 'Semanal'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Último disparo:</span>
                      <span className="font-medium">{alert.lastTriggered}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total de disparos:</span>
                      <span className="font-medium">{alert.triggerCount}</span>
                    </div>
                  </div>
                  
                  <div className="mt-3 p-2 bg-gray-50 rounded text-xs">
                    <strong>Condições:</strong> {alert.conditions}
                  </div>
                  
                  <div className="flex gap-2 mt-3">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Settings className="w-3 h-3 mr-1" />
                      Editar
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => toggleAlert(alert.id)}
                    >
                      {alert.status === 'active' ? (
                        <>
                          <Pause className="w-3 h-3 mr-1" />
                          Pausar
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3 mr-1" />
                          Ativar
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Market Changes */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Mudanças Recentes ({recentChanges.length})
            </CardTitle>
            <CardDescription>
              Últimas mudanças detectadas no mercado
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {recentChanges.map((change) => (
                <div key={change.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getChangeIcon(change.type)}
                      <h4 className="font-medium text-sm">{change.title}</h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getImpactColor(change.impact)}>
                        {change.impact === 'high' ? 'Alto' : 
                         change.impact === 'medium' ? 'Médio' : 'Baixo'}
                      </Badge>
                      {change.actionRequired && (
                        <Badge variant="destructive" className="text-xs">
                          Ação necessária
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-2">{change.description}</p>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{change.category}</span>
                    <span>{new Date(change.timestamp).toLocaleString()}</span>
                  </div>
                  
                  {change.actionRequired && (
                    <div className="mt-3">
                      <Button size="sm" className="w-full">
                        Ver detalhes e ações
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create Alert Modal */}
      {showCreateAlert && (
        <Card className="fixed inset-0 z-50 m-8 overflow-auto">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Criar Novo Alerta</CardTitle>
              <Button variant="ghost" onClick={() => setShowCreateAlert(false)}>
                ✕
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Nome do Alerta</label>
              <Input placeholder="Ex: Queda de preço em smartphones" />
            </div>
            
            <div>
              <label className="text-sm font-medium">Tipo de Alerta</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="price">Mudança de Preço</SelectItem>
                  <SelectItem value="competitor">Novo Concorrente</SelectItem>
                  <SelectItem value="trend">Tendência de Busca</SelectItem>
                  <SelectItem value="inventory">Estoque</SelectItem>
                  <SelectItem value="review">Avaliações</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium">Frequência</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar frequência" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="realtime">Tempo Real</SelectItem>
                  <SelectItem value="daily">Diário</SelectItem>
                  <SelectItem value="weekly">Semanal</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium">Condições</label>
              <Input placeholder="Ex: Preço diminui mais de 10%" />
            </div>
            
            <div className="flex gap-3">
              <Button className="flex-1">Criar Alerta</Button>
              <Button variant="outline" onClick={() => setShowCreateAlert(false)}>
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-blue-500" />
            Dicas de Monitoramento
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium mb-2">🔔 Configure Alertas Inteligentes</h4>
              <p className="text-gray-600">Use alertas específicos para evitar spam e focar no que realmente importa.</p>
            </div>
            <div>
              <h4 className="font-medium mb-2">⚡ Aja Rapidamente</h4>
              <p className="text-gray-600">Mudanças de mercado podem ser temporárias. Responda rapidamente aos alertas.</p>
            </div>
            <div>
              <h4 className="font-medium mb-2">📊 Analise Tendências</h4>
              <p className="text-gray-600">Observe padrões nas mudanças para identificar oportunidades recorrentes.</p>
            </div>
            <div>
              <h4 className="font-medium mb-2">🎯 Priorize Alto Impacto</h4>
              <p className="text-gray-600">Foque primeiro nas mudanças de alto impacto que requerem ação imediata.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
