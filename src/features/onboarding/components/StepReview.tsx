'use client'

import { motion } from 'framer-motion'
import { 
  Building2, 
  ShoppingBag, 
  Target, 
  Bot, 
  Edit, 
  Check, 
  Clock,
  Globe,
  Bell,
  DollarSign
} from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/Badge'
import { useOnboarding } from '../hooks/useOnboarding'
import { 
  COMPANY_SEGMENTS, 
  COMPANY_SIZES, 
  PRIORITY_OPTIONS, 
  AUTOMATION_LEVELS, 
  RESPONSE_STYLES 
} from '../schemas'

export function StepReview() {
  const { data, goToStep } = useOnboarding()

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)
  }

  const getChannelCount = () => {
    if (!data.channels) return 0
    const standardChannels = Object.values(data.channels).filter(value => value === true).length
    const customChannels = data.channels.outros?.length || 0
    return standardChannels + customChannels
  }

  const getSelectedAlerts = () => {
    if (!data.goals?.alerts) return []
    return Object.entries(data.goals.alerts)
      .filter(([_, enabled]) => enabled)
      .map(([key]) => key)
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
      <div className="space-y-6">
        {/* Header */}
        <motion.div variants={itemVariants} className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-green-600 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Quase pronto!</h2>
          <p className="text-gray-400">Revise suas configurações antes de finalizar</p>
        </motion.div>

        {/* Company Info */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-black/40 backdrop-blur-2xl border-white/10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-fuchsia-600 rounded-lg flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Perfil da Empresa</h3>
                  <p className="text-gray-400 text-sm">Informações básicas</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => goToStep(1)}
                className="text-purple-400 hover:text-purple-300 hover:bg-purple-500/10"
              >
                <Edit className="w-4 h-4 mr-2" />
                Editar
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-gray-400 text-sm">Nome</p>
                <p className="text-white font-medium">{data.company?.name || 'Não informado'}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Segmento</p>
                <p className="text-white font-medium">{data.company?.segment || 'Não informado'}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Porte</p>
                <p className="text-white font-medium">
                  {COMPANY_SIZES.find(size => size.value === data.company?.size)?.label || 'Não informado'}
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Localização</p>
                <p className="text-white font-medium">
                  {data.company?.address?.city && data.company?.address?.state 
                    ? `${data.company.address.city}, ${data.company.address.state}`
                    : 'Não informado'
                  }
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Channels */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-black/40 backdrop-blur-2xl border-white/10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Canais de Venda</h3>
                  <p className="text-gray-400 text-sm">{getChannelCount()} canais selecionados</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => goToStep(2)}
                className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
              >
                <Edit className="w-4 h-4 mr-2" />
                Editar
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {data.channels?.whatsapp && <Badge className="bg-green-500/20 text-green-400 border-green-500/30">WhatsApp</Badge>}
              {data.channels?.mercadoLivre && <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Mercado Livre</Badge>}
              {data.channels?.shopee && <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30">Shopee</Badge>}
              {data.channels?.amazon && <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30">Amazon</Badge>}
              {data.channels?.website && <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">Site Próprio</Badge>}
              {data.channels?.instagram && <Badge className="bg-pink-500/20 text-pink-400 border-pink-500/30">Instagram</Badge>}
              {data.channels?.facebook && <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">Facebook</Badge>}
              {data.channels?.outros?.map(channel => (
                <Badge key={channel} className="bg-gray-500/20 text-gray-400 border-gray-500/30">{channel}</Badge>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Goals */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-black/40 backdrop-blur-2xl border-white/10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg flex items-center justify-center">
                  <Target className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Metas e Alertas</h3>
                  <p className="text-gray-400 text-sm">Objetivos e notificações</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => goToStep(3)}
                className="text-green-400 hover:text-green-300 hover:bg-green-500/10"
              >
                <Edit className="w-4 h-4 mr-2" />
                Editar
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <DollarSign className="w-5 h-5 text-green-400" />
                  <h4 className="font-medium text-white">Metas Financeiras</h4>
                </div>
                <div className="space-y-2">
                  <div>
                    <p className="text-gray-400 text-sm">Receita Atual</p>
                    <p className="text-white font-medium">
                      {data.goals?.monthlyRevenue ? formatCurrency(data.goals.monthlyRevenue) : 'Não informado'}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Meta de Crescimento</p>
                    <p className="text-white font-medium">
                      {data.goals?.growthTarget ? `${data.goals.growthTarget}%` : 'Não informado'}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Bell className="w-5 h-5 text-yellow-400" />
                  <h4 className="font-medium text-white">Alertas Ativos</h4>
                </div>
                <div className="flex flex-wrap gap-1">
                  {getSelectedAlerts().map(alert => (
                    <Badge key={alert} variant="secondary" className="text-xs bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                      {alert}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4">
              <h4 className="font-medium text-white mb-2">Prioridades</h4>
              <div className="flex flex-wrap gap-2">
                {data.goals?.priorities?.map(priority => {
                  const option = PRIORITY_OPTIONS.find(p => p.value === priority)
                  return option ? (
                    <Badge key={priority} className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                      {option.icon} {option.label}
                    </Badge>
                  ) : null
                })}
              </div>
            </div>
          </Card>
        </motion.div>

        {/* AI Preferences */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-black/40 backdrop-blur-2xl border-white/10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Preferências de IA</h3>
                  <p className="text-gray-400 text-sm">Como a IA deve se comportar</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => goToStep(4)}
                className="text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10"
              >
                <Edit className="w-4 h-4 mr-2" />
                Editar
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="space-y-3">
                  <div>
                    <p className="text-gray-400 text-sm">Nível de Automação</p>
                    <p className="text-white font-medium">
                      {AUTOMATION_LEVELS.find(level => level.value === data.aiPrefs?.automationLevel)?.label || 'Não informado'}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Estilo de Comunicação</p>
                    <p className="text-white font-medium">
                      {RESPONSE_STYLES.find(style => style.value === data.aiPrefs?.responseStyle)?.label || 'Não informado'}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-4 h-4 text-orange-400" />
                      <p className="text-gray-400 text-sm">Horário de Funcionamento</p>
                    </div>
                    <p className="text-white font-medium">
                      {data.aiPrefs?.workingHours?.start && data.aiPrefs?.workingHours?.end
                        ? `${data.aiPrefs.workingHours.start} - ${data.aiPrefs.workingHours.end}`
                        : 'Não informado'
                      }
                    </p>
                    {data.aiPrefs?.workingHours?.weekends && (
                      <Badge variant="secondary" className="text-xs bg-orange-500/20 text-orange-400 border-orange-500/30 mt-1">
                        Inclui fins de semana
                      </Badge>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Globe className="w-4 h-4 text-blue-400" />
                      <p className="text-gray-400 text-sm">Idiomas</p>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {data.aiPrefs?.languages?.map(lang => (
                        <Badge key={lang} variant="secondary" className="text-xs bg-blue-500/20 text-blue-400 border-blue-500/30">
                          {lang}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Final Message */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-gradient-to-r from-purple-600/20 to-fuchsia-600/20 border-purple-500/30">
            <div className="text-center">
              <h3 className="text-xl font-bold text-white mb-2">Tudo pronto para começar!</h3>
              <p className="text-gray-300">
                Suas configurações foram salvas. Clique em "Finalizar" para começar a usar o ECOMMIND.
              </p>
            </div>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  )
}
