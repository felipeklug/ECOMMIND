'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, Link as LinkIcon, CheckCircle, AlertCircle, RefreshCw, Settings, Database, Zap, ExternalLink } from 'lucide-react'
import Link from 'next/link'

interface BlingStatus {
  connected: boolean
  user?: {
    name: string
    email: string
    company: string
  }
  lastSync?: string
  stats?: {
    products: number
    orders: number
    customers: number
  }
  error?: string
}

export default function BlingIntegrationPage() {
  const [status, setStatus] = useState<BlingStatus>({ connected: false })
  const [isConnecting, setIsConnecting] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [credentials, setCredentials] = useState({
    clientId: '',
    clientSecret: ''
  })

  // Verificar status da integração ao carregar
  useEffect(() => {
    checkBlingStatus()
  }, [])

  const checkBlingStatus = async () => {
    try {
      const response = await fetch('/api/integrations/bling/status')
      const data = await response.json()
      setStatus(data)
    } catch (error) {
      console.error('Erro ao verificar status do Bling:', error)
    }
  }

  const handleConnect = async () => {
    if (!credentials.clientId || !credentials.clientSecret) {
      alert('Por favor, preencha Client ID e Client Secret')
      return
    }

    setIsConnecting(true)

    try {
      const response = await fetch('/api/integrations/bling/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      })

      const data = await response.json()

      if (data.success) {
        // Redirecionar para OAuth do Bling
        window.location.href = data.authUrl
      } else {
        setStatus({ connected: false, error: data.error })
      }
    } catch (error) {
      console.error('Erro ao conectar com Bling:', error)
      setStatus({ connected: false, error: 'Erro de conexão' })
    } finally {
      setIsConnecting(false)
    }
  }

  const handleDisconnect = async () => {
    try {
      const response = await fetch('/api/integrations/bling/disconnect', {
        method: 'POST'
      })

      if (response.ok) {
        setStatus({ connected: false })
        setCredentials({ clientId: '', clientSecret: '' })
      }
    } catch (error) {
      console.error('Erro ao desconectar:', error)
    }
  }

  const handleSync = async () => {
    setIsSyncing(true)

    try {
      const response = await fetch('/api/integrations/bling/sync', {
        method: 'POST'
      })

      const data = await response.json()

      if (data.success) {
        await checkBlingStatus() // Atualizar status
      } else {
        setStatus(prev => ({ ...prev, error: data.error }))
      }
    } catch (error) {
      console.error('Erro ao sincronizar:', error)
      setStatus(prev => ({ ...prev, error: 'Erro na sincronização' }))
    } finally {
      setIsSyncing(false)
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/app/integrations">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">Integração Bling ERP</h1>
          <p className="text-gray-600">Conecte seu sistema com o Bling para sincronizar dados automaticamente</p>
        </div>
        <Badge variant={status.connected ? 'default' : 'secondary'}>
          {status.connected ? 'Conectado' : 'Desconectado'}
        </Badge>
      </div>

      {/* Connection Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LinkIcon className="w-5 h-5" />
            Status da Conexão
          </CardTitle>
        </CardHeader>
        <CardContent>
          {status.connected ? (
            <div className="space-y-4">
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  ✅ Conectado com sucesso ao Bling ERP. Dados sendo sincronizados automaticamente.
                </AlertDescription>
              </Alert>

              {status.user && (
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <h4 className="font-medium text-green-800 mb-2">Conta Conectada</h4>
                  <div className="text-sm text-green-700 space-y-1">
                    <p><strong>Nome:</strong> {status.user.name}</p>
                    <p><strong>Email:</strong> {status.user.email}</p>
                    <p><strong>Empresa:</strong> {status.user.company}</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Alert variant={status.error ? 'destructive' : 'default'}>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {status.error ? (
                  `❌ Erro: ${status.error}`
                ) : (
                  '⚠️ Não conectado ao Bling ERP. Configure suas credenciais abaixo para começar.'
                )}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Configuração da API
            </CardTitle>
            <CardDescription>
              Configure suas credenciais do Bling ERP
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="clientId">Client ID</Label>
              <Input
                id="clientId"
                type="text"
                placeholder="Seu Client ID do Bling"
                value={credentials.clientId}
                onChange={(e) => setCredentials({...credentials, clientId: e.target.value})}
                disabled={isConnected}
              />
            </div>

            <div>
              <Label htmlFor="clientSecret">Client Secret</Label>
              <Input
                id="clientSecret"
                type="password"
                placeholder="Seu Client Secret do Bling"
                value={credentials.clientSecret}
                onChange={(e) => setCredentials({...credentials, clientSecret: e.target.value})}
                disabled={isConnected}
              />
            </div>

            <div className="flex gap-2">
              {!status.connected ? (
                <Button
                  onClick={handleConnect}
                  disabled={isConnecting || !credentials.clientId || !credentials.clientSecret}
                  className="flex-1"
                >
                  {isConnecting ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Conectando...
                    </>
                  ) : (
                    <>
                      <LinkIcon className="w-4 h-4 mr-2" />
                      Conectar com Bling
                    </>
                  )}
                </Button>
              ) : (
                <>
                  <Button
                    onClick={handleSync}
                    variant="outline"
                    className="flex-1"
                    disabled={isSyncing}
                  >
                    {isSyncing ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Sincronizando...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Sincronizar Agora
                      </>
                    )}
                  </Button>
                  <Button onClick={handleDisconnect} variant="destructive">
                    Desconectar
                  </Button>
                </>
              )}
            </div>

            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-xs text-blue-600">
                💡 <strong>Como obter credenciais:</strong><br />
                1. Acesse <a href="https://www.bling.com.br" target="_blank" className="underline">painel do Bling ERP</a><br />
                2. Vá em Configurações → Usuários → API<br />
                3. Crie uma nova aplicação OAuth2<br />
                4. Configure a URL de callback: <code className="bg-blue-100 px-1 rounded">http://localhost:3003/api/integrations/bling/callback</code><br />
                5. Copie o Client ID e Client Secret
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Data Sync Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Sincronização de Dados
            </CardTitle>
            <CardDescription>
              Status da sincronização com o Bling
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${status.connected ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                  <span className="text-sm">Produtos</span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-gray-500">
                    {status.connected ? (
                      status.stats?.products ? `${status.stats.products} itens` : 'Sincronizado'
                    ) : 'Não sincronizado'}
                  </span>
                  {status.lastSync && (
                    <p className="text-xs text-gray-400">
                      {new Date(status.lastSync).toLocaleString('pt-BR')}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${status.connected ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                  <span className="text-sm">Pedidos</span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-gray-500">
                    {status.connected ? (
                      status.stats?.orders ? `${status.stats.orders} pedidos` : 'Sincronizado'
                    ) : 'Não sincronizado'}
                  </span>
                  {status.lastSync && (
                    <p className="text-xs text-gray-400">
                      {new Date(status.lastSync).toLocaleString('pt-BR')}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${status.connected ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                  <span className="text-sm">Clientes</span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-gray-500">
                    {status.connected ? (
                      status.stats?.customers ? `${status.stats.customers} clientes` : 'Sincronizado'
                    ) : 'Não sincronizado'}
                  </span>
                  {status.lastSync && (
                    <p className="text-xs text-gray-400">
                      {new Date(status.lastSync).toLocaleString('pt-BR')}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {status.connected && (
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-green-700">Integração Ativa</span>
                </div>
                <p className="text-xs text-green-600">
                  Conectado com sucesso ao Bling ERP. Use o botão "Sincronizar Agora" para atualizar os dados.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* API Documentation */}
      <Card>
        <CardHeader>
          <CardTitle>Documentação da API Bling</CardTitle>
          <CardDescription>
            Recursos e endpoints disponíveis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Produtos</h4>
              <p className="text-sm text-gray-600">
                Sincronização de catálogo, preços e descrições
              </p>
            </div>
            
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Pedidos</h4>
              <p className="text-sm text-gray-600">
                Importação automática de vendas e status
              </p>
            </div>
            
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Estoque</h4>
              <p className="text-sm text-gray-600">
                Controle de inventário em tempo real
              </p>
            </div>
            
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Financeiro</h4>
              <p className="text-sm text-gray-600">
                Contas a pagar, receber e fluxo de caixa
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
