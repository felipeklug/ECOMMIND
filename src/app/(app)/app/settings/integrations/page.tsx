'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Link, CheckCircle, AlertCircle, ExternalLink, Settings, Zap } from 'lucide-react'

interface Integration {
  id: string
  name: string
  description: string
  status: 'connected' | 'disconnected' | 'error'
  lastSync?: string
  icon: string
  color: string
  features: string[]
}

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: 'mercado-livre',
      name: 'Mercado Livre',
      description: 'Sincronize produtos, pedidos e estoque com o Mercado Livre',
      status: 'connected',
      lastSync: '2 min atrás',
      icon: 'ML',
      color: 'bg-blue-500',
      features: ['Produtos', 'Pedidos', 'Estoque', 'Preços']
    },
    {
      id: 'shopee',
      name: 'Shopee',
      description: 'Gerencie sua loja Shopee diretamente do ECOMMIND',
      status: 'connected',
      lastSync: '15 min atrás',
      icon: 'SP',
      color: 'bg-orange-500',
      features: ['Produtos', 'Pedidos', 'Estoque', 'Promoções']
    },
    {
      id: 'amazon',
      name: 'Amazon',
      description: 'Integração com Amazon Seller Central via SP-API',
      status: 'disconnected',
      icon: 'AM',
      color: 'bg-gray-500',
      features: ['FBA', 'Pedidos', 'Inventário', 'Relatórios']
    },
    {
      id: 'bling',
      name: 'Bling ERP',
      description: 'Sistema ERP para gestão completa do negócio',
      status: 'connected',
      lastSync: '5 min atrás',
      icon: 'BL',
      color: 'bg-green-500',
      features: ['Produtos', 'Clientes', 'Financeiro', 'Estoque']
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp Business',
      description: 'Atendimento automatizado via WhatsApp',
      status: 'connected',
      lastSync: '1 min atrás',
      icon: 'WA',
      color: 'bg-green-600',
      features: ['Mensagens', 'Chatbot', 'Notificações', 'Suporte']
    }
  ])

  const [connecting, setConnecting] = useState<string | null>(null)

  const handleConnect = async (integrationId: string) => {
    setConnecting(integrationId)
    
    try {
      switch (integrationId) {
        case 'mercado-livre':
          const mlResponse = await fetch('/api/integrations/mercado-livre/auth')
          const mlData = await mlResponse.json()
          if (mlData.success) {
            window.open(mlData.authUrl, '_blank', 'width=600,height=700')
          }
          break
          
        case 'shopee':
          const shopeeResponse = await fetch('/api/integrations/shopee/auth')
          const shopeeData = await shopeeResponse.json()
          if (shopeeData.success) {
            window.open(shopeeData.authUrl, '_blank', 'width=600,height=700')
          }
          break
          
        case 'amazon':
          // Amazon requires manual configuration
          alert('Amazon SP-API requer configuração manual. Consulte a documentação.')
          break
          
        default:
          alert('Integração em desenvolvimento')
      }
    } catch (error) {
      console.error('Error connecting integration:', error)
      alert('Erro ao conectar integração')
    } finally {
      setConnecting(null)
    }
  }

  const handleDisconnect = async (integrationId: string) => {
    if (confirm('Tem certeza que deseja desconectar esta integração?')) {
      // TODO: Implementar desconexão
      setIntegrations(prev => 
        prev.map(integration => 
          integration.id === integrationId 
            ? { ...integration, status: 'disconnected' as const, lastSync: undefined }
            : integration
        )
      )
    }
  }

  const handleSync = async (integrationId: string) => {
    // TODO: Implementar sincronização manual
    alert('Sincronização iniciada')
  }

  const getStatusIcon = (status: Integration['status']) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />
      default:
        return <AlertCircle className="w-5 h-5 text-gray-400" />
    }
  }

  const getStatusBadge = (status: Integration['status']) => {
    switch (status) {
      case 'connected':
        return <Badge variant="default">Conectado</Badge>
      case 'error':
        return <Badge variant="destructive">Erro</Badge>
      default:
        return <Badge variant="outline">Desconectado</Badge>
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Integrações</h1>
          <p className="text-gray-600">Conecte suas contas e automatize seus processos</p>
        </div>
        <Button variant="outline" size="sm">
          <Zap className="w-4 h-4 mr-2" />
          Sincronizar Tudo
        </Button>
      </div>

      {/* Integration Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">4</p>
                <p className="text-sm text-gray-600">Conectadas</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">1</p>
                <p className="text-sm text-gray-600">Pendente</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">2 min</p>
                <p className="text-sm text-gray-600">Última sync</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Available Integrations */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Integrações Disponíveis</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {integrations.map((integration) => (
            <Card key={integration.id} className="relative">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 ${integration.color} rounded-lg flex items-center justify-center text-white font-bold`}>
                      {integration.icon}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{integration.name}</CardTitle>
                      <CardDescription>{integration.description}</CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(integration.status)}
                    {getStatusBadge(integration.status)}
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  {/* Features */}
                  <div>
                    <p className="text-sm font-medium mb-2">Recursos:</p>
                    <div className="flex flex-wrap gap-2">
                      {integration.features.map((feature) => (
                        <Badge key={feature} variant="secondary" className="text-xs">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Last Sync */}
                  {integration.lastSync && (
                    <p className="text-sm text-gray-600">
                      Última sincronização: {integration.lastSync}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    {integration.status === 'connected' ? (
                      <>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleSync(integration.id)}
                        >
                          <Zap className="w-4 h-4 mr-2" />
                          Sincronizar
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleDisconnect(integration.id)}
                        >
                          <Settings className="w-4 h-4 mr-2" />
                          Configurar
                        </Button>
                      </>
                    ) : (
                      <Button 
                        size="sm"
                        onClick={() => handleConnect(integration.id)}
                        disabled={connecting === integration.id}
                      >
                        <Link className="w-4 h-4 mr-2" />
                        {connecting === integration.id ? 'Conectando...' : 'Conectar'}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Documentation */}
      <Card>
        <CardHeader>
          <CardTitle>Documentação das APIs</CardTitle>
          <CardDescription>Links para documentação oficial das integrações</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium">Mercado Livre API</p>
                <p className="text-sm text-gray-600">Documentação oficial</p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <a href="https://developers.mercadolivre.com.br/api-docs-pt-br" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4" />
                </a>
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium">Shopee Open Platform</p>
                <p className="text-sm text-gray-600">Developer guide</p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <a href="https://open.shopee.com/developer-guide" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4" />
                </a>
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium">Amazon SP-API</p>
                <p className="text-sm text-gray-600">Selling Partner API</p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <a href="https://developer-docs.amazon.com/sp-api" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4" />
                </a>
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium">Bling API</p>
                <p className="text-sm text-gray-600">Referência completa v3</p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <a href="https://developer.bling.com.br/referencia" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4" />
                </a>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Help */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <strong>Precisa de ajuda?</strong> Consulte nossa documentação ou entre em contato com o suporte para configurar suas integrações.
        </AlertDescription>
      </Alert>
    </div>
  )
}
