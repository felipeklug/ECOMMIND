'use client'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/Badge'
import { ArrowRight, Play, Sparkles, Zap, Shield, MessageCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { useState, useEffect } from 'react'

const bannerVariations = [
  {
    title: "Nunca mais perca venda por falta de resposta",
    subtitle: "Unifique seus atendimentos e automatize respostas com IA no WhatsApp, Shopee, Mercado Livre e e-mail — tudo num só lugar.",
    cta: "Transforme conversas em vendas automáticas"
  },
  {
    title: "Unifique todos os seus canais em um só lugar",
    subtitle: "WhatsApp, Mercado Livre, Shopee, e-mail e muito mais. Gerencie tudo com inteligência artificial que aprende com seu negócio.",
    cta: "Centralize todos os seus canais agora"
  },
  {
    title: "Automatize 80% do seu atendimento",
    subtitle: "Nossa IA responde clientes instantaneamente, qualifica leads e fecha vendas enquanto você dorme. Sem perder o toque humano.",
    cta: "Automatize seu atendimento hoje"
  },
  {
    title: "Aumente suas vendas em até 300%",
    subtitle: "Empresas que usam ECOMMIND vendem 3x mais. Resposta instantânea, follow-up automático e insights que geram resultados reais.",
    cta: "Multiplique suas vendas agora"
  },
  {
    title: "Responda clientes 24/7 com IA",
    subtitle: "Sua loja nunca mais vai dormir. IA que atende, vende e resolve problemas a qualquer hora, em qualquer canal, com precisão humana.",
    cta: "Ative atendimento 24/7 agora"
  }
]

export function Hero() {
  const [currentVariation, setCurrentVariation] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentVariation((prev) => (prev + 1) % bannerVariations.length)
    }, 6000) // Troca a cada 6 segundos para transição mais suave

    return () => clearInterval(interval)
  }, [])

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Ultra Premium Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(120,119,198,0.3),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(120,119,198,0.15),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(255,119,198,0.15),transparent_50%)]" />

      {/* Animated Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:100px_100px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]" />



      {/* Ultra Premium Content */}
      <div className="container relative z-10 text-center px-6 pt-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-6xl mx-auto"
        >


          {/* Rotating Headline */}
          <div className="flex items-center justify-center mb-4">
            <AnimatePresence mode="wait">
              <motion.h1
                key={currentVariation}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -30, scale: 0.95 }}
                transition={{
                  duration: 1.2,
                  ease: [0.16, 1, 0.3, 1]
                }}
                className="text-4xl md:text-6xl lg:text-7xl font-black leading-[0.9] tracking-tight text-center"
              >
                <span className="text-white">
                  {bannerVariations[currentVariation].title.split(' ').slice(0, -3).join(' ')}
                </span>
                <br />
                <span className="bg-gradient-to-r from-purple-400 via-fuchsia-400 to-purple-600 bg-clip-text text-transparent">
                  {bannerVariations[currentVariation].title.split(' ').slice(-3).join(' ')}
                </span>
              </motion.h1>
            </AnimatePresence>
          </div>

          {/* Rotating Subtitle */}
          <div className="flex items-center justify-center mb-8">
            <AnimatePresence mode="wait">
              <motion.p
                key={currentVariation}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{
                  duration: 1.0,
                  ease: [0.16, 1, 0.3, 1],
                  delay: 0.2
                }}
                className="text-xl md:text-2xl text-gray-400 max-w-4xl mx-auto leading-relaxed font-light text-center"
              >
                {bannerVariations[currentVariation].subtitle}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Rotating CTA Message */}
          <div className="mb-12 h-16 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentVariation}
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.9 }}
                transition={{
                  duration: 0.8,
                  ease: [0.16, 1, 0.3, 1],
                  delay: 0.4
                }}
                className="text-center"
              >
                <div className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-purple-600/20 to-fuchsia-600/20 border border-purple-500/30 rounded-full backdrop-blur-sm">
                  <Sparkles className="w-5 h-5 text-purple-400" />
                  <span className="text-lg font-semibold text-white">
                    {bannerVariations[currentVariation].cta}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Ultra Premium CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.0 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16"
          >
            <Link href="/signup">
              <motion.button
                data-cta-primary
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="group relative px-8 py-4 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white font-semibold rounded-2xl shadow-2xl shadow-purple-500/25 hover:shadow-purple-500/40 transition-all duration-300"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-fuchsia-600 rounded-2xl blur opacity-75 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex items-center gap-2">
                  Começar teste grátis
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </div>
              </motion.button>
            </Link>


          </motion.div>

          {/* Premium Trust Elements */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="text-gray-500 text-sm font-medium"
          >
            <p>✓ Configuração em 15 minutos • ✓ Sem cartão de crédito • ✓ Suporte 24/7</p>
          </motion.div>
        </motion.div>
      </div>

      {/* Ultra Premium Floating Elements */}
      <motion.div
        animate={{
          y: [0, -20, 0],
          rotate: [0, 5, 0]
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute top-20 right-20 w-32 h-32 bg-gradient-to-r from-purple-500/20 to-fuchsia-500/20 rounded-full blur-xl"
      />

      <motion.div
        animate={{
          y: [0, 15, 0],
          rotate: [0, -3, 0]
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute bottom-20 left-20 w-24 h-24 bg-gradient-to-r from-fuchsia-500/20 to-purple-500/20 rounded-full blur-lg"
      />

      {/* Premium Glow Effects */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-purple-600/10 to-fuchsia-600/10 rounded-full blur-3xl" />
    </section>
  )
}
