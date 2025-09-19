'use client'

import { motion } from 'framer-motion'
import { Shield, Lock, Eye, Database, Key, HardDrive, CheckCircle, Sparkles } from 'lucide-react'

const securityFeatures = [
  {
    title: "Conformidade LGPD",
    description: "100% em conformidade com a Lei Geral de Proteção de Dados",
    icon: Shield,
    gradient: "from-violet-600 to-purple-500"
  },
  {
    title: "Criptografia AES-256",
    description: "Criptografia militar para proteger todos os seus dados",
    icon: Lock,
    gradient: "from-purple-500 to-fuchsia-500"
  },
  {
    title: "RLS",
    description: "Row Level Security para isolamento total de dados",
    icon: Eye,
    gradient: "from-fuchsia-500 to-violet-600"
  },
  {
    title: "Logs Seguros",
    description: "Auditoria completa de todas as ações do sistema",
    icon: Database,
    gradient: "from-violet-600 to-cyan-400"
  },
  {
    title: "SSO Empresarial",
    description: "Single Sign-On para máxima segurança corporativa",
    icon: Key,
    gradient: "from-purple-500 to-cyan-400"
  },
  {
    title: "Backups Automáticos",
    description: "Backups criptografados a cada 15 minutos",
    icon: HardDrive,
    gradient: "from-fuchsia-500 to-purple-500"
  }
]

export function SecuritySection() {
  return (
    <section className="py-16 relative overflow-hidden bg-gradient-to-b from-slate-950 to-black">
      {/* Ultra Premium Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_70%,rgba(34,197,94,0.1),transparent_50%)]" />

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
            className="inline-flex items-center gap-2 px-4 py-2 bg-violet-500/10 border border-violet-500/20 rounded-full mb-6"
          >
            <Shield className="w-4 h-4 text-violet-400" />
            <span className="text-sm text-violet-400 font-medium">Segurança Empresarial</span>
          </motion.div>

          <h2 className="text-4xl md:text-6xl font-black mb-6 text-white leading-tight">
            Seus dados protegidos com{" "}
            <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              segurança militar
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Certificações internacionais e tecnologia de ponta para proteger o que mais importa
          </p>
        </motion.div>

        {/* Ultra Premium Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {securityFeatures.map((feature, index) => (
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
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-all duration-700 rounded-3xl`} />

                {/* Floating Icon */}
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className={`w-20 h-20 bg-gradient-to-br ${feature.gradient} rounded-3xl flex items-center justify-center mb-6 mx-auto shadow-2xl`}
                >
                  <feature.icon className="w-10 h-10 text-white" />
                </motion.div>

                {/* Content */}
                <h3 className="text-2xl font-black text-white mb-4 group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-300 group-hover:bg-clip-text group-hover:text-transparent transition-all duration-500">
                  {feature.title}
                </h3>
                <p className="text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors duration-500">
                  {feature.description}
                </p>

                {/* Check Icon */}
                <motion.div
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  transition={{ delay: index * 0.1 + 0.3 }}
                  className="absolute top-4 right-4"
                >
                  <CheckCircle className="w-6 h-6 text-green-400" />
                </motion.div>

                {/* Glow Effect */}
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 transition-all duration-700 rounded-3xl blur-xl`} />

                {/* Corner Sparkle */}
                <div className="absolute bottom-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                  <Sparkles className="w-4 h-4 text-white/50" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom Trust Indicators */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          viewport={{ once: true }}
          className="text-center mt-16"
        >
          <div className="flex flex-wrap justify-center items-center gap-8 text-gray-400">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-green-400" />
              <span>ISO 27001</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-blue-400" />
              <span>SOC 2 Type II</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-purple-400" />
              <span>LGPD Compliant</span>
            </div>
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-orange-400" />
              <span>99.9% Uptime SLA</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
