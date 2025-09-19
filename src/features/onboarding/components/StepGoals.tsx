'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Target, TrendingUp, Bell, DollarSign } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Switch } from '@/components/ui/Switch'
import { Badge } from '@/components/ui/Badge'
import { useOnboarding } from '../hooks/useOnboarding'
import { goalsSchema, GoalsData, PRIORITY_OPTIONS } from '../schemas'

const ALERT_OPTIONS = [
  {
    key: 'lowStock',
    label: 'Estoque Baixo',
    description: 'Quando produtos estão acabando',
    icon: '📦',
    recommended: true,
  },
  {
    key: 'highDemand',
    label: 'Alta Demanda',
    description: 'Produtos com vendas aceleradas',
    icon: '🔥',
    recommended: true,
  },
  {
    key: 'marginAlerts',
    label: 'Margem de Lucro',
    description: 'Quando margem fica abaixo da meta',
    icon: '💰',
    recommended: true,
  },
  {
    key: 'salesGoals',
    label: 'Metas de Vendas',
    description: 'Progresso das metas mensais',
    icon: '🎯',
    recommended: true,
  },
  {
    key: 'priceChanges',
    label: 'Mudanças de Preço',
    description: 'Alterações nos preços dos produtos',
    icon: '💲',
    recommended: false,
  },
  {
    key: 'competitorAnalysis',
    label: 'Análise de Concorrência',
    description: 'Monitoramento da concorrência',
    icon: '🔍',
    recommended: false,
  },
] as const

export function StepGoals() {
  const { data, updateStepData, isLoading } = useOnboarding()
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>(data.goals?.priorities || [])

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<GoalsData>({
    resolver: zodResolver(goalsSchema),
    defaultValues: {
      monthlyRevenue: 0,
      growthTarget: 20,
      priorities: [],
      alerts: {
        lowStock: true,
        highDemand: true,
        priceChanges: false,
        competitorAnalysis: false,
        marginAlerts: true,
        salesGoals: true,
      },
      ...data.goals,
    },
  })

  const watchedValues = watch()

  // Auto-save when form changes
  useEffect(() => {
    const timer = setTimeout(() => {
      handleSubmit(onSubmit)()
    }, 1000)

    return () => clearTimeout(timer)
  }, [watchedValues, selectedPriorities])

  const onSubmit = async (formData: GoalsData) => {
    await updateStepData({ 
      goals: { 
        ...formData, 
        priorities: selectedPriorities as any
      } 
    })
  }

  const togglePriority = (priority: string) => {
    const updated = selectedPriorities.includes(priority)
      ? selectedPriorities.filter(p => p !== priority)
      : [...selectedPriorities, priority]
    
    setSelectedPriorities(updated)
    setValue('priorities', updated as any)
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)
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
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-4xl mx-auto"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Revenue Goals */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-black/40 backdrop-blur-2xl border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Metas Financeiras</h3>
                <p className="text-gray-400 text-sm">Defina seus objetivos de receita</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="monthlyRevenue" className="text-white">Receita Mensal Atual</Label>
                <Input
                  id="monthlyRevenue"
                  type="number"
                  {...register('monthlyRevenue', { valueAsNumber: true })}
                  placeholder="0"
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                  error={errors.monthlyRevenue?.message}
                />
                <p className="text-gray-400 text-xs mt-1">
                  {watchedValues.monthlyRevenue ? formatCurrency(watchedValues.monthlyRevenue) : 'R$ 0,00'}
                </p>
              </div>

              <div>
                <Label htmlFor="growthTarget" className="text-white">Meta de Crescimento (%)</Label>
                <Input
                  id="growthTarget"
                  type="number"
                  {...register('growthTarget', { valueAsNumber: true })}
                  placeholder="20"
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                  error={errors.growthTarget?.message}
                />
                <p className="text-gray-400 text-xs mt-1">
                  Meta: {watchedValues.monthlyRevenue && watchedValues.growthTarget 
                    ? formatCurrency(watchedValues.monthlyRevenue * (1 + watchedValues.growthTarget / 100))
                    : 'R$ 0,00'
                  }
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Priorities */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-black/40 backdrop-blur-2xl border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-fuchsia-600 rounded-lg flex items-center justify-center">
                <Target className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Prioridades do Negócio</h3>
                <p className="text-gray-400 text-sm">Selecione suas principais prioridades</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PRIORITY_OPTIONS.map((priority) => {
                const isSelected = selectedPriorities.includes(priority.value)
                
                return (
                  <motion.div
                    key={priority.value}
                    variants={itemVariants}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Card 
                      className={`p-4 cursor-pointer transition-all duration-300 ${
                        isSelected 
                          ? 'bg-gradient-to-br from-purple-600/20 to-fuchsia-600/20 border-purple-500/50' 
                          : 'bg-white/5 border-white/10 hover:border-white/20'
                      }`}
                      onClick={() => togglePriority(priority.value)}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{priority.icon}</span>
                        <div className="flex-1">
                          <h4 className="font-semibold text-white">{priority.label}</h4>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 transition-all ${
                          isSelected 
                            ? 'bg-purple-500 border-purple-500' 
                            : 'border-white/30'
                        }`}>
                          {isSelected && (
                            <div className="w-full h-full flex items-center justify-center">
                              <div className="w-2 h-2 bg-white rounded-full" />
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                )
              })}
            </div>

            {errors.priorities && (
              <p className="text-red-400 text-sm mt-2">{errors.priorities.message}</p>
            )}
          </Card>
        </motion.div>

        {/* Alerts */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-black/40 backdrop-blur-2xl border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-yellow-600 to-orange-600 rounded-lg flex items-center justify-center">
                <Bell className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Alertas e Notificações</h3>
                <p className="text-gray-400 text-sm">Configure quando ser notificado</p>
              </div>
            </div>

            <div className="space-y-4">
              {ALERT_OPTIONS.map((alert) => (
                <div key={alert.key} className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{alert.icon}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-white">{alert.label}</h4>
                        {alert.recommended && (
                          <Badge variant="secondary" className="text-xs bg-green-500/20 text-green-400 border-green-500/30">
                            Recomendado
                          </Badge>
                        )}
                      </div>
                      <p className="text-gray-400 text-sm">{alert.description}</p>
                    </div>
                  </div>
                  <Switch
                    {...register(`alerts.${alert.key}`)}
                    onCheckedChange={(checked) => setValue(`alerts.${alert.key}`, checked)}
                  />
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Auto-save indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-center gap-2 text-gray-400 text-sm"
          >
            <div className="w-4 h-4 border-2 border-gray-400/30 border-t-gray-400 rounded-full animate-spin" />
            Salvando automaticamente...
          </motion.div>
        )}
      </form>
    </motion.div>
  )
}
