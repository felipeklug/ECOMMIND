import { ForgotForm } from '@/features/auth/components/ForgotForm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Link from 'next/link'

export default function ForgotPasswordPage() {
  return (
    <Card variant="glass">
      <CardHeader className="text-center">
        <div className="w-12 h-12 bg-brand-1 rounded-lg mx-auto mb-4 flex items-center justify-center">
          <span className="text-white font-bold text-xl">E</span>
        </div>
        <CardTitle className="text-h2">Recuperar senha</CardTitle>
        <p className="text-body text-text-muted">
          Digite seu email para receber o link de recuperação
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <ForgotForm />
        
        <div className="text-center">
          <Link 
            href="/login" 
            className="text-body-sm text-brand-1 hover:text-brand-2 transition-colors"
          >
            ← Voltar ao login
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
