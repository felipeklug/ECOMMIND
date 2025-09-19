"use client"

import { useState } from 'react'
import { motion } from 'framer-motion'
import { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { LogoLockupCompact } from '@/components/brand'
import { PageHeader, KPICard, EmptyState } from '@/components/core'
import { fadeInUp, staggerContainer, staggerItem } from '@/lib/motion'
import { 
  Bell, 
  Settings, 
  LogOut, 
  MessageSquare, 
  BarChart3, 
  Calendar,
  Users,
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Zap,
  Plus
} from 'lucide-react'
import { useRouter } from 'next/navigation'

interface DashboardContentProps {
  user: User
  profile: any
}

export function DashboardContent({ user, profile }: DashboardContentProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleSignOut = async () => {
    setLoading(true)
    await supabase.auth.signOut()
    router.push('/')
  }

  const userName = profile?.name || user.email?.split('@')[0] || 'Usuário'

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.header 
        className="border-b border-brand-800 bg-surface sticky top-0 z-50"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <LogoLockupCompact variant="white" />
            
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon">
                <Bell className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon">
                <Settings className="h-5 w-5" />
              </Button>
              <Button 
                variant="outline" 
                onClick={handleSignOut}
                loading={loading}
                disabled={loading}
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="space-y-8"
        >
          {/* Welcome Section */}
          <motion.div variants={staggerItem}>
            <PageHeader
              title={`Bem-vindo, ${userName}!`}
              subtitle="Dashboard"
              description="Sua conta está ativa e pronta para uso. Em breve, você terá acesso aos módulos de Chat 360, Planejamento e Gestão Unificada."
              actions={[
                {
                  label: "Configurar Integrações",
                  icon: <Settings className="h-4 w-4" />,
                  variant: "outline"
                },
                {
                  label: "Tour Guiado",
                  icon: <Zap className="h-4 w-4" />,
                  variant: "default"
                }
              ]}
            />
          </motion.div>

          {/* Quick Stats */}
          <motion.section variants={staggerItem}>
            <h2 className="text-h3 font-semibold text-text-100 mb-6">
              Visão Geral
            </h2>
            <motion.div 
              variants={staggerContainer}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              <motion.div variants={staggerItem}>
                <KPICard
                  label="Status da Conta"
                  value="Ativa"
                  variant="positive"
                  icon={<Users className="h-5 w-5" />}
                  description="Conta criada com sucesso"
                />
              </motion.div>
              
              <motion.div variants={staggerItem}>
                <KPICard
                  label="Integrações"
                  value="0/3"
                  variant="neutral"
                  icon={<Zap className="h-5 w-5" />}
                  description="Configure suas integrações"
                />
              </motion.div>
              
              <motion.div variants={staggerItem}>
                <KPICard
                  label="Módulos Ativos"
                  value="0/3"
                  variant="neutral"
                  icon={<BarChart3 className="h-5 w-5" />}
                  description="Em breve disponível"
                />
              </motion.div>
              
              <motion.div variants={staggerItem}>
                <KPICard
                  label="Suporte"
                  value="24/7"
                  variant="positive"
                  icon={<MessageSquare className="h-5 w-5" />}
                  description="Estamos aqui para ajudar"
                />
              </motion.div>
            </motion.div>
          </motion.section>

          {/* Upcoming Modules */}
          <motion.section variants={staggerItem}>
            <h2 className="text-h3 font-semibold text-text-100 mb-6">
              Módulos em Desenvolvimento
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card variant="elevated" className="relative overflow-hidden">
                <div className="absolute top-4 right-4">
                  <Badge variant="warning" size="sm">Em breve</Badge>
                </div>
                <CardHeader>
                  <div className="w-12 h-12 bg-brand-600/20 rounded-xl flex items-center justify-center mb-4">
                    <MessageSquare className="w-6 h-6 text-brand-400" />
                  </div>
                  <CardTitle className="text-h4">Chat 360 IA</CardTitle>
                  <CardDescription>
                    Atendimento unificado com IA para WhatsApp, Instagram e outros canais
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-caption text-text-400">
                    <li>• Respostas automáticas inteligentes</li>
                    <li>• Integração com múltiplos canais</li>
                    <li>• Analytics de conversas</li>
                  </ul>
                </CardContent>
              </Card>

              <Card variant="elevated" className="relative overflow-hidden">
                <div className="absolute top-4 right-4">
                  <Badge variant="warning" size="sm">Em breve</Badge>
                </div>
                <CardHeader>
                  <div className="w-12 h-12 bg-accent-600/20 rounded-xl flex items-center justify-center mb-4">
                    <Calendar className="w-6 h-6 text-accent-600" />
                  </div>
                  <CardTitle className="text-h4">Planejamento</CardTitle>
                  <CardDescription>
                    Missões IA que executam tarefas automaticamente no seu e-commerce
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-caption text-text-400">
                    <li>• Automação de tarefas repetitivas</li>
                    <li>• Planejamento inteligente</li>
                    <li>• Execução autônoma</li>
                  </ul>
                </CardContent>
              </Card>

              <Card variant="elevated" className="relative overflow-hidden">
                <div className="absolute top-4 right-4">
                  <Badge variant="warning" size="sm">Em breve</Badge>
                </div>
                <CardHeader>
                  <div className="w-12 h-12 bg-success/20 rounded-xl flex items-center justify-center mb-4">
                    <BarChart3 className="w-6 h-6 text-success" />
                  </div>
                  <CardTitle className="text-h4">Gestão Unificada</CardTitle>
                  <CardDescription>
                    BI em tempo real com insights acionáveis para seu e-commerce
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-caption text-text-400">
                    <li>• Dashboards em tempo real</li>
                    <li>• Alertas inteligentes</li>
                    <li>• Relatórios automatizados</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </motion.section>

          {/* Getting Started */}
          <motion.section variants={staggerItem}>
            <Card variant="flat" className="p-8">
              <EmptyState
                icon={<Zap className="h-8 w-8" />}
                title="Pronto para começar?"
                description="Configure suas integrações e comece a usar o ECOMMIND para transformar seu e-commerce."
                action={{
                  label: "Configurar Agora",
                  variant: "default",
                  onClick: () => console.log('Configurar integrações')
                }}
                secondaryAction={{
                  label: "Ver Documentação",
                  variant: "outline",
                  onClick: () => console.log('Ver documentação')
                }}
                size="default"
              />
            </Card>
          </motion.section>
        </motion.div>
      </main>
    </div>
  )
}
