'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Zap, Target, TrendingUp } from 'lucide-react'
import { useState, useEffect } from 'react'
import Link from 'next/link'

const heroVariants = [
  {
    id: 1,
    headline: {
      line1: "Nunca mais",
      line2: "perca venda por",
      line3: "falta de resposta"
    },
    subtitle: "Unifique seus atendimentos e automatize respostas com IA no WhatsApp, Shopee, Mercado Livre e e-mail — tudo num só lugar.",
    cta: "Começar teste grátis",
    icon: Zap,
    gradient: "from-purple-600 to-fuchsia-600",
    glowColor: "purple-500"
  },
  {
    id: 2,
    headline: {
      line1: "Transforme",
      line2: "conversas em",
      line3: "vendas automáticas"
    },
    subtitle: "Nossa IA aprende com seu negócio e responde clientes 24/7, aumentando suas vendas enquanto você dorme.",
    cta: "Aumentar vendas agora",
    icon: Target,
    gradient: "from-violet-600 to-purple-600",
    glowColor: "violet-500"
  },
  {
    id: 3,
    headline: {
      line1: "Pare de",
      line2: "perder dinheiro",
      line3: "com estoque parado"
    },
    subtitle: "Receba alertas inteligentes sobre produtos que não vendem, estoque baixo e oportunidades de lucro que você está perdendo.",
    cta: "Otimizar estoque",
    icon: TrendingUp,
    gradient: "from-fuchsia-600 to-violet-600",
    glowColor: "fuchsia-500"
  }
]

export function RotatingHero() {
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % heroVariants.length)
    }, 8000) // Troca a cada 8 segundos para dar mais tempo de leitura

    return () => clearInterval(interval)
  }, [])

  const currentHero = heroVariants[currentIndex]

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-b from-black via-slate-950 to-black">
      {/* Ultra Premium Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(168,85,247,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(236,72,153,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(139,92,246,0.1),transparent_70%)]" />
      </div>

      {/* Animated Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]" />

      {/* Ultra Premium Navigation */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-6 left-1/2 transform -translate-x-1/2 z-50"
      >
        <div className="flex items-center justify-between gap-8 px-8 py-4 bg-black/20 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-xl flex items-center justify-center shadow-lg">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="font-black text-xl text-white">ECOMMIND</span>
          </div>

          {/* Premium Menu Items */}
          <div className="hidden md:flex items-center gap-6">
            {[
              { label: 'Funcionalidades', href: '#funcionalidades', description: 'Descubra o poder da automação' },
              { label: 'Preços', href: '#precos', description: 'Planos que cabem no seu bolso' },
              { label: 'Sobre', href: '#sobre', description: 'Conheça nossa história' }
            ].map((item, index) => (
              <motion.div
                key={item.href}
                className="group relative"
                whileHover={{ scale: 1.05 }}
              >
                <a
                  href={item.href}
                  className="px-4 py-2 text-gray-300 hover:text-white transition-colors font-medium group-hover:bg-white/5 rounded-lg cursor-pointer"
                >
                  {item.label}
                </a>

                {/* Hover Tooltip */}
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.8 }}
                  whileHover={{ opacity: 1, y: 0, scale: 1 }}
                  className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-3 py-2 bg-black/80 backdrop-blur-xl border border-white/20 rounded-lg text-xs text-gray-300 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all duration-300"
                >
                  {item.description}
                  <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-black/80 border-l border-t border-white/20 rotate-45" />
                </motion.div>
              </motion.div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 text-gray-300 hover:text-white transition-colors font-medium"
              >
                Entrar
              </motion.button>
            </Link>
            <Link href="/signup">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-purple-500/25 transition-all duration-300"
              >
                Teste Grátis
              </motion.button>
            </Link>
          </div>
        </div>
      </motion.nav>

      <div className="container relative z-10 px-6 pt-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-6xl mx-auto"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentHero.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="text-center"
            >
              {/* Ultra Premium Headline */}
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-5xl md:text-7xl lg:text-8xl font-black mb-8 leading-[0.9] tracking-tight"
              >
                <span className="text-white">{currentHero.headline.line1}</span>
                <br />
                <span className="text-white">{currentHero.headline.line2}</span>
                <br />
                <span className="bg-gradient-to-r from-purple-400 via-fuchsia-400 to-purple-600 bg-clip-text text-transparent">
                  {currentHero.headline.line3}
                </span>
              </motion.h1>

              {/* Premium Subtitle */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-xl md:text-2xl text-gray-400 mb-12 max-w-4xl mx-auto leading-relaxed font-light"
              >
                {currentHero.subtitle}
              </motion.p>

              {/* Ultra Premium CTA */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16"
              >
                <Link href="/signup">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`group relative px-8 py-4 bg-gradient-to-r ${currentHero.gradient} text-white font-semibold rounded-2xl shadow-2xl shadow-${currentHero.glowColor}/25 hover:shadow-${currentHero.glowColor}/40 transition-all duration-300`}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-r ${currentHero.gradient} rounded-2xl blur opacity-75 group-hover:opacity-100 transition-opacity`} />
                    <div className="relative flex items-center gap-2">
                      <currentHero.icon className="w-5 h-5" />
                      {currentHero.cta}
                      <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </motion.button>
                </Link>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-8 py-4 bg-white/5 backdrop-blur-sm border border-white/10 text-gray-300 font-semibold rounded-2xl hover:bg-white/10 hover:border-white/20 transition-all duration-300"
                >
                  Ver demonstração
                </motion.button>
              </motion.div>

              {/* Progress Indicators */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.8 }}
                className="flex justify-center gap-2 mb-8"
              >
                {heroVariants.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentIndex(index)}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      index === currentIndex
                        ? `bg-gradient-to-r ${currentHero.gradient}`
                        : 'bg-white/20 hover:bg-white/40'
                    }`}
                  />
                ))}
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Trust Indicators */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.0 }}
            className="flex flex-wrap justify-center gap-8 text-sm text-gray-500"
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <span>14 dias grátis</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <span>Sem cartão de crédito</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <span>Suporte 24/7</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <span>Cancele quando quiser</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
