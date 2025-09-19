'use client'

import { motion } from 'framer-motion'
import { TrendingUp, Users, Clock, Target, DollarSign, Shield, Sparkles } from 'lucide-react'

const numbers = [
  {
    value: "500+",
    label: "Empresas ativas",
    description: "Confiando no ECOMMIND para crescer",
    icon: Users,
    gradient: "from-violet-600 to-purple-500"
  },
  {
    value: "23%",
    label: "Aumento médio de margem",
    description: "Resultado comprovado em 6 meses",
    icon: TrendingUp,
    gradient: "from-purple-500 to-fuchsia-500"
  },
  {
    value: "20h/sem",
    label: "Tempo economizado",
    description: "Por usuário com automação IA",
    icon: Clock,
    gradient: "from-fuchsia-500 to-violet-600"
  },
  {
    value: "94%",
    label: "Precisão de previsões",
    description: "IA treinada com dados reais",
    icon: Target,
    gradient: "from-violet-600 to-cyan-400"
  },
  {
    value: "340%",
    label: "ROI médio em 12 meses",
    description: "Retorno garantido do investimento",
    icon: DollarSign,
    gradient: "from-purple-500 to-cyan-400"
  },
  {
    value: "99.9%",
    label: "Uptime garantido",
    description: "Disponibilidade empresarial",
    icon: Shield,
    gradient: "from-fuchsia-500 to-purple-500"
  }
]

export function NumbersThatMatter() {
  return (
    <section className="py-16 relative overflow-hidden bg-gradient-to-b from-black to-slate-950">
      {/* Ultra Premium Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(168,85,247,0.1),transparent_70%)]" />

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
            <span className="text-sm text-purple-400 font-medium">Resultados Comprovados</span>
          </motion.div>

          <h2 className="text-4xl md:text-6xl font-black mb-6 text-white leading-tight">
            Números que{" "}
            <span className="bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
              realmente importam
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Dados reais de empresas que transformaram seus resultados com o ECOMMIND
          </p>
        </motion.div>

        {/* Ultra Premium Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {numbers.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -8, scale: 1.02 }}
              className="group relative"
            >
              {/* Magic UI Card */}
              <div className="relative p-8 bg-black/40 backdrop-blur-2xl border border-white/10 rounded-3xl hover:bg-black/60 transition-all duration-700 overflow-hidden text-center">
                {/* Animated Background */}
                <div className={`absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-0 group-hover:opacity-10 transition-all duration-700 rounded-3xl`} />

                {/* Floating Icon */}
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className={`w-16 h-16 bg-gradient-to-br ${item.gradient} rounded-2xl flex items-center justify-center mb-6 mx-auto shadow-2xl`}
                >
                  <item.icon className="w-8 h-8 text-white" />
                </motion.div>

                {/* Number */}
                <motion.div
                  initial={{ scale: 0.8 }}
                  whileInView={{ scale: 1 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className={`text-5xl md:text-6xl font-black mb-4 bg-gradient-to-r ${item.gradient} bg-clip-text text-transparent`}
                >
                  {item.value}
                </motion.div>

                {/* Label */}
                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-gray-200 transition-colors duration-500">
                  {item.label}
                </h3>

                {/* Description */}
                <p className="text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors duration-500">
                  {item.description}
                </p>

                {/* Glow Effect */}
                <div className={`absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-0 group-hover:opacity-5 transition-all duration-700 rounded-3xl blur-xl`} />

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
