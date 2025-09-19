'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Package,
  ShoppingCart,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  Eye,
  ArrowRight,
  ExternalLink,
  Settings,
  RefreshCw,
  BarChart3,
  Boxes,
  MessageCircle
} from 'lucide-react'
import Link from 'next/link'
import { formatCurrency, formatNumber } from '@/lib/utils'
import { MLAlertsCard } from '@/components/dashboard/MLAlertsCard'

interface MLDashboardData {
  connection_status: {
    connected: boolean
    user?: {
      id: number
      nickname: string
      email: string
    }
    last_sync?: string
    error?: string
  }
  quick_stats: {
    total_products: number
    active_products: number
    total_orders: number
    pending_orders: number
    today_sales: number
    month_sales: number
    sync_pending: number
    questions_pending: number
  }
  recent_orders: Array<{
    id: string
    meli_order_id: string
    buyer_nickname: string
    total_amount: number
    status: string
    date_created: string
  }>
  alerts: Array<{
    id: string
    type: 'warning' | 'error' | 'info'
    title: string
    description: string
    action_url?: string
  }>
}

export default function MercadoLivrePage() {
  const [dashboardData, setDashboardData] = useState<MLDashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // Mock data - replace with real API call
      const mockData: MLDashboardData = {
        connection_status: {
          connected: true,
          user: {
            id: 123456789,
            nickname: 'LOJA_EXEMPLO',
            email: 'loja@exemplo.com'
          },
          last_sync: new Date().toISOString()
        },
        quick_stats: {
          total_products: 1234,
          active_products: 1156,
          total_orders: 342,
          pending_orders: 23,
          today_sales: 12450.50,
          month_sales: 125430.50,
          sync_pending: 8,
          questions_pending: 5
        },
        recent_orders: [
          {
            id: '1',
            meli_order_id: '2000003456789',
            buyer_nickname: 'COMPRADOR123',
            total_amount: 299.90,
            status: 'paid',
            date_created: new Date().toISOString()
          }
        ],
        alerts: [
          {
            id: '1',
            type: 'warning',
            title: 'Produtos com estoque baixo',
            description: '12 produtos estão com estoque crítico no Mercado Livre',
            action_url: '/app/mercado-livre/estoque?filter=low_stock'
          },
          {
            id: '2',
            type: 'info',
            title: 'Sincronização pendente',
            description: '8 produtos aguardando sincronização de estoque',
            action_url: '/app/mercado-livre/estoque?filter=pending'
          }
        ]
      }
      
      setDashboardData(mockData)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSync = async () => {
    // TODO: Implement sync functionality
    console.log('Starting sync...')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2">Carregando dashboard...</span>
      </div>
    )
  }

  if (!dashboardData) {
    return (
      <div className="text-center p-8">
        <p className="text-muted-foreground">Erro ao carregar dados do dashboard</p>
      </div>
    )
  }

  const QuickActionCard = ({ 
    title, 
    description, 
    icon: Icon, 
    href, 
    color = 'blue' 
  }: {
    title: string
    description: string
    icon: any
    href: string
    color?: string
  }) => (
    <Card className="p-6 hover:shadow-md transition-shadow cursor-pointer" asChild>
      <Link href={href}>
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 bg-${color}-100 rounded-lg flex items-center justify-center`}>
            <Icon className={`w-6 h-6 text-${color}-600`} />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold">{title}</h3>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          <ArrowRight className="w-5 h-5 text-muted-foreground" />
        </div>
      </Link>
    </Card>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mercado Livre</h1>
          <p className="text-muted-foreground">
            Dashboard completo da sua integração com o Mercado Livre
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleSync}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Sincronizar
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/app/integrations/mercado-livre">
              <Settings className="w-4 h-4 mr-2" />
              Configurações
            </Link>
          </Button>
        </div>
      </div>

      {/* Connection Status */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-yellow-600" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L2 7v10c0 5.55 3.84 9.74 9 11 5.16-1.26 9-5.45 9-11V7l-10-5z"/>
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold">Status da Integração</h3>
              <div className="flex items-center gap-2">
                {dashboardData.connection_status.connected ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <Badge className="bg-green-100 text-green-800">Conectado</Badge>
                    {dashboardData.connection_status.user && (
                      <span className="text-sm text-muted-foreground">
                        como {dashboardData.connection_status.user.nickname}
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    <Badge className="bg-red-100 text-red-800">Desconectado</Badge>
                  </>
                )}
              </div>
            </div>
          </div>
          
          {dashboardData.connection_status.last_sync && (
            <p className="text-sm text-muted-foreground">
              Última sincronização: {new Date(dashboardData.connection_status.last_sync).toLocaleString('pt-BR')}
            </p>
          )}
        </div>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Produtos Ativos</p>
              <p className="text-2xl font-bold">{formatNumber(dashboardData.quick_stats.active_products)}</p>
              <p className="text-xs text-muted-foreground">
                de {formatNumber(dashboardData.quick_stats.total_products)} total
              </p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Vendas Hoje</p>
              <p className="text-2xl font-bold">{formatCurrency(dashboardData.quick_stats.today_sales)}</p>
              <p className="text-xs text-muted-foreground">
                Mês: {formatCurrency(dashboardData.quick_stats.month_sales)}
              </p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pedidos Pendentes</p>
              <p className="text-2xl font-bold">{dashboardData.quick_stats.pending_orders}</p>
              <p className="text-xs text-muted-foreground">
                Total: {formatNumber(dashboardData.quick_stats.total_orders)}
              </p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pendências</p>
              <p className="text-2xl font-bold">{dashboardData.quick_stats.sync_pending + dashboardData.quick_stats.questions_pending}</p>
              <p className="text-xs text-muted-foreground">
                {dashboardData.quick_stats.sync_pending} sync + {dashboardData.quick_stats.questions_pending} perguntas
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* ML Alerts Card */}
      <MLAlertsCard />

      {/* Legacy Alerts */}
      {dashboardData.alerts.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Outros Alertas</h3>
          {dashboardData.alerts.map((alert) => (
            <Alert key={alert.id} className={
              alert.type === 'error' ? 'border-red-200 bg-red-50' :
              alert.type === 'warning' ? 'border-yellow-200 bg-yellow-50' :
              'border-blue-200 bg-blue-50'
            }>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="flex items-center justify-between">
                <div>
                  <strong>{alert.title}</strong>
                  <p className="text-sm mt-1">{alert.description}</p>
                </div>
                {alert.action_url && (
                  <Button variant="outline" size="sm" asChild>
                    <Link href={alert.action_url}>
                      Ver Detalhes
                    </Link>
                  </Button>
                )}
              </AlertDescription>
            </Alert>
          ))}
        </div>
      )}

      {/* Quick Actions */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Ações Rápidas</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <QuickActionCard
            title="Gerenciar Produtos"
            description="Visualize e gerencie seus anúncios"
            icon={Package}
            href="/app/mercado-livre/produtos"
            color="blue"
          />
          
          <QuickActionCard
            title="Pedidos"
            description="Acompanhe todos os pedidos"
            icon={ShoppingCart}
            href="/app/mercado-livre/pedidos"
            color="green"
          />
          
          <QuickActionCard
            title="Controle de Estoque"
            description="Sincronize estoque entre sistemas"
            icon={Boxes}
            href="/app/mercado-livre/estoque"
            color="purple"
          />
          
          <QuickActionCard
            title="Analytics"
            description="Relatórios e métricas de vendas"
            icon={BarChart3}
            href="/app/mercado-livre/analytics"
            color="orange"
          />
          
          <QuickActionCard
            title="Perguntas"
            description="Gerencie perguntas dos compradores"
            icon={MessageCircle}
            href="/app/mercado-livre/perguntas"
            color="teal"
          />
          
          <QuickActionCard
            title="Configurações"
            description="Configurar integração e webhooks"
            icon={Settings}
            href="/app/integrations/mercado-livre"
            color="gray"
          />
        </div>
      </div>

      {/* Recent Orders */}
      {dashboardData.recent_orders.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Pedidos Recentes</h3>
            <Button variant="outline" size="sm" asChild>
              <Link href="/app/mercado-livre/pedidos">
                Ver Todos
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
          
          <div className="space-y-3">
            {dashboardData.recent_orders.slice(0, 5).map((order) => (
              <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                    <Users className="w-4 h-4 text-gray-500" />
                  </div>
                  <div>
                    <p className="font-medium">#{order.meli_order_id}</p>
                    <p className="text-sm text-muted-foreground">{order.buyer_nickname}</p>
                  </div>
                </div>
                
                <div className="text-right">
                  <p className="font-medium">{formatCurrency(order.total_amount)}</p>
                  <Badge className="text-xs">
                    {order.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
