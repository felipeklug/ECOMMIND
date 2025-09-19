'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Loader2, ExternalLink, CheckCircle, AlertCircle, Settings } from 'lucide-react'

interface MLIntegrationStatus {
  connected: boolean
  user?: {
    id: number
    nickname: string
    email: string
    country_id: string
  }
  lastSync?: string
  syncStatus?: string
  stats?: {
    products: number
    orders: number
    lastFullSync?: string
  }
  error?: string
}

export default function MercadoLivreIntegration() {
  const [status, setStatus] = useState<MLIntegrationStatus>({ connected: false })
  const [loading, setLoading] = useState(true)
  const [connecting, setConnecting] = useState(false)
  const [diagnostics, setDiagnostics] = useState<any>(null)

  useEffect(() => {
    checkIntegrationStatus()
  }, [])

  const checkIntegrationStatus = async () => {
    try {
      const response = await fetch('/api/meli/status')
      const data = await response.json()
      setStatus(data)
    } catch (error) {
      setStatus({ connected: false, error: 'Erro ao verificar status' })
    } finally {
      setLoading(false)
    }
  }

  const handleConnect = async () => {
    setConnecting(true)
    try {
      const response = await fetch('/api/meli/connect')
      const data = await response.json()
      
      if (data.authUrl) {
        window.location.href = data.authUrl
      } else {
        setStatus({
          connected: false,
          error: data.error || 'Erro ao conectar. Verifique se as credenciais estão configuradas corretamente no .env.local'
        })
      }
    } catch (error) {
      setStatus({ connected: false, error: 'Erro ao iniciar conexão' })
    } finally {
      setConnecting(false)
    }
  }

  const handleDisconnect = async () => {
    try {
      const response = await fetch('/api/meli/disconnect', { method: 'POST' })
      if (response.ok) {
        setStatus({ connected: false })
      }
    } catch (error) {
      console.error('Erro ao desconectar:', error)
    }
  }

  const handleSync = async () => {
    try {
      const response = await fetch('/api/meli/sync', { method: 'POST' })
      if (response.ok) {
        await checkIntegrationStatus()
      }
    } catch (error) {
      console.error('Erro ao sincronizar:', error)
    }
  }

  const runDiagnostics = async () => {
    try {
      const response = await fetch('/api/meli/test-credentials')
      const data = await response.json()
      setDiagnostics(data)
    } catch (error) {
      console.error('Erro ao executar diagnóstico:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin" />
        <span className="ml-2">Verificando integração...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Mercado Livre</h1>
        <p className="text-muted-foreground">
          Conecte sua conta do Mercado Livre para sincronizar produtos, pedidos e estoque automaticamente
        </p>
      </div>

      {/* Diagnóstico de Credenciais */}
      <Alert>
        <Settings className="h-4 w-4" />
        <AlertDescription>
          <strong>🔍 Diagnóstico da Integração:</strong>
          <br />
          <br />
          <strong>🚨 PROBLEMA IDENTIFICADO:</strong> Mercado Livre NÃO aceita URLs localhost para OAuth2!
          <br />
          <br />
          <strong>❌ Por que não funciona:</strong>
          <br />
          • URLs localhost são bloqueadas por segurança
          <br />
          • OAuth2 exige domínios públicos válidos
          <br />
          • Políticas corporativas do ML impedem desenvolvimento local
          <br />
          <br />
          <strong>✅ SOLUÇÕES:</strong>
          <br />
          <strong>1. NGROK (Recomendado):</strong>
          <br />
          • Crie conta gratuita: <a href="https://dashboard.ngrok.com/signup" target="_blank" className="text-blue-600 underline">ngrok.com</a>
          <br />
          • Configure authtoken: <code className="bg-gray-100 px-1 rounded">ngrok config add-authtoken SEU_TOKEN</code>
          <br />
          • Execute: <code className="bg-gray-100 px-1 rounded">ngrok http 3003</code>
          <br />
          • Use a URL pública gerada no Developer Center
          <br />
          <br />
          <strong>2. Deploy em produção:</strong>
          <br />
          • Vercel, Netlify, ou servidor próprio
          <br />
          • Configure domínio real no Developer Center
        </AlertDescription>
      </Alert>

      {/* Status da Integração */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-yellow-600" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L2 7v10c0 5.55 3.84 9.74 9 11 5.16-1.26 9-5.45 9-11V7l-10-5z"/>
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold">Status da Integração</h3>
              <div className="flex items-center space-x-2">
                {status.connected ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <Badge variant="success">Conectado</Badge>
                    {status.user && (
                      <span className="text-sm text-muted-foreground">
                        como {status.user.nickname}
                      </span>
                    )}
                    {status.syncStatus && (
                      <Badge variant={status.syncStatus === 'completed' ? 'default' : 'secondary'}>
                        {status.syncStatus === 'completed' ? 'Sincronizado' :
                         status.syncStatus === 'error' ? 'Erro na Sync' : 'Sincronizando...'}
                      </Badge>
                    )}
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4 text-red-500" />
                    <Badge variant="destructive">Desconectado</Badge>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex space-x-2">
            {status.connected ? (
              <>
                <Button variant="outline" onClick={handleSync}>
                  <Settings className="w-4 h-4 mr-2" />
                  Sincronizar
                </Button>
                <Button variant="destructive" onClick={handleDisconnect}>
                  Desconectar
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={handleConnect}
                  disabled={connecting}
                  className="bg-yellow-500 hover:bg-yellow-600 text-white"
                >
                  {connecting ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <ExternalLink className="w-4 h-4 mr-2" />
                  )}
                  Conectar Mercado Livre
                </Button>
                <Button onClick={runDiagnostics} variant="outline">
                  <Settings className="w-4 h-4 mr-2" />
                  Diagnóstico
                </Button>
              </>
            )}
          </div>
        </div>

        {status.error && (
          <Alert variant="destructive" className="mt-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{status.error}</AlertDescription>
          </Alert>
        )}

        {diagnostics && (
          <Alert className="mt-4">
            <Settings className="h-4 w-4" />
            <AlertDescription>
              <strong>🔍 Resultado do Diagnóstico:</strong>
              <br />
              <br />
              <strong>Credenciais:</strong> {diagnostics.hasCredentials ? '✅ Configuradas' : '❌ Não configuradas'}
              <br />
              <strong>Placeholder:</strong> {diagnostics.isPlaceholder ? '❌ Usando placeholder' : '✅ Credenciais reais'}
              <br />
              <strong>Validação API:</strong> {diagnostics.credentialsValid ? '✅ Válidas' : '❌ Inválidas'}
              <br />
              <strong>Client ID Length:</strong> {diagnostics.clientIdLength} caracteres
              <br />
              <strong>Client Secret Length:</strong> {diagnostics.clientSecretLength} caracteres
              <br />
              {diagnostics.errorMessage && (
                <>
                  <strong>Erro:</strong> {diagnostics.errorMessage}
                  <br />
                </>
              )}
            </AlertDescription>
          </Alert>
        )}

        {status.lastSync && (
          <p className="text-sm text-muted-foreground mt-2">
            Última sincronização: {new Date(status.lastSync).toLocaleString('pt-BR')}
          </p>
        )}
      </Card>

      {/* Estatísticas de Sincronização */}
      {status.connected && status.stats && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Dados Sincronizados</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{status.stats.products}</div>
              <div className="text-sm text-blue-600">Produtos</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{status.stats.orders}</div>
              <div className="text-sm text-green-600">Pedidos</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">12</div>
              <div className="text-sm text-purple-600">Meses</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {status.syncStatus === 'completed' ? '100%' : '...'}
              </div>
              <div className="text-sm text-orange-600">Sincronizado</div>
            </div>
          </div>
          {status.stats.lastFullSync && (
            <p className="text-sm text-muted-foreground mt-4">
              Sincronização completa: {new Date(status.stats.lastFullSync).toLocaleString('pt-BR')}
            </p>
          )}
        </Card>
      )}

      {/* Informações da Conta */}
      {status.connected && status.user && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Informações da Conta</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">ID do Usuário</label>
              <p className="text-sm">{status.user.id}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Nickname</label>
              <p className="text-sm">{status.user.nickname}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Email</label>
              <p className="text-sm">{status.user.email}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">País</label>
              <p className="text-sm">{status.user.country_id}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Instruções para Configuração */}
      {!status.connected && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Como Conectar sua Conta</h3>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-medium">
                1
              </div>
              <div>
                <p className="font-medium">Crie uma aplicação no Mercado Livre</p>
                <p className="text-sm text-muted-foreground">
                  Acesse o{' '}
                  <a 
                    href="https://developers.mercadolivre.com.br/apps" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Portal de Desenvolvedores
                  </a>{' '}
                  e crie uma nova aplicação
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-medium">
                2
              </div>
              <div>
                <p className="font-medium">Configure a URL de redirecionamento</p>
                <p className="text-sm text-muted-foreground">
                  Use esta URL: <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                    {window.location.origin}/api/meli/callback
                  </code>
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-medium">
                3
              </div>
              <div>
                <p className="font-medium">Configure as credenciais</p>
                <p className="text-sm text-muted-foreground">
                  Adicione o Client ID e Client Secret nas variáveis de ambiente do sistema
                </p>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
