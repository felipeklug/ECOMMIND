'use client'

import { motion } from 'framer-motion'
import { Zap, Users, Target, Award, Heart, Rocket } from 'lucide-react'

const stats = [
  { number: '10K+', label: 'Empresas atendidas', icon: Users },
  { number: '50M+', label: 'Mensagens processadas', icon: Zap },
  { number: '300%', label: 'Aumento médio em vendas', icon: Target },
  { number: '99.9%', label: 'Uptime garantido', icon: Award },
]

const values = [
  {
    icon: Heart,
    title: 'Paixão pelo Cliente',
    description: 'Colocamos nossos clientes no centro de tudo que fazemos, sempre buscando superar expectativas.'
  },
  {
    icon: Rocket,
    title: 'Inovação Constante',
    description: 'Investimos continuamente em tecnologia de ponta para oferecer as melhores soluções do mercado.'
  },
  {
    icon: Users,
    title: 'Trabalho em Equipe',
    description: 'Acreditamos que grandes resultados vêm de equipes unidas e colaborativas.'
  },
  {
    icon: Target,
    title: 'Foco em Resultados',
    description: 'Medimos nosso sucesso pelo sucesso dos nossos clientes e pelo impacto que geramos.'
  }
]

export default function SobrePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-slate-950">
      {/* Hero Section */}
      <section className="pt-32 pb-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(168,85,247,0.1),transparent_70%)]" />
        
        <div className="container relative z-10 px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
              Sobre a{" "}
              <span className="bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
                ECOMMIND
              </span>
            </h1>
            <p className="text-xl text-gray-400 leading-relaxed">
              Transformamos o e-commerce brasileiro com inteligência artificial, 
              automatização inteligente e insights que geram resultados reais.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20">
        <div className="container px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-fuchsia-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-8 h-8 text-white" />
                </div>
                <div className="text-3xl font-black text-white mb-2">{stat.number}</div>
                <div className="text-gray-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20">
        <div className="container px-6">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl md:text-5xl font-black text-white mb-8">
                Nossa Missão
              </h2>
              <p className="text-xl text-gray-400 leading-relaxed mb-12">
                Democratizar o acesso à inteligência artificial para e-commerces de todos os tamanhos, 
                oferecendo ferramentas que antes eram exclusivas de grandes corporações.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20">
        <div className="container px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
              Nossos Valores
            </h2>
            <p className="text-xl text-gray-400">
              Os princípios que guiam cada decisão e ação da ECOMMIND
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 hover:bg-black/60 transition-all duration-500"
              >
                <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-fuchsia-600 rounded-2xl flex items-center justify-center mb-6">
                  <value.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">{value.title}</h3>
                <p className="text-gray-400 leading-relaxed">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center bg-gradient-to-r from-purple-600 to-fuchsia-600 rounded-3xl p-12 max-w-4xl mx-auto"
          >
            <h2 className="text-3xl md:text-4xl font-black text-white mb-6">
              Pronto para transformar seu e-commerce?
            </h2>
            <p className="text-xl text-white/90 mb-8">
              Junte-se a milhares de empresas que já descobriram o poder da ECOMMIND
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-white text-purple-600 font-bold px-8 py-4 rounded-2xl shadow-2xl hover:shadow-white/25 transition-all duration-300"
            >
              Começar Teste Grátis
            </motion.button>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
