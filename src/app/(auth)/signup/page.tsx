import { SignupForm } from '@/features/auth/components/SignupForm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Link from 'next/link'

export default function SignupPage() {
  return (
    <Card variant="glass">
      <CardHeader className="text-center">
        <div className="w-12 h-12 bg-brand-1 rounded-lg mx-auto mb-4 flex items-center justify-center">
          <span className="text-white font-bold text-xl">E</span>
        </div>
        <CardTitle className="text-h2">Criar conta</CardTitle>
        <p className="text-body text-text-muted">
          Comece sua jornada com o ECOMMIND
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <SignupForm />
        
        <div className="text-center">
          <p className="text-body-sm text-text-muted">
            Já tem uma conta?{' '}
            <Link 
              href="/login" 
              className="text-brand-1 hover:text-brand-2 transition-colors"
            >
              Entrar
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
