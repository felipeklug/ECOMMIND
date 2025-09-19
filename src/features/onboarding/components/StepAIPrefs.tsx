'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Bot, Clock, MessageSquare, Globe, Settings } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Switch } from '@/components/ui/Switch'
import { Badge } from '@/components/ui/Badge'
import { Textarea } from '@/components/ui/Textarea'
import { useOnboarding } from '../hooks/useOnboarding'
import { aiPrefsSchema, AIPrefsData, AUTOMATION_LEVELS, RESPONSE_STYLES } from '../schemas'

const LANGUAGE_OPTIONS = [
  { code: 'pt-BR', label: 'Português (Brasil)', flag: '🇧🇷' },
  { code: 'en-US', label: 'English (US)', flag: '🇺🇸' },
  { code: 'es-ES', label: 'Español', flag: '🇪🇸' },
  { code: 'fr-FR', label: 'Français', flag: '🇫🇷' },
] as const

export function StepAIPrefs() {
  const { data, updateStepData, isLoading } = useOnboarding()
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(data.aiPrefs?.languages || ['pt-BR'])
  const [showCustomPrompts, setShowCustomPrompts] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AIPrefsData>({
    resolver: zodResolver(aiPrefsSchema),
    defaultValues: {
      automationLevel: 'medio',
      responseStyle: 'casual',
      languages: ['pt-BR'],
      workingHours: {
        start: '09:00',
        end: '18:00',
        timezone: 'America/Sao_Paulo',
        weekends: false,
      },
      customPrompts: {
        greeting: '',
        closing: '',
        unavailable: '',
      },
      ...data.aiPrefs,
    },
  })

  const watchedValues = watch()

  // Auto-save when form changes
  useEffect(() => {
    const timer = setTimeout(() => {
      handleSubmit(onSubmit)()
    }, 1000)

    return () => clearTimeout(timer)
  }, [watchedValues, selectedLanguages])

  const onSubmit = async (formData: AIPrefsData) => {
    await updateStepData({ 
      aiPrefs: { 
        ...formData, 
        languages: selectedLanguages
      } 
    })
  }

  const toggleLanguage = (langCode: string) => {
    const updated = selectedLanguages.includes(langCode)
      ? selectedLanguages.filter(l => l !== langCode)
      : [...selectedLanguages, langCode]
    
    if (updated.length > 0) {
      setSelectedLanguages(updated)
      setValue('languages', updated)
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
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-4xl mx-auto"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Automation Level */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-black/40 backdrop-blur-2xl border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Nível de Automação</h3>
                <p className="text-gray-400 text-sm">Como a IA deve agir em seu negócio</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {AUTOMATION_LEVELS.map((level) => {
                const isSelected = watchedValues.automationLevel === level.value
                
                return (
                  <motion.div
                    key={level.value}
                    variants={itemVariants}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Card 
                      className={`p-4 cursor-pointer transition-all duration-300 ${
                        isSelected 
                          ? 'bg-gradient-to-br from-blue-600/20 to-cyan-600/20 border-blue-500/50' 
                          : 'bg-white/5 border-white/10 hover:border-white/20'
                      }`}
                      onClick={() => setValue('automationLevel', level.value)}
                    >
                      <div className="text-center">
                        <h4 className="font-semibold text-white mb-2">{level.label}</h4>
                        <p className="text-gray-400 text-sm">{level.description}</p>
                        <div className={`w-5 h-5 rounded-full border-2 transition-all mx-auto mt-3 ${
                          isSelected 
                            ? 'bg-blue-500 border-blue-500' 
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
          </Card>
        </motion.div>

        {/* Response Style */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-black/40 backdrop-blur-2xl border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-fuchsia-600 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Estilo de Comunicação</h3>
                <p className="text-gray-400 text-sm">Como a IA deve se comunicar</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {RESPONSE_STYLES.map((style) => {
                const isSelected = watchedValues.responseStyle === style.value
                
                return (
                  <motion.div
                    key={style.value}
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
                      onClick={() => setValue('responseStyle', style.value)}
                    >
                      <div className="text-center">
                        <h4 className="font-semibold text-white mb-2">{style.label}</h4>
                        <p className="text-gray-400 text-sm">{style.description}</p>
                        <div className={`w-5 h-5 rounded-full border-2 transition-all mx-auto mt-3 ${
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
          </Card>
        </motion.div>

        {/* Languages */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-black/40 backdrop-blur-2xl border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg flex items-center justify-center">
                <Globe className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Idiomas</h3>
                <p className="text-gray-400 text-sm">Idiomas que a IA deve suportar</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {LANGUAGE_OPTIONS.map((language) => {
                const isSelected = selectedLanguages.includes(language.code)
                
                return (
                  <motion.div
                    key={language.code}
                    variants={itemVariants}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Card 
                      className={`p-4 cursor-pointer transition-all duration-300 ${
                        isSelected 
                          ? 'bg-gradient-to-br from-green-600/20 to-emerald-600/20 border-green-500/50' 
                          : 'bg-white/5 border-white/10 hover:border-white/20'
                      }`}
                      onClick={() => toggleLanguage(language.code)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{language.flag}</span>
                          <span className="font-medium text-white">{language.label}</span>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 transition-all ${
                          isSelected 
                            ? 'bg-green-500 border-green-500' 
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
          </Card>
        </motion.div>

        {/* Working Hours */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-black/40 backdrop-blur-2xl border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-orange-600 to-red-600 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Horário de Funcionamento</h3>
                <p className="text-gray-400 text-sm">Quando a IA deve estar ativa</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="workingHours.start" className="text-white">Início</Label>
                <Input
                  id="workingHours.start"
                  type="time"
                  {...register('workingHours.start')}
                  className="bg-white/5 border-white/10 text-white"
                  error={errors.workingHours?.start?.message}
                />
              </div>

              <div>
                <Label htmlFor="workingHours.end" className="text-white">Fim</Label>
                <Input
                  id="workingHours.end"
                  type="time"
                  {...register('workingHours.end')}
                  className="bg-white/5 border-white/10 text-white"
                  error={errors.workingHours?.end?.message}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
                <div>
                  <h4 className="font-medium text-white">Fins de Semana</h4>
                  <p className="text-gray-400 text-sm">Ativo sábado e domingo</p>
                </div>
                <Switch
                  {...register('workingHours.weekends')}
                  onCheckedChange={(checked) => setValue('workingHours.weekends', checked)}
                />
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Custom Prompts */}
        {watchedValues.responseStyle === 'personalizado' && (
          <motion.div variants={itemVariants}>
            <Card className="p-6 bg-black/40 backdrop-blur-2xl border-white/10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <Settings className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Mensagens Personalizadas</h3>
                  <p className="text-gray-400 text-sm">Defina como a IA deve se comunicar</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="customPrompts.greeting" className="text-white">Saudação</Label>
                  <Textarea
                    id="customPrompts.greeting"
                    {...register('customPrompts.greeting')}
                    placeholder="Ex: Olá! Bem-vindo à nossa loja. Como posso ajudá-lo hoje?"
                    className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="customPrompts.closing" className="text-white">Despedida</Label>
                  <Textarea
                    id="customPrompts.closing"
                    {...register('customPrompts.closing')}
                    placeholder="Ex: Obrigado por entrar em contato! Tenha um ótimo dia!"
                    className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="customPrompts.unavailable" className="text-white">Fora do Horário</Label>
                  <Textarea
                    id="customPrompts.unavailable"
                    {...register('customPrompts.unavailable')}
                    placeholder="Ex: No momento estamos fora do horário de atendimento. Retornaremos em breve!"
                    className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                    rows={3}
                  />
                </div>
              </div>
            </Card>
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
