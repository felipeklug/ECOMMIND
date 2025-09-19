'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, ExternalLink, CheckCircle, AlertCircle, Settings, RefreshCw } from 'lucide-react'
import Link from 'next/link'

interface Integration {
  id: string
  name: string
  description: string
  status: 'connected' | 'disconnected' | 'error'
  icon: string
  color: string
  last_sync?: string
  error_message?: string
  setup_url: string
}

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<Integration[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkIntegrationsStatus()
  }, [])

  const checkIntegrationsStatus = async () => {
    setLoading(true)
    try {
      // Verificar status de cada integração
      const [mlStatus, blingStatus] = await Promise.all([
        fetch('/api/meli/status').then(r => r.json()),
        fetch('/api/integrations/bling/status').then(r => r.json())
      ])

      const integrationsData: Integration[] = [
        {
          id: 'mercado-livre',
          name: 'Mercado Livre',
          description: 'Marketplace líder na América Latina',
          status: mlStatus.connected ? 'connected' : 'disconnected',
          icon: 'ML',
          color: 'bg-yellow-100 text-yellow-600',
          last_sync: mlStatus.lastSync,
          setup_url: '/app/integrations/mercado-livre'
        },
        {
          id: 'bling',
          name: 'Bling ERP',
          description: 'Sistema completo de gestão empresarial com controle de estoque, vendas e financeiro',
          status: blingStatus.connected ? 'connected' : 'disconnected',
          icon: 'BL',
          color: 'bg-blue-100 text-blue-600',
          last_sync: blingStatus.lastSync,
          setup_url: '/app/integrations/bling'
        },
        {
          id: 'shopee',
          name: 'Shopee',
          description: 'Marketplace em crescimento',
          status: 'disconnected',
          icon: 'SP',
          color: 'bg-orange-100 text-orange-600',
          setup_url: '/app/integrations/shopee'
        },
        {
          id: 'amazon',
          name: 'Amazon',
          description: 'Marketplace global',
          status: 'disconnected',
          icon: 'AM',
          color: 'bg-gray-100 text-gray-600',
          setup_url: '/app/integrations/amazon'
        }
      ]

      setIntegrations(integrationsData)
    } catch (error) {
      console.error('Erro ao verificar integrações:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'connected':
        return <Badge className="bg-green-100 text-green-800">Conectado</Badge>
      case 'error':
        return <Badge variant="destructive">Erro</Badge>
      default:
        return <Badge variant="outline">Desconectado</Badge>
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />
      default:
        return <AlertCircle className="w-4 h-4 text-gray-400" />
    }
  }

  const connectedCount = integrations.filter(i => i.status === 'connected').length

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Verificando integrações...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Integrações</h1>
          <p className="text-muted-foreground">
            Conecte suas contas de marketplace e sistemas de gestão
          </p>
        </div>
        <Button variant="outline" onClick={checkIntegrationsStatus}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Atualizar Status
        </Button>
      </div>

      {/* Status geral */}
      <Alert>
        <Settings className="h-4 w-4" />
        <AlertDescription>
          {connectedCount > 0 ? (
            <span>
              <strong>{connectedCount}</strong> de <strong>{integrations.length}</strong> integrações conectadas.
              {connectedCount < integrations.length && ' Configure as demais para obter dados completos.'}
            </span>
          ) : (
            <span>
              Nenhuma integração conectada. Conecte pelo menos uma para começar a usar o ECOMMIND.
            </span>
          )}
        </AlertDescription>
      </Alert>

      {/* Lista de integrações */}
      <div className="grid gap-4">
        {integrations.map((integration) => (
          <Card key={integration.id} className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${integration.color}`}>
                  <span className="font-bold text-sm">{integration.icon}</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{integration.name}</h3>
                  <p className="text-sm text-muted-foreground">{integration.description}</p>
                  <div className="flex items-center space-x-2 mt-2">
                    {getStatusIcon(integration.status)}
                    {getStatusBadge(integration.status)}
                    {integration.last_sync && (
                      <span className="text-xs text-muted-foreground">
                        Última sync: {new Date(integration.last_sync).toLocaleString('pt-BR')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex space-x-2">
                <Link href={integration.setup_url}>
                  <Button variant={integration.status === 'connected' ? 'outline' : 'default'}>
                    {integration.status === 'connected' ? (
                      <>
                        <Settings className="w-4 h-4 mr-2" />
                        Configurar
                      </>
                    ) : (
                      <>
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Conectar
                      </>
                    )}
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Próximas integrações */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Próximas Integrações</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 border rounded-lg">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-2">
              <span className="text-purple-600 font-bold text-sm">WA</span>
            </div>
            <p className="font-medium">WhatsApp Business</p>
            <p className="text-xs text-muted-foreground">Em breve</p>
          </div>
          <div className="text-center p-4 border rounded-lg">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
              <span className="text-blue-600 font-bold text-sm">FB</span>
            </div>
            <p className="font-medium">Facebook Marketplace</p>
            <p className="text-xs text-muted-foreground">Em breve</p>
          </div>
          <div className="text-center p-4 border rounded-lg">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center mx-auto mb-2">
              <span className="text-red-600 font-bold text-sm">YT</span>
            </div>
            <p className="font-medium">YouTube Shopping</p>
            <p className="text-xs text-muted-foreground">Em breve</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
