'use client'

import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ExternalLink, TrendingUp } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface ChannelData {
  name: string
  value: number
  percentage: number
  color: string
  icon: string
  status: 'connected' | 'disconnected'
}

interface ChannelCardProps {
  channels: ChannelData[]
  loading?: boolean
  total: number
}

export function ChannelCard({ channels, loading = false, total }: ChannelCardProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const getChannelIcon = (icon: string) => {
    const icons: Record<string, string> = {
      'ML': '🛒',
      'SP': '🛍️',
      'WS': '🌐',
      'AM': '📦',
      'BL': '⚙️'
    }
    return icons[icon] || '🏪'
  }

  if (loading) {
    return (
      <Card className="p-6 bg-white shadow-sm border-0">
        <div className="flex items-center justify-between mb-6">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-16" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between items-center">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-16" />
              </div>
              <Skeleton className="h-2 w-full" />
            </div>
          ))}
        </div>
      </Card>
    )
  }

  const hasData = channels.some(channel => channel.value > 0)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      whileHover={{
        y: -1,
        transition: { duration: 0.2 }
      }}
    >
      <Card className="relative overflow-hidden bg-white shadow-md border-0 group">
        {/* Subtle background */}
        <div className="absolute inset-0 bg-gray-50 opacity-30 group-hover:opacity-50 transition-opacity duration-300" />

        <div className="relative p-6 z-10">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              Vendas por Canal
            </h3>
            <Badge
              variant="outline"
              className={cn(
                "text-xs",
                hasData
                  ? "border-green-200 text-green-700 bg-green-50"
                  : "border-gray-200 text-gray-600 bg-gray-50"
              )}
            >
              {hasData ? 'Últimas 24h' : 'Sem dados'}
            </Badge>
          </div>

          {!hasData ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <ExternalLink className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 text-sm mb-2">Nenhuma venda registrada</p>
              <p className="text-gray-400 text-xs">
                Conecte suas integrações para ver dados
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {channels
                .filter(channel => channel.status === 'connected' || channel.value > 0)
                .sort((a, b) => b.value - a.value)
                .map((channel, index) => (
                  <div
                    key={channel.name}
                    className="space-y-3 p-4 rounded-lg bg-gray-50 hover:bg-white transition-all duration-200 border border-gray-100 hover:border-gray-200 hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-lg bg-indigo-500 flex items-center justify-center text-sm shadow-sm">
                          <span className="text-white font-semibold">
                            {getChannelIcon(channel.icon)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 text-sm">
                            {channel.name}
                          </p>
                          <div className="flex items-center space-x-2">
                            <Badge
                              variant={channel.status === 'connected' ? 'default' : 'outline'}
                              className="text-xs"
                            >
                              {channel.status === 'connected' ? 'Conectado' : 'Desconectado'}
                            </Badge>
                            {channel.value > 0 && (
                              <span className="text-xs text-gray-500">
                                {channel.percentage.toFixed(1)}%
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          {formatCurrency(channel.value)}
                        </p>
                      </div>
                    </div>

                    {channel.value > 0 && (
                      <Progress
                        value={channel.percentage}
                        className="h-2"
                        style={{
                          '--progress-background': channel.color
                        } as React.CSSProperties}
                      />
                    )}
                  </div>
                ))}

              {hasData && (
                <div className="pt-4 border-t border-gray-100">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-600">Total</span>
                    <span className="text-lg font-bold text-gray-900">
                      {formatCurrency(total)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  )
}
