'use client'

import { motion } from 'framer-motion'
import { RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { WidgetSalesToday } from '@/features/dashboard/components/WidgetSalesToday'
import { WidgetOrdersToday } from '@/features/dashboard/components/WidgetOrdersToday'
import { WidgetStockOut } from '@/features/dashboard/components/WidgetStockOut'
import { WidgetTicketsOpen } from '@/features/dashboard/components/WidgetTicketsOpen'
import { WidgetAIAlerts } from '@/features/dashboard/components/WidgetAIAlerts'
import { FeedETL } from '@/features/dashboard/components/FeedETL'
import { 
  useDashboardSummary, 
  useDashboardAnalytics, 
  useRealTimeUpdates 
} from '@/features/dashboard/hooks/useDashboard'

export default function DashboardPage() {
  const { data, error, isLoading, refresh } = useDashboardSummary()
  const { lastUpdate, formatLastUpdate } = useRealTimeUpdates()
  
  // Track analytics
  useDashboardAnalytics()

  const handleRetryETL = async (itemId: string) => {
    try {
      const response = await fetch('/api/dashboard/etl-feed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'retry', itemId })
      })
      
      if (response.ok) {
        // Refresh ETL feed after retry
        window.location.reload() // Simple refresh for demo
      }
    } catch (error) {
      console.error('Failed to retry ETL process:', error)
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            Visão geral do seu negócio • Última atualização: {formatLastUpdate()}
          </p>
        </div>
        
        <Button
          variant="secondary"
          onClick={refresh}
          disabled={isLoading}
          className="flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          Atualizar
        </Button>
      </motion.div>

      {/* Main Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {/* KPI Widgets Row */}
        <motion.div variants={itemVariants}>
          <WidgetSalesToday
            data={data?.sales}
            loading={isLoading}
            error={error ? 'Erro ao carregar vendas' : undefined}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <WidgetOrdersToday
            data={data?.orders}
            loading={isLoading}
            error={error ? 'Erro ao carregar pedidos' : undefined}
          />
        </motion.div>

        <motion.div variants={itemVariants} className="md:col-span-2">
          <WidgetStockOut
            data={data?.stockOut}
            loading={isLoading}
            error={error ? 'Erro ao carregar estoque' : undefined}
            onRetry={refresh}
          />
        </motion.div>
      </motion.div>

      {/* Second Row */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        <motion.div variants={itemVariants}>
          <WidgetTicketsOpen
            data={data?.tickets}
            loading={isLoading}
            error={error ? 'Erro ao carregar tickets' : undefined}
            onRetry={refresh}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <WidgetAIAlerts
            data={data?.aiAlerts}
            loading={isLoading}
            error={error ? 'Erro ao carregar alertas' : undefined}
            onRetry={refresh}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <FeedETL onRetry={handleRetryETL} />
        </motion.div>
      </motion.div>

      {/* Performance Info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-center text-xs text-muted-foreground"
      >
        Dashboard carregado em {isLoading ? '...' : '< 1s'} • 
        Próxima atualização automática em 30s
      </motion.div>
    </div>
  )
}
