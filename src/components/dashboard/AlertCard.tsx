'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle,
  Clock,
  ExternalLink,
  X,
  Bell
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

interface Alert {
  id: string
  type: 'critical' | 'warning' | 'info' | 'success'
  title: string
  description: string
  created_at: string
  action?: {
    label: string
    href?: string
    onClick?: () => void
  }
  dismissible?: boolean
}

interface AlertCardProps {
  alerts: Alert[]
  loading?: boolean
  onDismiss?: (alertId: string) => void
}

export function AlertCard({ alerts, loading = false, onDismiss }: AlertCardProps) {
  const getAlertIcon = (type: Alert['type']) => {
    const icons = {
      critical: AlertTriangle,
      warning: AlertCircle,
      info: Info,
      success: CheckCircle
    }
    return icons[type]
  }

  const getAlertStyles = (type: Alert['type']) => {
    const styles = {
      critical: {
        bg: 'bg-red-50 border-red-200',
        icon: 'text-red-600',
        title: 'text-red-900',
        description: 'text-red-700',
        badge: 'bg-red-100 text-red-800'
      },
      warning: {
        bg: 'bg-yellow-50 border-yellow-200',
        icon: 'text-yellow-600',
        title: 'text-yellow-900',
        description: 'text-yellow-700',
        badge: 'bg-yellow-100 text-yellow-800'
      },
      info: {
        bg: 'bg-blue-50 border-blue-200',
        icon: 'text-blue-600',
        title: 'text-blue-900',
        description: 'text-blue-700',
        badge: 'bg-blue-100 text-blue-800'
      },
      success: {
        bg: 'bg-green-50 border-green-200',
        icon: 'text-green-600',
        title: 'text-green-900',
        description: 'text-green-700',
        badge: 'bg-green-100 text-green-800'
      }
    }
    return styles[type]
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 1) return 'Agora'
    if (diffInMinutes < 60) return `${diffInMinutes}m atrás`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h atrás`
    return `${Math.floor(diffInMinutes / 1440)}d atrás`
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
            <div key={i} className="flex space-x-3">
              <Skeleton className="w-10 h-10 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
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
              <Bell className={cn(
                "w-5 h-5",
                alerts.length > 0 ? "text-red-600" : "text-gray-400"
              )} />
              Alertas Recentes
            </h3>
            <Badge
              variant="outline"
              className={cn(
                "text-xs",
                alerts.length > 0
                  ? "border-red-200 text-red-700 bg-red-50"
                  : "border-green-200 text-green-700 bg-green-50"
              )}
            >
              {alerts.length} {alerts.length === 1 ? 'alerta' : 'alertas'}
            </Badge>
          </div>

          {alerts.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-gray-500 text-sm mb-2">Tudo funcionando bem!</p>
              <p className="text-gray-400 text-xs">
                Nenhum alerta no momento
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {alerts.slice(0, 5).map((alert) => {
                const Icon = getAlertIcon(alert.type)
                const styles = getAlertStyles(alert.type)

                return (
                  <div
                    key={alert.id}
                    className={cn(
                      "relative p-4 rounded-lg border transition-all duration-200 hover:shadow-sm",
                      styles.bg
                    )}
                  >
                    {alert.dismissible && onDismiss && (
                      <button
                        onClick={() => onDismiss(alert.id)}
                        className="absolute top-2 right-2 p-1 rounded-full hover:bg-white/50 transition-colors"
                      >
                        <X className="w-4 h-4 text-gray-500" />
                      </button>
                    )}

                    <div className="flex space-x-3">
                      <div className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0",
                        styles.badge
                      )}>
                        <Icon className={cn("w-5 h-5", styles.icon)} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <h4 className={cn("font-medium text-sm", styles.title)}>
                            {alert.title}
                          </h4>
                          <div className="flex items-center space-x-1 text-xs text-gray-500 ml-2">
                            <Clock className="w-3 h-3" />
                            <span>{formatTime(alert.created_at)}</span>
                          </div>
                        </div>

                        <p className={cn("text-sm mt-1", styles.description)}>
                          {alert.description}
                        </p>

                        {alert.action && (
                          <div className="mt-3">
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-xs"
                              onClick={alert.action.onClick}
                              asChild={!!alert.action.href}
                            >
                              {alert.action.href ? (
                                <a href={alert.action.href} className="flex items-center space-x-1">
                                  <span>{alert.action.label}</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              ) : (
                                <span>{alert.action.label}</span>
                              )}
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}

              {alerts.length > 5 && (
                <div className="text-center pt-2">
                  <Button variant="ghost" size="sm" className="text-xs">
                    Ver todos os alertas ({alerts.length})
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  )
}
