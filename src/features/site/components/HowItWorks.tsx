'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'

const steps = [
  "Conectar ERP & Canais — Bling, Shopee, Mercado Livre e WhatsApp.",
  "Onboarding & Preferências — metas, alertas e preferências do seu negócio.",
  "Sincronizar Dados — histórico e tempo real.",
  "IA Gera Respostas — aprende com você e assume o atendimento 24/7.",
  "Missões & Resultados — você acompanha o que muda no caixa."
]

export function HowItWorks() {
  return (
    <section className="py-16 relative overflow-hidden bg-gradient-to-b from-black to-slate-950">
      <div className="container relative z-10 px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-violet-500/10 border border-violet-500/20 rounded-full mb-6"
          >
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span className="text-sm text-violet-400 font-medium">Processo Simples</span>
          </motion.div>

          <h2 className="text-4xl md:text-5xl font-black mb-4 text-white leading-tight">
            Como{" "}
            <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              funciona
            </span>
          </h2>
        </motion.div>

        {/* Steps */}
        <div className="max-w-4xl mx-auto">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="flex items-start gap-6 mb-6 last:mb-0"
            >
              {/* Step Number */}
              <motion.div
                whileHover={{ scale: 1.1 }}
                className="w-10 h-10 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white flex items-center justify-center font-bold text-lg flex-shrink-0"
              >
                {index + 1}
              </motion.div>

              {/* Step Content */}
              <div className="flex-1">
                <p className="text-lg text-gray-300 leading-relaxed">{step}</p>
              </div>

              {/* Arrow (except last item) */}
              {index < steps.length - 1 && (
                <ArrowRight className="w-5 h-5 text-violet-400 mt-2 flex-shrink-0" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
