'use client'

import { motion } from 'framer-motion'
import { Users, Target, Zap, TrendingUp, Award, Globe } from 'lucide-react'

const stats = [
  {
    icon: Users,
    value: "10.000+",
    label: "Empresas atendidas",
    description: "Empreendedores que já transformaram seus negócios"
  },
  {
    icon: TrendingUp,
    value: "300%",
    label: "Aumento médio em vendas",
    description: "Crescimento comprovado com automação inteligente"
  },
  {
    icon: Zap,
    value: "24/7",
    label: "Atendimento automatizado",
    description: "Sua IA trabalhando enquanto você dorme"
  },
  {
    icon: Award,
    value: "98%",
    label: "Satisfação dos clientes",
    description: "Aprovação comprovada pelos usuários"
  }
]

const values = [
  {
    icon: Target,
    title: "Foco no Resultado",
    description: "Cada funcionalidade é pensada para gerar mais vendas e reduzir custos operacionais."
  },
  {
    icon: Zap,
    title: "Inovação Constante",
    description: "Sempre na vanguarda da tecnologia, trazendo as melhores soluções de IA para o e-commerce."
  },
  {
    icon: Globe,
    title: "Democratização da IA",
    description: "Tornamos a inteligência artificial acessível para empresas de todos os tamanhos."
  }
]

export function AboutSection() {
  return (
    <section id="sobre" className="py-24 bg-gradient-to-b from-black via-slate-950 to-black relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(168,85,247,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(236,72,153,0.1),transparent_50%)]" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <h2 className="text-4xl md:text-6xl font-black text-white mb-6">
            Sobre a{' '}
            <span className="bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
              ECOMMIND
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Somos pioneiros em inteligência artificial para e-commerce, transformando a forma como empresas 
            vendem online através de automação inteligente e insights preditivos.
          </p>
        </motion.div>

        {/* Mission Statement */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
          className="bg-gradient-to-r from-purple-900/20 to-fuchsia-900/20 backdrop-blur-sm border border-white/10 rounded-3xl p-12 mb-20"
        >
          <div className="text-center">
            <h3 className="text-3xl font-bold text-white mb-6">Nossa Missão</h3>
            <p className="text-xl text-gray-300 leading-relaxed max-w-4xl mx-auto">
              Democratizar o acesso à inteligência artificial no e-commerce, permitindo que empresas de todos os 
              tamanhos automatizem vendas, otimizem operações e maximizem lucros através de tecnologia de ponta 
              e insights orientados por dados.
            </p>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 * index }}
              viewport={{ once: true }}
              className="text-center group"
            >
              <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-fuchsia-600 rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <stat.icon className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-4xl font-black text-white mb-2">{stat.value}</h4>
              <h5 className="text-lg font-semibold text-purple-400 mb-2">{stat.label}</h5>
              <p className="text-gray-400 text-sm">{stat.description}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Values */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          viewport={{ once: true }}
          className="mb-20"
        >
          <h3 className="text-3xl font-bold text-white text-center mb-12">Nossos Valores</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 * index }}
                viewport={{ once: true }}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300"
              >
                <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-fuchsia-600 rounded-xl mb-6 flex items-center justify-center">
                  <value.icon className="w-6 h-6 text-white" />
                </div>
                <h4 className="text-xl font-bold text-white mb-4">{value.title}</h4>
                <p className="text-gray-400 leading-relaxed">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Team Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h3 className="text-3xl font-bold text-white mb-6">Equipe de Especialistas</h3>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed mb-12">
            Nossa equipe é formada por especialistas em IA, e-commerce e desenvolvimento de software, 
            unidos pela paixão de transformar negócios através da tecnologia.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Especialistas em IA",
                description: "PhDs e mestres em machine learning e processamento de linguagem natural",
                icon: "🧠"
              },
              {
                name: "Veteranos do E-commerce",
                description: "Mais de 15 anos de experiência em marketplaces e vendas online",
                icon: "🛒"
              },
              {
                name: "Desenvolvedores Full-Stack",
                description: "Arquitetos de software especializados em sistemas escaláveis",
                icon: "⚡"
              }
            ].map((team, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 * index }}
                viewport={{ once: true }}
                className="bg-gradient-to-br from-purple-900/20 to-fuchsia-900/20 backdrop-blur-sm border border-white/10 rounded-2xl p-8"
              >
                <div className="text-4xl mb-4">{team.icon}</div>
                <h4 className="text-xl font-bold text-white mb-4">{team.name}</h4>
                <p className="text-gray-400">{team.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
