"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { 
  TrendingUp, 
  Users, 
  ShoppingCart, 
  DollarSign,
  Plus,
  Search,
  Filter,
  Download
} from "lucide-react"

// UI Components
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

// Core Components
import { 
  PageHeader, 
  KPICard, 
  KPICardSkeleton,
  EmptyState,
  NoDataEmptyState,
  TextField,
  FormSection
} from "@/components/core"

// Brand Components
import { 
  LogoLockup, 
  LogoLockupCompact,
  LogoMark,
  LogoWordText
} from "@/components/brand"

// Theme
import { ThemeToggle } from "@/theme/ThemeProvider"

// Motion
import { fadeInUp, staggerContainer, staggerItem } from "@/lib/motion"

export default function DesignSystemPage() {
  const [loading, setLoading] = useState(false)

  const toggleLoading = () => setLoading(!loading)

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-brand-800 bg-surface">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <LogoLockupCompact />
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <Button variant="outline" size="sm">
                Documentação
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8 space-y-12">
        {/* Page Header Demo */}
        <motion.section
          variants={staggerContainer}
          initial="initial"
          animate="animate"
        >
          <PageHeader
            subtitle="Design System"
            title="ECOMMIND UI Kit"
            description="Componentes premium para interfaces conversacionais de e-commerce. Testando tipografia, cores, espaçamentos e interações."
            breadcrumbs={[
              { label: "Home", href: "/" },
              { label: "Design System" }
            ]}
            actions={[
              {
                label: "Exportar Tokens",
                icon: <Download className="h-4 w-4" />,
                variant: "outline"
              },
              {
                label: "Novo Componente",
                icon: <Plus className="h-4 w-4" />,
                variant: "default"
              }
            ]}
          />
        </motion.section>

        {/* Brand Components */}
        <motion.section
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="space-y-6"
        >
          <h2 className="text-h2 font-semibold text-text-brand-100">
            Brand Components
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card variant="elevated" className="p-6 text-center space-y-4">
              <h3 className="text-h4 font-medium">Logo Lockup</h3>
              <LogoLockup size="lg" variant="gradient" />
            </Card>
            
            <Card variant="elevated" className="p-6 text-center space-y-4">
              <h3 className="text-h4 font-medium">Logo Mark</h3>
              <div className="flex justify-center">
                <LogoMark size="lg" variant="gradient" />
              </div>
            </Card>
            
            <Card variant="elevated" className="p-6 text-center space-y-4">
              <h3 className="text-h4 font-medium">Logo Word</h3>
              <LogoWordText size="lg" variant="gradient" />
            </Card>
          </div>
        </motion.section>

        {/* KPI Cards */}
        <motion.section
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="space-y-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-h2 font-semibold text-text-brand-100">
              KPI Cards
            </h2>
            <Button 
              variant="outline" 
              size="sm"
              onClick={toggleLoading}
            >
              {loading ? "Parar Loading" : "Testar Loading"}
            </Button>
          </div>
          
          <motion.div 
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            <motion.div variants={staggerItem}>
              <KPICard
                label="Vendas Hoje"
                value="R$ 12.450"
                trend={{ value: 15.3, period: "ontem" }}
                variant="positive"
                icon={<DollarSign className="h-5 w-5" />}
                description="Meta: R$ 15.000"
                loading={loading}
              />
            </motion.div>
            
            <motion.div variants={staggerItem}>
              <KPICard
                label="Pedidos"
                value="127"
                trend={{ value: -5.2, period: "semana passada" }}
                variant="negative"
                icon={<ShoppingCart className="h-5 w-5" />}
                description="Ticket médio: R$ 98"
                loading={loading}
              />
            </motion.div>
            
            <motion.div variants={staggerItem}>
              <KPICard
                label="Conversão"
                value="3.2%"
                trend={{ value: 0.8, period: "mês passado" }}
                variant="positive"
                icon={<TrendingUp className="h-5 w-5" />}
                description="Meta: 4.0%"
                loading={loading}
              />
            </motion.div>
            
            <motion.div variants={staggerItem}>
              <KPICard
                label="Usuários Ativos"
                value="1.2k"
                icon={<Users className="h-5 w-5" />}
                description="Últimas 24h"
                loading={loading}
              />
            </motion.div>
          </motion.div>
        </motion.section>

        {/* Buttons */}
        <motion.section
          variants={fadeInUp}
          initial="initial"
          animate="animate"
          className="space-y-6"
        >
          <h2 className="text-h2 font-semibold text-text-brand-100">
            Buttons
          </h2>
          
          <div className="space-y-4">
            <div className="flex flex-wrap gap-4">
              <Button variant="default">Primary</Button>
              <Button variant="accent">Accent</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="subtle">Subtle</Button>
              <Button variant="link">Link</Button>
            </div>
            
            <div className="flex flex-wrap gap-4">
              <Button size="sm">Small</Button>
              <Button size="default">Default</Button>
              <Button size="lg">Large</Button>
              <Button size="icon">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="flex flex-wrap gap-4">
              <Button loading>Loading</Button>
              <Button disabled>Disabled</Button>
              <Button leftIcon={<Search className="h-4 w-4" />}>
                Com Ícone
              </Button>
            </div>
          </div>
        </motion.section>

        {/* Badges */}
        <motion.section
          variants={fadeInUp}
          initial="initial"
          animate="animate"
          className="space-y-6"
        >
          <h2 className="text-h2 font-semibold text-text-brand-100">
            Badges
          </h2>
          
          <div className="flex flex-wrap gap-4">
            <Badge variant="default">Default</Badge>
            <Badge variant="brand">Brand</Badge>
            <Badge variant="accent">Accent</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="danger">Danger</Badge>
            <Badge variant="info">Info</Badge>
            <Badge variant="neutral">Neutral</Badge>
            <Badge variant="outline">Outline</Badge>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <Badge size="sm">Small</Badge>
            <Badge size="default">Default</Badge>
            <Badge size="lg">Large</Badge>
          </div>
        </motion.section>

        {/* Forms */}
        <motion.section
          variants={fadeInUp}
          initial="initial"
          animate="animate"
          className="space-y-6"
        >
          <h2 className="text-h2 font-semibold text-text-brand-100">
            Form Fields
          </h2>
          
          <FormSection
            title="Informações Básicas"
            description="Campos de formulário com validação e estados"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TextField
                label="Nome"
                placeholder="Digite seu nome"
                required
              />
              
              <TextField
                label="Email"
                type="email"
                placeholder="seu@email.com"
                hint="Usaremos para enviar notificações"
                required
              />
              
              <TextField
                label="Telefone"
                placeholder="(11) 99999-9999"
                error="Formato inválido"
              />
              
              <TextField
                label="Website"
                placeholder="https://exemplo.com"
                success="URL válida"
                optional
              />
            </div>
          </FormSection>
        </motion.section>

        {/* Empty States */}
        <motion.section
          variants={fadeInUp}
          initial="initial"
          animate="animate"
          className="space-y-6"
        >
          <h2 className="text-h2 font-semibold text-text-brand-100">
            Empty States
          </h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card variant="flat" className="p-8">
              <NoDataEmptyState
                size="sm"
                action={{
                  label: "Importar Dados",
                  variant: "default"
                }}
              />
            </Card>
            
            <Card variant="flat" className="p-8">
              <EmptyState
                icon={<Filter className="h-8 w-8" />}
                title="Nenhum filtro aplicado"
                description="Aplique filtros para refinar os resultados"
                size="sm"
                action={{
                  label: "Aplicar Filtros",
                  variant: "outline"
                }}
              />
            </Card>
          </div>
        </motion.section>
      </div>
    </div>
  )
}
