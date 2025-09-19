'use client'

import { LogoutButton } from '@/components/auth/LogoutButton';
import { useDashboardMetrics } from '@/hooks/useDashboardMetrics';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { ChannelCard } from '@/components/dashboard/ChannelCard';
import { AlertCard } from '@/components/dashboard/AlertCard';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Loader2,
  RefreshCw,
  AlertCircle,
  Settings,
  DollarSign,
  ShoppingCart,
  TrendingUp,
  Percent
} from 'lucide-react';
import Link from 'next/link';

export default function AppDashboard() {
  const { metrics, loading, error, refresh } = useDashboardMetrics();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-6 bg-white rounded-2xl shadow-sm flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Carregando Dashboard</h3>
              <p className="text-gray-500">Buscando dados do seu negócio...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Alert variant="destructive" className="max-w-md mx-auto">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-3">
                <p>Erro ao carregar dashboard: {error}</p>
                <Button variant="outline" size="sm" onClick={refresh}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Tentar novamente
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  // Preparar dados dos canais
  const channelData = [
    {
      name: 'Mercado Livre',
      value: metrics?.channels.mercado_livre || 0,
      percentage: metrics?.channels.mercado_livre ?
        (metrics.channels.mercado_livre / (metrics.channels.mercado_livre + metrics.channels.shopee + metrics.channels.website)) * 100 : 0,
      color: '#FFE066',
      icon: 'ML',
      status: 'connected' as const
    },
    {
      name: 'Shopee',
      value: metrics?.channels.shopee || 0,
      percentage: metrics?.channels.shopee ?
        (metrics.channels.shopee / (metrics.channels.mercado_livre + metrics.channels.shopee + metrics.channels.website)) * 100 : 0,
      color: '#FF6B35',
      icon: 'SP',
      status: 'disconnected' as const
    },
    {
      name: 'Site Próprio',
      value: metrics?.channels.website || 0,
      percentage: metrics?.channels.website ?
        (metrics.channels.website / (metrics.channels.mercado_livre + metrics.channels.shopee + metrics.channels.website)) * 100 : 0,
      color: '#4ECDC4',
      icon: 'WS',
      status: 'disconnected' as const
    }
  ];

  const totalChannels = (metrics?.channels.mercado_livre || 0) +
                       (metrics?.channels.shopee || 0) +
                       (metrics?.channels.website || 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Dashboard</h1>
            <p className="text-gray-600 mt-1">
              Visão geral do seu negócio e principais métricas
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm" onClick={refresh} className="shadow-sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Atualizar
            </Button>
            <LogoutButton />
          </div>
        </div>

        {/* Alerta de configuração */}
        {!metrics?.has_integrations && (
          <Alert className="bg-blue-50 border-blue-200 mb-8">
            <Settings className="h-4 w-4 text-blue-600" />
            <AlertDescription>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-blue-900">Configure suas integrações</p>
                  <p className="text-blue-700 text-sm">Conecte suas contas de marketplace para ver dados reais do seu negócio</p>
                </div>
                <Link href="/app/integrations">
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                    Configurar Agora
                  </Button>
                </Link>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Métricas principais */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <MetricCard
            title="Vendas Hoje"
            value={metrics?.sales.today || 0}
            change={metrics?.sales.change_percentage}
            changeLabel="em relação a ontem"
            icon={DollarSign}
            color="green"
            format="currency"
            loading={loading}
          />

          <MetricCard
            title="Pedidos"
            value={metrics?.orders.today || 0}
            change={metrics?.orders.change_percentage}
            changeLabel="em relação a ontem"
            icon={ShoppingCart}
            color="blue"
            format="number"
            loading={loading}
          />

          <MetricCard
            title="Ticket Médio"
            value={metrics?.average_ticket.current || 0}
            change={metrics?.average_ticket.change_percentage}
            changeLabel="em relação a ontem"
            icon={TrendingUp}
            color="purple"
            format="currency"
            loading={loading}
          />

          <MetricCard
            title="Margem"
            value={metrics?.margin.current || 0}
            change={metrics?.margin.change_percentage}
            changeLabel="em relação a ontem"
            icon={Percent}
            color="orange"
            format="percentage"
            loading={loading}
          />
        </div>

        {/* Vendas por canal e alertas */}
        <div className="grid gap-6 lg:grid-cols-2">
          <ChannelCard
            channels={channelData}
            loading={loading}
            total={totalChannels}
          />

          <AlertCard
            alerts={metrics?.alerts || []}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
}
