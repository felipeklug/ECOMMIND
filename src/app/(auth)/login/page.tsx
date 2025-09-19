'use client'

import { LoginForm } from '@/features/auth/components/LoginForm'
import { motion } from 'framer-motion'
import { Zap, ArrowRight, Sparkles, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useMemo } from 'react'
import { getDailyContent } from '@/lib/daily-content'



export default function LoginPage() {
  const dailyContent = useMemo(() => getDailyContent(), [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-purple-950 to-black overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(168,85,247,0.1),transparent_70%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:100px_100px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]" />
      </div>

      {/* Botão Voltar */}
      <div className="absolute top-6 left-6 z-20">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 bg-black/40 backdrop-blur-sm border border-white/10 rounded-xl text-white hover:bg-black/60 transition-all duration-300"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm font-medium">Voltar</span>
        </Link>
      </div>

      {/* Container Principal - Responsivo */}
      <div className="relative z-10 min-h-screen flex flex-col lg:flex-row">

        {/* Lado Esquerdo - Branding e Mensagem Motivacional */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-12">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-lg w-full text-center lg:text-left"
          >
            {/* Título Principal */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-6 leading-tight">
              Bem-vindo ao
              <br />
              <span className="bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
                Futuro das Vendas
              </span>
            </h1>

            {/* Mensagem Motivacional Diária */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="bg-gradient-to-r from-purple-500/20 to-fuchsia-500/20 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 mb-8"
            >
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-purple-400" />
                <span className="text-purple-300 font-semibold text-sm">Mensagem do Dia</span>
              </div>
              <p className="text-gray-300 leading-relaxed italic">
                "{dailyContent.message.text}"
              </p>
            </motion.div>

            {/* Features Dinâmicas */}
            <div className="space-y-4 text-left">
              {dailyContent.features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.5 + index * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <span className="text-lg">{feature.icon}</span>
                  <div>
                    <span className="text-gray-300 text-sm lg:text-base font-medium">{feature.title}</span>
                    <p className="text-gray-500 text-xs lg:text-sm">{feature.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Lado Direito - Formulário de Login */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-6 lg:p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="w-full max-w-xs"
          >
            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-3xl p-5 sm:p-6 shadow-2xl">

              {/* Header do Formulário */}
              <div className="text-center mb-4">
                <h2 className="text-xl font-black text-white mb-1">
                  Entrar na conta
                </h2>
                <p className="text-gray-400 text-sm">
                  Acesse sua dashboard e continue vendendo
                </p>
              </div>

              {/* Formulário de Login */}
              <div className="space-y-4">
                <LoginForm />

                {/* Links Auxiliares */}
                <div className="text-center space-y-3">
                  <Link
                    href="/forgot-password"
                    className="inline-block text-purple-400 hover:text-purple-300 transition-colors font-medium text-sm"
                  >
                    Esqueci minha senha
                  </Link>

                  {/* Divisor */}
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-white/10" />
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="px-3 bg-black/40 text-gray-400">ou</span>
                    </div>
                  </div>

                  {/* Botão Criar Conta */}
                  <Link
                    href="/signup"
                    className="group inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-purple-500/25 transition-all duration-300 w-full justify-center text-sm"
                  >
                    <span>Criar conta grátis</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>

              {/* Indicadores de Confiança */}
              <div className="mt-4 text-center">
                <div className="flex items-center justify-center gap-3 text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                    <span>Seguro</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                    <span>Suporte 24/7</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
