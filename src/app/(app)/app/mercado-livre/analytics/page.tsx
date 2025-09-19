'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  TrendingUp, 
  TrendingDown,
  DollarSign,
  Package,
  ShoppingCart,
  Users,
  Eye,
  Heart,
  MessageCircle,
  Star,
  Calendar,
  Download,
  Filter
} from 'lucide-react'
import { formatCurrency, formatNumber } from '@/lib/utils'

interface MLAnalytics {
  overview: {
    total_sales: number
    total_orders: number
    avg_order_value: number
    total_fees: number
    net_revenue: number
    conversion_rate: number
    period_comparison: {
      sales_change: number
      orders_change: number
      aov_change: number
    }
  }
  top_products: Array<{
    id: string
    title: string
    sales: number
    revenue: number
    units_sold: number
    views: number
    conversion_rate: number
  }>
  performance_metrics: {
    total_views: number
    total_visits: number
    questions_received: number
    questions_answered: number
    avg_response_time: number
    reputation: {
      score: number
      level: string
      transactions: number
    }
  }
  fees_breakdown: {
    listing_fees: number
    sale_fees: number
    payment_fees: number
    shipping_fees: number
    total_fees: number
  }
}

export default function MLAnalyticsPage() {
  const [selectedPeriod, setSelectedPeriod] = useState('last_30_days')
  const [isLoading, setIsLoading] = useState(false)

  // Mock data - replace with real API call
  const analytics: MLAnalytics = {
    overview: {
      total_sales: 125430.50,
      total_orders: 342,
      avg_order_value: 366.75,
      total_fees: 18814.58,
      net_revenue: 106615.92,
      conversion_rate: 3.2,
      period_comparison: {
        sales_change: 15.3,
        orders_change: 8.7,
        aov_change: 6.1
      }
    },
    top_products: [
      {
        id: '1',
        title: 'Smartphone XYZ Pro 128GB',
        sales: 25600.00,
        revenue: 22400.00,
        units_sold: 64,
        views: 2340,
        conversion_rate: 2.7
      },
      {
        id: '2',
        title: 'Fone Bluetooth Premium',
        sales: 18900.00,
        revenue: 16500.00,
        units_sold: 135,
        views: 4560,
        conversion_rate: 3.0
      }
    ],
    performance_metrics: {
      total_views: 45670,
      total_visits: 12340,
      questions_received: 89,
      questions_answered: 85,
      avg_response_time: 2.3,
      reputation: {
        score: 4.8,
        level: 'Mercado Líder Platinum',
        transactions: 1250
      }
    },
    fees_breakdown: {
      listing_fees: 1250.00,
      sale_fees: 12564.30,
      payment_fees: 3750.28,
      shipping_fees: 1250.00,
      total_fees: 18814.58
    }
  }

  const handleExport = () => {
    console.log('Exporting analytics...')
  }

  const MetricCard = ({ 
    title, 
    value, 
    change, 
    icon: Icon, 
    format = 'number' 
  }: {
    title: string
    value: number
    change?: number
    icon: any
    format?: 'currency' | 'number' | 'percentage'
  }) => {
    const formatValue = (val: number) => {
      switch (format) {
        case 'currency': return formatCurrency(val)
        case 'percentage': return `${val.toFixed(1)}%`
        default: return formatNumber(val)
      }
    }

    return (
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold">{formatValue(value)}</p>
            {change !== undefined && (
              <div className="flex items-center gap-1 mt-1">
                {change >= 0 ? (
                  <TrendingUp className="w-4 h-4 text-green-600" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-600" />
                )}
                <span className={`text-sm ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {change >= 0 ? '+' : ''}{change.toFixed(1)}%
                </span>
              </div>
            )}
          </div>
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <Icon className="w-6 h-6 text-blue-600" />
          </div>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics Mercado Livre</h1>
          <p className="text-muted-foreground">
            Análise detalhada da performance das suas vendas no Mercado Livre
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
          >
            <option value="last_7_days">Últimos 7 dias</option>
            <option value="last_30_days">Últimos 30 dias</option>
            <option value="last_90_days">Últimos 90 dias</option>
            <option value="this_month">Este mês</option>
            <option value="last_month">Mês passado</option>
          </select>
          
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Vendas Totais"
          value={analytics.overview.total_sales}
          change={analytics.overview.period_comparison.sales_change}
          icon={DollarSign}
          format="currency"
        />
        <MetricCard
          title="Pedidos"
          value={analytics.overview.total_orders}
          change={analytics.overview.period_comparison.orders_change}
          icon={ShoppingCart}
        />
        <MetricCard
          title="Ticket Médio"
          value={analytics.overview.avg_order_value}
          change={analytics.overview.period_comparison.aov_change}
          icon={TrendingUp}
          format="currency"
        />
        <MetricCard
          title="Receita Líquida"
          value={analytics.overview.net_revenue}
          icon={Package}
          format="currency"
        />
      </div>

      {/* Performance & Reputation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Performance de Vendas</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-gray-500" />
                <span className="text-sm">Visualizações</span>
              </div>
              <span className="font-medium">{formatNumber(analytics.performance_metrics.total_views)}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-gray-500" />
                <span className="text-sm">Visitas</span>
              </div>
              <span className="font-medium">{formatNumber(analytics.performance_metrics.total_visits)}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-gray-500" />
                <span className="text-sm">Taxa de Conversão</span>
              </div>
              <span className="font-medium">{analytics.overview.conversion_rate}%</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-gray-500" />
                <span className="text-sm">Perguntas Respondidas</span>
              </div>
              <span className="font-medium">
                {analytics.performance_metrics.questions_answered}/{analytics.performance_metrics.questions_received}
              </span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Reputação</h3>
          <div className="space-y-4">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Star className="w-6 h-6 text-yellow-500 fill-current" />
                <span className="text-3xl font-bold">{analytics.performance_metrics.reputation.score}</span>
              </div>
              <Badge className="bg-yellow-100 text-yellow-800">
                {analytics.performance_metrics.reputation.level}
              </Badge>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Transações</span>
                <span className="font-medium">{formatNumber(analytics.performance_metrics.reputation.transactions)}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Tempo Médio de Resposta</span>
                <span className="font-medium">{analytics.performance_metrics.avg_response_time}h</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Top Products */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Produtos Mais Vendidos</h3>
        <div className="space-y-4">
          {analytics.top_products.map((product, index) => (
            <div key={product.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-blue-600">#{index + 1}</span>
                </div>
                <div>
                  <p className="font-medium">{product.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {product.units_sold} unidades vendidas
                  </p>
                </div>
              </div>
              
              <div className="text-right">
                <p className="font-medium">{formatCurrency(product.sales)}</p>
                <p className="text-sm text-muted-foreground">
                  {product.views} visualizações • {product.conversion_rate}% conversão
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Fees Breakdown */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Breakdown de Taxas</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Taxa de Anúncio</p>
            <p className="text-xl font-bold">{formatCurrency(analytics.fees_breakdown.listing_fees)}</p>
          </div>
          
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Taxa de Venda</p>
            <p className="text-xl font-bold">{formatCurrency(analytics.fees_breakdown.sale_fees)}</p>
          </div>
          
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Taxa de Pagamento</p>
            <p className="text-xl font-bold">{formatCurrency(analytics.fees_breakdown.payment_fees)}</p>
          </div>
          
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Taxa de Envio</p>
            <p className="text-xl font-bold">{formatCurrency(analytics.fees_breakdown.shipping_fees)}</p>
          </div>
          
          <div className="text-center border-l">
            <p className="text-sm text-muted-foreground">Total de Taxas</p>
            <p className="text-xl font-bold text-red-600">{formatCurrency(analytics.fees_breakdown.total_fees)}</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
