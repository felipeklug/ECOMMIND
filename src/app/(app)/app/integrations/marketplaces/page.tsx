'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, Store, CheckCircle, AlertCircle, RefreshCw, Settings, ExternalLink } from 'lucide-react'
import Link from 'next/link'

interface MarketplaceConnection {
  id: string
  name: string
  logo: string
  connected: boolean
  lastSync?: string
  orders: number
  revenue: number
}

export default function MarketplacesIntegrationPage() {
  const [marketplaces, setMarketplaces] = useState<MarketplaceConnection[]>([
    {
      id: 'mercado-livre',
      name: 'Mercado Livre',
      logo: '🛒',
      connected: true,
      lastSync: '2 min atrás',
      orders: 156,
      revenue: 45280
    },
    {
      id: 'shopee',
      name: 'Shopee',
      logo: '🛍️',
      connected: true,
      lastSync: '5 min atrás',
      orders: 89,
      revenue: 23150
    },
    {
      id: 'amazon',
      name: 'Amazon',
      logo: '📦',
      connected: false,
      orders: 0,
      revenue: 0
    },
    {
      id: 'magazine-luiza',
      name: 'Magazine Luiza',
      logo: '🏪',
      connected: false,
      orders: 0,
      revenue: 0
    }
  ])

  const [selectedMarketplace, setSelectedMarketplace] = useState<string | null>(null)
  const [credentials, setCredentials] = useState({
    apiKey: '',
    secretKey: '',
    sellerId: ''
  })

  const handleConnect = async (marketplaceId: string) => {
    // Simular conexão
    setMarketplaces(prev => 
      prev.map(mp => 
        mp.id === marketplaceId 
          ? { ...mp, connected: true, lastSync: 'Agora' }
          : mp
      )
    )
    setSelectedMarketplace(null)
  }

  const handleDisconnect = (marketplaceId: string) => {
    setMarketplaces(prev => 
      prev.map(mp => 
        mp.id === marketplaceId 
          ? { ...mp, connected: false, lastSync: undefined, orders: 0, revenue: 0 }
          : mp
      )
    )
  }

  const handleSync = async (marketplaceId: string) => {
    // Implementar sincronização
    console.log(`Sincronizando ${marketplaceId}...`)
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
          <h1 className="text-3xl font-bold text-gray-900">Integração Marketplaces</h1>
          <p className="text-gray-600">Conecte suas lojas em diferentes marketplaces</p>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Store className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{marketplaces.filter(mp => mp.connected).length}</p>
                <p className="text-sm text-gray-600">Marketplaces Conectados</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">
                  {marketplaces.reduce((sum, mp) => sum + mp.orders, 0)}
                </p>
                <p className="text-sm text-gray-600">Total de Pedidos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <RefreshCw className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">
                  R$ {marketplaces.reduce((sum, mp) => sum + mp.revenue, 0).toLocaleString('pt-BR')}
                </p>
                <p className="text-sm text-gray-600">Receita Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Marketplaces List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {marketplaces.map((marketplace) => (
          <Card key={marketplace.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{marketplace.logo}</span>
                  <span>{marketplace.name}</span>
                </div>
                <Badge variant={marketplace.connected ? 'default' : 'secondary'}>
                  {marketplace.connected ? 'Conectado' : 'Desconectado'}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {marketplace.connected ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <p className="text-2xl font-bold text-blue-600">{marketplace.orders}</p>
                      <p className="text-xs text-blue-600">Pedidos</p>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <p className="text-lg font-bold text-green-600">
                        R$ {marketplace.revenue.toLocaleString('pt-BR')}
                      </p>
                      <p className="text-xs text-green-600">Receita</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Última sincronização:</span>
                    <span>{marketplace.lastSync}</span>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      onClick={() => handleSync(marketplace.id)} 
                      variant="outline" 
                      size="sm"
                      className="flex-1"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Sincronizar
                    </Button>
                    <Button 
                      onClick={() => handleDisconnect(marketplace.id)} 
                      variant="destructive" 
                      size="sm"
                    >
                      Desconectar
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Configure suas credenciais para conectar com {marketplace.name}
                    </AlertDescription>
                  </Alert>

                  {selectedMarketplace === marketplace.id ? (
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor={`${marketplace.id}-api-key`}>API Key</Label>
                        <Input
                          id={`${marketplace.id}-api-key`}
                          type="password"
                          placeholder="Sua API Key"
                          value={credentials.apiKey}
                          onChange={(e) => setCredentials({...credentials, apiKey: e.target.value})}
                        />
                      </div>

                      <div>
                        <Label htmlFor={`${marketplace.id}-secret`}>Secret Key</Label>
                        <Input
                          id={`${marketplace.id}-secret`}
                          type="password"
                          placeholder="Sua Secret Key"
                          value={credentials.secretKey}
                          onChange={(e) => setCredentials({...credentials, secretKey: e.target.value})}
                        />
                      </div>

                      <div>
                        <Label htmlFor={`${marketplace.id}-seller`}>Seller ID</Label>
                        <Input
                          id={`${marketplace.id}-seller`}
                          type="text"
                          placeholder="Seu Seller ID"
                          value={credentials.sellerId}
                          onChange={(e) => setCredentials({...credentials, sellerId: e.target.value})}
                        />
                      </div>

                      <div className="flex gap-2">
                        <Button 
                          onClick={() => handleConnect(marketplace.id)}
                          disabled={!credentials.apiKey || !credentials.secretKey}
                          className="flex-1"
                        >
                          Conectar
                        </Button>
                        <Button 
                          onClick={() => setSelectedMarketplace(null)}
                          variant="outline"
                        >
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Button 
                        onClick={() => setSelectedMarketplace(marketplace.id)}
                        className="flex-1"
                      >
                        <Settings className="w-4 h-4 mr-2" />
                        Configurar
                      </Button>
                      <Button variant="outline" size="sm" asChild>
                        <a href="#" target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </Button>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Integration Guide */}
      <Card>
        <CardHeader>
          <CardTitle>Guia de Integração</CardTitle>
          <CardDescription>
            Como obter credenciais para cada marketplace
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-medium">🛒 Mercado Livre</h4>
              <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
                <li>Acesse o Mercado Livre Developers</li>
                <li>Crie uma aplicação</li>
                <li>Obtenha Client ID e Client Secret</li>
                <li>Configure redirect URI</li>
              </ol>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium">🛍️ Shopee</h4>
              <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
                <li>Acesse Shopee Open Platform</li>
                <li>Registre sua aplicação</li>
                <li>Obtenha Partner ID e Partner Key</li>
                <li>Configure webhook URLs</li>
              </ol>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium">📦 Amazon</h4>
              <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
                <li>Acesse Amazon Seller Central</li>
                <li>Vá em Configurações → API</li>
                <li>Gere Access Key e Secret Key</li>
                <li>Configure permissões de API</li>
              </ol>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium">🏪 Magazine Luiza</h4>
              <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
                <li>Acesse Portal do Parceiro Magalu</li>
                <li>Solicite acesso à API</li>
                <li>Obtenha credenciais de integração</li>
                <li>Configure endpoints de callback</li>
              </ol>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
