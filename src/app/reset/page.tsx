"use client"

import { useState } from 'react'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { LogoLockup } from '@/components/brand'
import { TextField, FormSection } from '@/components/core'
import { fadeInUp } from '@/lib/motion'
import { ArrowLeft, CheckCircle, AlertCircle, Mail } from 'lucide-react'
import Link from 'next/link'

export default function ResetPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  
  const supabase = createClient()

  const handleInputChange = (value: string) => {
    setEmail(value)
    setError('')
  }

  const validateForm = () => {
    if (!email.trim()) {
      setError('Email é obrigatório')
      return false
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Email inválido')
      return false
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    setLoading(true)
    setError('')

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?type=recovery`,
      })

      if (error) {
        setError('Erro ao enviar email de recuperação. Tente novamente.')
        return
      }

      setSuccess(true)
    } catch (err) {
      setError('Erro inesperado. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <motion.div
          variants={fadeInUp}
          initial="initial"
          animate="animate"
          className="w-full max-w-md"
        >
          <Card variant="elevated" className="text-center">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-brand-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="w-8 h-8 text-brand-400" />
              </div>
              <h2 className="text-h3 font-semibold text-text-100 mb-2">
                Email enviado!
              </h2>
              <p className="text-body text-text-400 mb-6">
                Enviamos um link de recuperação para <strong>{email}</strong>. 
                Verifique sua caixa de entrada e spam.
              </p>
              <div className="space-y-3">
                <Button variant="outline" asChild className="w-full">
                  <Link href="/login">
                    Voltar ao login
                  </Link>
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={() => setSuccess(false)}
                  className="w-full"
                >
                  Tentar outro email
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-950 via-brand-900 to-surface opacity-90" />
        <motion.div
          className="absolute top-1/3 left-1/3 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      <div className="relative z-10 flex min-h-screen">
        {/* Left Side - Form */}
        <div className="flex-1 flex items-center justify-center p-6">
          <motion.div
            variants={fadeInUp}
            initial="initial"
            animate="animate"
            className="w-full max-w-md"
          >
            {/* Back to Login */}
            <Link 
              href="/login"
              className="inline-flex items-center text-text-400 hover:text-text-200 transition-colors mb-8"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar ao login
            </Link>

            <Card variant="elevated">
              <CardHeader className="text-center">
                <div className="flex justify-center mb-4">
                  <LogoLockup size="default" variant="gradient" />
                </div>
                <CardTitle className="text-h2">Recuperar senha</CardTitle>
                <CardDescription>
                  Digite seu email para receber um link de recuperação
                </CardDescription>
              </CardHeader>

              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <FormSection>
                    <TextField
                      label="Email"
                      type="email"
                      placeholder="seu@email.com"
                      required
                      hint="Enviaremos um link de recuperação para este email"
                      inputProps={{
                        value: email,
                        onChange: (e) => handleInputChange(e.target.value),
                        disabled: loading,
                        autoComplete: 'email'
                      }}
                    />
                  </FormSection>

                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    loading={loading}
                    disabled={loading}
                  >
                    {loading ? 'Enviando...' : 'Enviar link de recuperação'}
                  </Button>

                  <div className="text-center">
                    <p className="text-caption text-text-400">
                      Lembrou da senha?{' '}
                      <Link 
                        href="/login" 
                        className="text-brand-400 hover:text-brand-300 font-medium"
                      >
                        Fazer login
                      </Link>
                    </p>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Right Side - Help */}
        <div className="hidden lg:flex flex-1 items-center justify-center p-12 bg-surface-2/50">
          <motion.div
            variants={fadeInUp}
            initial="initial"
            animate="animate"
            transition={{ delay: 0.2 }}
            className="max-w-lg"
          >
            <h2 className="text-h2 font-semibold text-text-100 mb-6">
              Precisa de ajuda?
            </h2>
            <p className="text-body text-text-400 mb-8">
              Não se preocupe, isso acontece com todos. Vamos te ajudar a recuperar o acesso à sua conta.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-brand-600/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-brand-400 font-bold text-sm">1</span>
                </div>
                <div>
                  <h3 className="font-medium text-text-200 mb-1">Digite seu email</h3>
                  <p className="text-caption text-text-400">
                    Use o mesmo email que você cadastrou na sua conta
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-brand-600/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-brand-400 font-bold text-sm">2</span>
                </div>
                <div>
                  <h3 className="font-medium text-text-200 mb-1">Verifique seu email</h3>
                  <p className="text-caption text-text-400">
                    Enviamos um link seguro para redefinir sua senha
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-brand-600/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-brand-400 font-bold text-sm">3</span>
                </div>
                <div>
                  <h3 className="font-medium text-text-200 mb-1">Crie uma nova senha</h3>
                  <p className="text-caption text-text-400">
                    Clique no link e defina uma nova senha segura
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 p-4 bg-brand-900/50 rounded-xl border border-brand-800">
              <h4 className="font-medium text-text-200 mb-2">Não recebeu o email?</h4>
              <p className="text-caption text-text-400 mb-3">
                Verifique sua pasta de spam ou lixo eletrônico. O email pode levar alguns minutos para chegar.
              </p>
              <p className="text-caption text-text-400">
                Ainda com problemas? Entre em contato conosco em{' '}
                <a href="mailto:suporte@ecommind.com.br" className="text-brand-400 hover:text-brand-300">
                  suporte@ecommind.com.br
                </a>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
