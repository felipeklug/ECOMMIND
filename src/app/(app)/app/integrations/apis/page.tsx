'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, Code, ExternalLink, CheckCircle, AlertCircle, RefreshCw, Database, Zap } from 'lucide-react'
import Link from 'next/link'

interface APIConnection {
  id: string
  name: string
  description: string
  status: 'connected' | 'disconnected' | 'error'
  version: string
  lastSync?: string
  endpoints: number
  requests: number
  documentation: string
}

export default function APIsPage() {
  const [apis] = useState<APIConnection[]>([
    {
      id: 'bling-api',
      name: 'Bling ERP API',
      description: 'API oficial do Bling para sincronização de dados',
      status: 'connected',
      version: 'v3',
      lastSync: '2 min atrás',
      endpoints: 12,
      requests: 1247,
      documentation: 'https://developer.bling.com.br/aplicativos'
    },
    {
      id: 'mercado-livre-api',
      name: 'Mercado Livre API',
      description: 'API do Mercado Livre para gestão de vendas',
      status: 'connected',
      version: 'v2',
      lastSync: '5 min atrás',
      endpoints: 8,
      requests: 892,
      documentation: 'https://developers.mercadolivre.com.br/'
    },
    {
      id: 'shopee-api',
      name: 'Shopee Open Platform',
      description: 'API da Shopee para integração de loja',
      status: 'connected',
      version: 'v2.0',
      lastSync: '3 min atrás',
      endpoints: 6,
      requests: 634,
      documentation: 'https://open.shopee.com/documents'
    },
    {
      id: 'amazon-api',
      name: 'Amazon SP-API',
      description: 'Selling Partner API da Amazon',
      status: 'disconnected',
      version: 'v0',
      endpoints: 0,
      requests: 0,
      documentation: 'https://developer-docs.amazon.com/sp-api/'
    },
    {
      id: 'whatsapp-api',
      name: 'WhatsApp Business API',
      description: 'API oficial do WhatsApp Business',
      status: 'error',
      version: 'v17.0',
      endpoints: 4,
      requests: 156,
      documentation: 'https://developers.facebook.com/docs/whatsapp'
    }
  ])

  const handleSync = (apiId: string) => {
    console.log(`Sincronizando ${apiId}...`)
  }

  const handleConnect = (apiId: string) => {
    console.log(`Conectando ${apiId}...`)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'default'
      case 'disconnected': return 'secondary'
      case 'error': return 'destructive'
      default: return 'outline'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'connected': return 'Conectado'
      case 'disconnected': return 'Desconectado'
      case 'error': return 'Erro'
      default: return 'Desconhecido'
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/app/settings/integrations">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">APIs e Integrações</h1>
          <p className="text-gray-600">Gerencie conexões com APIs externas</p>
        </div>
      </div>

      {/* API Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Code className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{apis.length}</p>
                <p className="text-sm text-gray-600">APIs Configuradas</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{apis.filter(api => api.status === 'connected').length}</p>
                <p className="text-sm text-gray-600">Conectadas</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Database className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">{apis.reduce((sum, api) => sum + api.requests, 0)}</p>
                <p className="text-sm text-gray-600">Requisições Hoje</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Zap className="w-8 h-8 text-orange-600" />
              <div>
                <p className="text-2xl font-bold">{apis.reduce((sum, api) => sum + api.endpoints, 0)}</p>
                <p className="text-sm text-gray-600">Endpoints Ativos</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* APIs List */}
      <div className="space-y-4">
        {apis.map((api) => (
          <Card key={api.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Code className="w-5 h-5" />
                    {api.name}
                  </CardTitle>
                  <CardDescription>{api.description}</CardDescription>
                </div>
                <Badge variant={getStatusColor(api.status)}>
                  {getStatusText(api.status)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* API Info */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Versão</p>
                      <p className="font-medium">{api.version}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Endpoints</p>
                      <p className="font-medium">{api.endpoints}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Requisições</p>
                      <p className="font-medium">{api.requests}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Última Sync</p>
                      <p className="font-medium">{api.lastSync || 'Nunca'}</p>
                    </div>
                  </div>

                  {api.status === 'error' && (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        Erro na conexão. Verifique as credenciais e tente novamente.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>

                {/* Actions */}
                <div className="lg:col-span-2 space-y-3">
                  <div className="flex gap-2">
                    {api.status === 'connected' ? (
                      <>
                        <Button 
                          onClick={() => handleSync(api.id)} 
                          variant="outline" 
                          size="sm"
                          className="flex-1"
                        >
                          <RefreshCw className="w-4 h-4 mr-2" />
                          Sincronizar
                        </Button>
                        <Button variant="destructive" size="sm">
                          Desconectar
                        </Button>
                      </>
                    ) : (
                      <Button 
                        onClick={() => handleConnect(api.id)} 
                        className="flex-1"
                        size="sm"
                      >
                        Conectar
                      </Button>
                    )}
                  </div>

                  <Button variant="outline" size="sm" className="w-full" asChild>
                    <a href={api.documentation} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Documentação
                    </a>
                  </Button>

                  <Button variant="outline" size="sm" className="w-full">
                    <Code className="w-4 h-4 mr-2" />
                    Configurar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* API Documentation Links */}
      <Card>
        <CardHeader>
          <CardTitle>Documentação das APIs</CardTitle>
          <CardDescription>Links úteis para desenvolvimento e integração</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">🔗 Bling ERP</h4>
              <p className="text-sm text-gray-600 mb-3">
                API completa para gestão de produtos, pedidos e estoque
              </p>
              <Button variant="outline" size="sm" asChild>
                <a href="https://developer.bling.com.br/aplicativos" target="_blank">
                  Ver Docs
                </a>
              </Button>
            </div>

            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">🛒 Mercado Livre</h4>
              <p className="text-sm text-gray-600 mb-3">
                API para vendas, anúncios e gestão de loja
              </p>
              <Button variant="outline" size="sm" asChild>
                <a href="https://developers.mercadolivre.com.br/" target="_blank">
                  Ver Docs
                </a>
              </Button>
            </div>

            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">🛍️ Shopee</h4>
              <p className="text-sm text-gray-600 mb-3">
                Open Platform para integração completa
              </p>
              <Button variant="outline" size="sm" asChild>
                <a href="https://open.shopee.com/documents" target="_blank">
                  Ver Docs
                </a>
              </Button>
            </div>

            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">📦 Amazon</h4>
              <p className="text-sm text-gray-600 mb-3">
                Selling Partner API para vendedores
              </p>
              <Button variant="outline" size="sm" asChild>
                <a href="https://developer-docs.amazon.com/sp-api/" target="_blank">
                  Ver Docs
                </a>
              </Button>
            </div>

            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">💬 WhatsApp</h4>
              <p className="text-sm text-gray-600 mb-3">
                Business API para atendimento automatizado
              </p>
              <Button variant="outline" size="sm" asChild>
                <a href="https://developers.facebook.com/docs/whatsapp" target="_blank">
                  Ver Docs
                </a>
              </Button>
            </div>

            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">🔧 Webhooks</h4>
              <p className="text-sm text-gray-600 mb-3">
                Configure webhooks para eventos em tempo real
              </p>
              <Button variant="outline" size="sm">
                Configurar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
