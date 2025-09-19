'use client'

import { motion } from 'framer-motion'
import { Check, Star, Zap, Crown, Rocket } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

export function PricingSection() {
  const [isAnnual, setIsAnnual] = useState(false)
  const plans = [
    {
      name: "Starter",
      monthlyPrice: "97",
      annualPrice: "77",
      description: "Perfeito para começar",
      storage: "1 GB",
      tickets: "500 tickets/mês",
      includes: [
        "2 usuários",
        "Bling ERP integrado",
        "WhatsApp Business",
        "Core + BI Básico",
        "Suporte por email"
      ],
      cta: "Começar Grátis",
      icon: Zap,
      popular: false,
      gradient: "from-violet-600 to-purple-500"
    },
    {
      name: "Professional",
      monthlyPrice: "197",
      annualPrice: "157",
      description: "Mais vendido",
      storage: "5 GB",
      tickets: "2.000 tickets/mês",
      includes: [
        "5 usuários",
        "Todas integrações principais",
        "IA avançada 24/7",
        "Todos os módulos",
        "Suporte prioritário",
        "Onboarding guiado"
      ],
      cta: "Testar Grátis",
      icon: Crown,
      popular: true,
      gradient: "from-purple-500 to-fuchsia-500"
    },
    {
      name: "Scale",
      monthlyPrice: "397",
      annualPrice: "317",
      description: "Para empresas em crescimento",
      storage: "20 GB",
      tickets: "10.000 tickets/mês",
      includes: [
        "15 usuários",
        "APIs customizadas",
        "White-label disponível",
        "Gerente de sucesso dedicado",
        "SLA 99.9%",
        "Treinamento personalizado"
      ],
      cta: "Começar Agora",
      icon: Rocket,
      popular: false,
      gradient: "from-fuchsia-500 to-violet-600"
    }
  ]

  return (
    <section className="py-32 relative overflow-hidden" id="pricing">
      {/* Ultra Premium Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 to-slate-950" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(120,119,198,0.1),transparent_50%)]" />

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
            <Star className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-purple-400 font-medium">Planos transparentes</span>
          </motion.div>

          <h2 className="text-4xl md:text-6xl font-black mb-6 text-white leading-tight">
            Planos que{" "}
            <span className="bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
              crescem com você
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed mb-8">
            Todos os planos incluem 14 dias grátis • Sem cartão de crédito • Cancele quando quiser
          </p>

          {/* Toggle Mensal/Anual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="flex items-center justify-center gap-4 mb-12"
          >
            <span className={`text-lg font-medium transition-colors ${!isAnnual ? 'text-white' : 'text-gray-400'}`}>
              Mensal
            </span>
            <motion.button
              onClick={() => setIsAnnual(!isAnnual)}
              className={`relative w-16 h-8 rounded-full transition-colors duration-300 ${
                isAnnual ? 'bg-gradient-to-r from-purple-600 to-fuchsia-600' : 'bg-gray-600'
              }`}
              whileTap={{ scale: 0.95 }}
            >
              <motion.div
                className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-lg"
                animate={{ x: isAnnual ? 32 : 4 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            </motion.button>
            <div className="flex items-center gap-2">
              <span className={`text-lg font-medium transition-colors ${isAnnual ? 'text-white' : 'text-gray-400'}`}>
                Anual (2 meses grátis)
              </span>
              {isAnnual && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="px-2 py-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold rounded-full"
                >
                  -20%
                </motion.div>
              )}
            </div>
          </motion.div>


        </motion.div>

        {/* Ultra Premium Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -4 }}
              className={`group relative ${plan.popular ? 'md:scale-105' : ''}`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  viewport={{ once: true }}
                  className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10"
                >
                  <div className="px-4 py-2 bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white text-sm font-bold rounded-full shadow-lg">
                    ⭐ Mais Popular
                  </div>
                </motion.div>
              )}

              {/* Premium Card */}
              <div className={`relative p-8 bg-black/40 backdrop-blur-xl border rounded-3xl transition-all duration-500 overflow-hidden h-full ${
                plan.popular
                  ? 'border-violet-500/30 bg-black/60'
                  : 'border-white/10 hover:border-violet-500/20'
              }`}>

                {/* Gradient Glow for Popular */}
                {plan.popular && (
                  <div className="absolute inset-0 bg-gradient-to-r from-violet-600/10 to-fuchsia-500/10 rounded-3xl" />
                )}

                {/* Icon */}
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 ${
                    plan.popular
                      ? 'bg-gradient-to-r from-violet-600 to-fuchsia-500'
                      : 'bg-gradient-to-r from-violet-600 to-purple-500'
                  }`}
                >
                  <plan.icon className="w-8 h-8 text-white" />
                </motion.div>

                {/* Plan Info */}
                <div className="relative z-10 flex flex-col h-full">
                  <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                  <p className="text-gray-400 mb-6">{plan.description}</p>

                  {/* Price */}
                  <div className="mb-8">
                    <div className="flex items-baseline gap-1">
                      <span className="text-sm text-gray-400">R$</span>
                      <motion.span
                        key={isAnnual ? 'annual' : 'monthly'}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="text-5xl font-black text-white"
                      >
                        {isAnnual ? plan.annualPrice : plan.monthlyPrice}
                      </motion.span>
                      <span className="text-gray-400">/mês</span>
                    </div>
                    {isAnnual && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-center gap-2 mt-2"
                      >
                        <span className="text-sm text-gray-500 line-through">
                          R$ {plan.monthlyPrice}/mês
                        </span>
                        <span className="text-sm text-green-400 font-medium">
                          Economize 20%
                        </span>
                      </motion.div>
                    )}
                    <p className="text-sm text-gray-500 mt-1">{plan.storage} • {plan.tickets}</p>
                  </div>

                  {/* Features */}
                  <ul className="space-y-4 mb-8 flex-grow">
                    {plan.includes.map((feature, idx) => (
                      <motion.li
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: idx * 0.1 }}
                        viewport={{ once: true }}
                        className="flex items-center gap-3 text-gray-300"
                      >
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                          plan.popular ? 'bg-purple-600' : 'bg-gray-600'
                        }`}>
                          <Check className="w-3 h-3 text-white" />
                        </div>
                        <span>{feature}</span>
                      </motion.li>
                    ))}
                  </ul>

                  {/* CTA Button */}
                  <div className="mt-auto">
                    <Link href={plan.name === 'Scale' ? '/contact' : '/signup'}>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`w-full py-4 font-semibold rounded-2xl transition-all duration-300 ${
                          plan.popular
                            ? 'bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white shadow-2xl shadow-violet-500/25 hover:shadow-violet-500/40'
                            : 'bg-gradient-to-r from-violet-600 to-purple-500 text-white border border-violet-500/20 hover:border-violet-500/40'
                        }`}
                      >
                        {plan.cta}
                      </motion.button>
                    </Link>
                  </div>
                </div>

                {/* Hover Effect Border */}
                <div className="absolute inset-0 rounded-3xl border-2 border-transparent group-hover:border-violet-500/20 transition-all duration-500" />
              </div>
            </motion.div>
          ))}
        </div>


      </div>
    </section>
  )
}
