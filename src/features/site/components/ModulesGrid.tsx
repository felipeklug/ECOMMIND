'use client'

import { motion } from 'framer-motion'
import {
  Database,
  MessageSquare,
  Brain,
  Target,
  Megaphone,
  Zap,
  ArrowRight,
  Sparkles,
  CheckCircle
} from 'lucide-react'

const modules = [
  {
    id: 'core',
    name: 'Core',
    description: 'Base completa para gestão do seu e-commerce com dashboards inteligentes e relatórios em tempo real',
    icon: Database,
    gradient: 'from-violet-600 to-purple-500',
    features: ['Dashboard em tempo real', 'Relatórios avançados', 'Gestão de estoque', 'Controle financeiro']
  },
  {
    id: 'chat360',
    name: 'Chat 360',
    description: 'Atendimento unificado com IA em todos os canais - WhatsApp, Shopee, ML e e-mail',
    icon: MessageSquare,
    gradient: 'from-purple-500 to-fuchsia-500',
    features: ['IA conversacional', 'Multi-canais', 'Automação 24/7', 'Histórico unificado']
  },
  {
    id: 'intelligence',
    name: 'Inteligência de Vendas',
    description: 'BI avançado e insights para aumentar vendas com previsões e análises preditivas',
    icon: Brain,
    gradient: 'from-fuchsia-500 to-violet-600',
    features: ['Análise preditiva', 'Insights automáticos', 'Alertas inteligentes', 'Otimização de preços']
  },
  {
    id: 'planning',
    name: 'Planejamento',
    description: 'Gestão estratégica e planejamento de crescimento com metas e KPIs automatizados',
    icon: Target,
    gradient: 'from-violet-600 to-cyan-400',
    features: ['Metas automáticas', 'KPIs em tempo real', 'Planejamento estratégico', 'Forecasting']
  },
  {
    id: 'marketing',
    name: 'Marketing Ads',
    description: 'Automação e otimização de campanhas publicitárias com ROI maximizado',
    icon: Megaphone,
    gradient: 'from-purple-500 to-cyan-400',
    features: ['Campanhas automáticas', 'Otimização de ROI', 'A/B Testing', 'Multi-plataforma']
  },
  {
    id: 'operations',
    name: 'Operações',
    description: 'Automação de processos e operações do dia a dia com workflows inteligentes',
    icon: Zap,
    gradient: 'from-fuchsia-500 to-purple-500',
    features: ['Workflows automáticos', 'Integração total', 'Processos otimizados', 'Eficiência máxima']
  }
]

export function ModulesGrid() {
  return (
    <section className="py-20 relative overflow-hidden bg-gradient-to-b from-slate-900 to-black">
      {/* Ultra Premium Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(120,119,198,0.1),transparent_50%)]" />

      <div className="container relative z-10 px-6">
        {/* Premium Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/20 rounded-full mb-6"
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-purple-400 font-medium">Módulos Inteligentes</span>
          </motion.div>

          <h2 className="text-4xl md:text-6xl font-black mb-6 text-white leading-tight">
            Ecossistema completo para{" "}
            <span className="bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
              seu crescimento
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Cada módulo foi pensado para resolver problemas reais do seu e-commerce
          </p>
        </motion.div>

        {/* Ultra Premium Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {modules.map((module, index) => (
            <motion.div
              key={module.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -8, scale: 1.02 }}
              className="group relative"
            >
              {/* Magic UI Card */}
              <div className="relative p-8 bg-black/40 backdrop-blur-2xl border border-white/10 rounded-3xl hover:bg-black/60 transition-all duration-700 overflow-hidden h-full">
                {/* Animated Background */}
                <div className={`absolute inset-0 bg-gradient-to-br ${module.gradient} opacity-0 group-hover:opacity-10 transition-all duration-700 rounded-3xl`} />

                {/* Floating Icon */}
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className={`w-16 h-16 bg-gradient-to-br ${module.gradient} rounded-2xl flex items-center justify-center mb-6 shadow-2xl`}
                >
                  <module.icon className="w-8 h-8 text-white" />
                </motion.div>

                {/* Content */}
                <h3 className="text-2xl font-black text-white mb-4 group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-300 group-hover:bg-clip-text group-hover:text-transparent transition-all duration-500">
                  {module.name}
                </h3>
                <p className="text-gray-400 leading-relaxed mb-6 group-hover:text-gray-300 transition-colors duration-500">
                  {module.description}
                </p>

                {/* Features List */}
                <div className="space-y-2 mb-6">
                  {module.features.map((feature, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 + i * 0.1 }}
                      className="flex items-center gap-2"
                    >
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      <span className="text-sm text-gray-400">{feature}</span>
                    </motion.div>
                  ))}
                </div>

                {/* Magic UI Arrow */}
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  whileHover={{ x: 0, opacity: 1 }}
                  className={`flex items-center gap-2 text-transparent bg-gradient-to-r ${module.gradient} bg-clip-text font-bold`}
                >
                  <span className="text-sm">Explorar módulo</span>
                  <ArrowRight className="w-4 h-4 text-white/70 group-hover:text-white transition-colors" />
                </motion.div>

                {/* Corner Sparkle */}
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                  <Sparkles className="w-4 h-4 text-white/50" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
