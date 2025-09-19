import { Button } from '@/components/ui/button'

export function OnboardingWizard() {
  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-h1 font-bold mb-8">Bem-vindo ao ECOMMIND</h1>
      <p className="text-body-lg text-text-muted mb-8">
        Vamos configurar sua conta em alguns passos simples.
      </p>
      <Button size="lg">
        Começar configuração
      </Button>
    </div>
  )
}
