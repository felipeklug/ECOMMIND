'use client'

import { motion } from 'framer-motion'
import {
  MessageSquare,
  BarChart3,
  Brain,
  Zap,
  Shield,
  DollarSign,
  ArrowRight,
  Sparkles
} from 'lucide-react'

const differentiators = [
  {
    icon: MessageSquare,
    title: "Chat 360 com IA",
    description: "Todos os seus canais em um só lugar. Em poucas semanas, a IA aprende com você e responde 24/7 no WhatsApp, Shopee, Mercado Livre e e-mail.",
    gradient: "from-violet-600 to-purple-500",
    glowColor: "violet-500/30"
  },
  {
    icon: BarChart3,
    title: "Gestão simples",
    description: "Pedidos, estoque e atendimento sem complicação — tudo numa tela só.",
    gradient: "from-purple-500 to-fuchsia-500",
    glowColor: "purple-500/30"
  },
  {
    icon: Brain,
    title: "Inteligência prática",
    description: "Descubra produtos parados, os que mais vendem e receba alertas antes de perder dinheiro.",
    gradient: "from-fuchsia-500 to-violet-600",
    glowColor: "fuchsia-500/30"
  },
  {
    icon: Zap,
    title: "Rápido de usar",
    description: "Configuração guiada e interface que sua equipe entende em minutos.",
    gradient: "from-violet-600 to-cyan-400",
    glowColor: "violet-500/30"
  },
  {
    icon: Shield,
    title: "Segurança de verdade",
    description: "Criptografia, LGPD e auditoria. Seus dados protegidos em nível empresarial.",
    gradient: "from-purple-500 to-cyan-400",
    glowColor: "purple-500/30"
  },
  {
    icon: DollarSign,
    title: "Melhor custo-benefício",
    description: "Mais resultado com menos esforço. Sem letrinhas miúdas.",
    gradient: "from-fuchsia-500 to-purple-500",
    glowColor: "fuchsia-500/30"
  }
]

export function DifferentialsGrid() {
  return (
    <section className="py-20 relative overflow-hidden" id="features">
      {/* Ultra Premium Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950 to-slate-900" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(120,119,198,0.1),transparent_50%)]" />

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
            <span className="text-sm text-purple-400 font-medium">Por que escolher o ECOMMIND?</span>
          </motion.div>

          <h2 className="text-4xl md:text-6xl font-black mb-6 text-white leading-tight">
            A única plataforma que{" "}
            <span className="bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
              une tudo
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
            BI, automação e gestão em uma experiência premium que seus concorrentes não têm
          </p>
        </motion.div>

        {/* Ultra Premium Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
          {differentiators.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: index * 0.15 }}
              viewport={{ once: true }}
              whileHover={{ y: -12, scale: 1.02 }}
              className="group relative"
            >
              {/* Magic UI Card */}
              <div className="relative p-8 bg-black/40 backdrop-blur-2xl border border-white/10 rounded-3xl hover:bg-black/60 transition-all duration-700 overflow-hidden h-full">
                {/* Animated Background */}
                <div className={`absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-0 group-hover:opacity-10 transition-all duration-700 rounded-3xl`} />

                {/* Floating Icon */}
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className={`w-16 h-16 bg-gradient-to-br ${item.gradient} rounded-2xl flex items-center justify-center mb-6 shadow-2xl`}
                >
                  <item.icon className="w-8 h-8 text-white" />
                </motion.div>

                {/* Content */}
                <h3 className="text-2xl font-black text-white mb-4 group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-300 group-hover:bg-clip-text group-hover:text-transparent transition-all duration-500">
                  {item.title}
                </h3>
                <p className="text-gray-400 leading-relaxed mb-6 group-hover:text-gray-300 transition-colors duration-500">
                  {item.description}
                </p>

                {/* Magic UI Arrow */}
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  whileHover={{ x: 0, opacity: 1 }}
                  className={`flex items-center gap-2 text-transparent bg-gradient-to-r ${item.gradient} bg-clip-text font-bold`}
                >
                  <span className="text-sm">Explorar recurso</span>
                  <ArrowRight className="w-4 h-4 text-white/70 group-hover:text-white transition-colors" />
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
