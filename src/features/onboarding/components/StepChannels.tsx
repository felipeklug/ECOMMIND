'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MessageCircle, ShoppingBag, Globe, Instagram, Facebook, Plus, X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Card } from '@/components/ui/Card'
import { Switch } from '@/components/ui/Switch'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/Badge'
import { useOnboarding } from '../hooks/useOnboarding'
import { channelsSchema, ChannelsData } from '../schemas'

const CHANNEL_OPTIONS = [
  {
    key: 'whatsapp',
    label: 'WhatsApp Business',
    description: 'Atendimento direto via WhatsApp',
    icon: MessageCircle,
    color: 'from-green-600 to-green-500',
    popular: true,
  },
  {
    key: 'mercadoLivre',
    label: 'Mercado Livre',
    description: 'Marketplace líder no Brasil',
    icon: ShoppingBag,
    color: 'from-yellow-600 to-yellow-500',
    popular: true,
  },
  {
    key: 'shopee',
    label: 'Shopee',
    description: 'Marketplace em crescimento',
    icon: ShoppingBag,
    color: 'from-orange-600 to-red-500',
  },
  {
    key: 'amazon',
    label: 'Amazon',
    description: 'Marketplace global',
    icon: ShoppingBag,
    color: 'from-orange-600 to-yellow-500',
  },
  {
    key: 'website',
    label: 'Site Próprio',
    description: 'Loja virtual própria',
    icon: Globe,
    color: 'from-blue-600 to-blue-500',
  },
  {
    key: 'instagram',
    label: 'Instagram',
    description: 'Vendas via Instagram',
    icon: Instagram,
    color: 'from-pink-600 to-purple-500',
  },
  {
    key: 'facebook',
    label: 'Facebook',
    description: 'Marketplace do Facebook',
    icon: Facebook,
    color: 'from-blue-600 to-blue-700',
  },
] as const

export function StepChannels() {
  const { data, updateStepData, isLoading } = useOnboarding()
  const [customChannels, setCustomChannels] = useState<string[]>(data.channels?.outros || [])
  const [newChannel, setNewChannel] = useState('')

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ChannelsData>({
    resolver: zodResolver(channelsSchema),
    defaultValues: {
      whatsapp: false,
      mercadoLivre: false,
      shopee: false,
      amazon: false,
      website: false,
      instagram: false,
      facebook: false,
      outros: [],
      ...data.channels,
    },
  })

  const watchedValues = watch()

  // Auto-save when form changes
  useEffect(() => {
    const timer = setTimeout(() => {
      handleSubmit(onSubmit)()
    }, 1000)

    return () => clearTimeout(timer)
  }, [watchedValues, customChannels])

  const onSubmit = async (formData: ChannelsData) => {
    await updateStepData({ 
      channels: { 
        ...formData, 
        outros: customChannels 
      } 
    })
  }

  const addCustomChannel = () => {
    if (newChannel.trim() && !customChannels.includes(newChannel.trim())) {
      const updated = [...customChannels, newChannel.trim()]
      setCustomChannels(updated)
      setNewChannel('')
    }
  }

  const removeCustomChannel = (channel: string) => {
    setCustomChannels(customChannels.filter(c => c !== channel))
  }

  const getSelectedCount = () => {
    const standardChannels = CHANNEL_OPTIONS.filter(option => watchedValues[option.key as keyof ChannelsData])
    return standardChannels.length + customChannels.length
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
        {/* Header Stats */}
        <motion.div variants={itemVariants}>
          <Card className="p-4 bg-black/40 backdrop-blur-2xl border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">Canais Selecionados</h3>
                <p className="text-gray-400 text-sm">Escolha onde você vende seus produtos</p>
              </div>
              <Badge 
                variant={getSelectedCount() > 0 ? "default" : "secondary"}
                className="bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white"
              >
                {getSelectedCount()} {getSelectedCount() === 1 ? 'canal' : 'canais'}
              </Badge>
            </div>
          </Card>
        </motion.div>

        {/* Channel Grid */}
        <motion.div variants={itemVariants}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CHANNEL_OPTIONS.map((channel) => {
              const Icon = channel.icon
              const isSelected = watchedValues[channel.key as keyof ChannelsData]
              
              return (
                <motion.div
                  key={channel.key}
                  variants={itemVariants}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Card 
                    className={`p-4 cursor-pointer transition-all duration-300 ${
                      isSelected 
                        ? 'bg-gradient-to-br from-purple-600/20 to-fuchsia-600/20 border-purple-500/50' 
                        : 'bg-black/40 backdrop-blur-2xl border-white/10 hover:border-white/20'
                    }`}
                    onClick={() => setValue(channel.key as keyof ChannelsData, !isSelected)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className={`w-10 h-10 bg-gradient-to-r ${channel.color} rounded-lg flex items-center justify-center`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex items-center gap-2">
                        {channel.popular && (
                          <Badge variant="secondary" className="text-xs bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                            Popular
                          </Badge>
                        )}
                        <Switch
                          checked={isSelected}
                          onCheckedChange={(checked) => setValue(channel.key as keyof ChannelsData, checked)}
                        />
                      </div>
                    </div>
                    
                    <h4 className="font-semibold text-white mb-1">{channel.label}</h4>
                    <p className="text-gray-400 text-sm">{channel.description}</p>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </motion.div>

        {/* Custom Channels */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-black/40 backdrop-blur-2xl border-white/10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-r from-gray-600 to-gray-500 rounded-lg flex items-center justify-center">
                <Plus className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Outros Canais</h3>
                <p className="text-gray-400 text-sm">Adicione canais personalizados</p>
              </div>
            </div>

            {/* Add Custom Channel */}
            <div className="flex gap-2 mb-4">
              <Input
                value={newChannel}
                onChange={(e) => setNewChannel(e.target.value)}
                placeholder="Ex: TikTok Shop, Elo7, etc."
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomChannel())}
              />
              <Button
                type="button"
                onClick={addCustomChannel}
                disabled={!newChannel.trim()}
                className="bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700 text-white border-0"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {/* Custom Channels List */}
            {customChannels.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {customChannels.map((channel) => (
                  <Badge
                    key={channel}
                    variant="secondary"
                    className="bg-white/10 text-white border-white/20 pr-1"
                  >
                    {channel}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeCustomChannel(channel)}
                      className="ml-1 h-4 w-4 p-0 hover:bg-red-500/20"
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            )}
          </Card>
        </motion.div>

        {/* Error Message */}
        {errors.root && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-4 bg-red-500/20 border border-red-500/30 rounded-lg"
          >
            <p className="text-red-400 text-sm">{errors.root.message}</p>
          </motion.div>
        )}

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
