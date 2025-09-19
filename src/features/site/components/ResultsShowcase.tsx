'use client'

import { motion } from 'framer-motion'
import { TrendingUp, Clock, Package, DollarSign, Zap, Target, Sparkles } from 'lucide-react'

const results = [
  {
    icon: Clock,
    metric: "-30%",
    title: "Tempo de Atendimento",
    description: "Redução no tempo de resposta"
  },
  {
    icon: TrendingUp,
    metric: "+12%",
    title: "Aumento da Margem",
    description: "Melhoria na rentabilidade"
  },
  {
    icon: Package,
    metric: "-25%",
    title: "Ruptura de Estoque",
    description: "Redução de produtos em falta"
  },
  {
    icon: DollarSign,
    metric: "+28%",
    title: "Crescimento em Vendas",
    description: "Aumento no faturamento"
  },
  {
    icon: Zap,
    metric: "+35%",
    title: "Produtividade",
    description: "Aumento na eficiência"
  },
  {
    icon: Target,
    metric: "+45%",
    title: "ROI de Campanhas",
    description: "Melhoria no retorno"
  }
]

export function ResultsShowcase() {
  return (
    <section className="py-20 relative overflow-hidden bg-gradient-to-b from-slate-950 to-black">
      <div className="container relative z-10 px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-violet-500/10 border border-violet-500/20 rounded-full mb-6"
          >
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span className="text-sm text-violet-400 font-medium">Resultados Comprovados</span>
          </motion.div>

          <h2 className="text-4xl md:text-5xl font-black mb-4 text-white leading-tight">
            Resultados{" "}
            <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              reais
            </span>
          </h2>
        </motion.div>

        {/* Results Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((result, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -4 }}
              className="group relative"
            >
              <div className="relative p-6 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl hover:bg-black/60 transition-all duration-500 text-center">
                {/* Icon */}
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className="w-12 h-12 bg-gradient-to-r from-violet-600 to-purple-500 rounded-xl flex items-center justify-center mb-4 mx-auto"
                >
                  <result.icon className="w-6 h-6 text-white" />
                </motion.div>

                {/* Metric */}
                <div className="text-3xl font-black bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent mb-2">
                  {result.metric}
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold text-white mb-2">
                  {result.title}
                </h3>

                {/* Description */}
                <p className="text-gray-400 text-sm">
                  {result.description}
                </p>

                {/* Hover Glow */}
                <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
