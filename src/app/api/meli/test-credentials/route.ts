import { NextRequest, NextResponse } from 'next/server'
import { getMercadoLivreConfig } from '@/lib/integrations/mercado-livre/client'

export async function GET(request: NextRequest) {
  try {
    const config = getMercadoLivreConfig()
    
    // Verificar se as credenciais estão configuradas
    const hasCredentials = !!(config.clientId && config.clientSecret)
    const isPlaceholder = config.clientId === 'your_real_ml_client_id_here' || 
                         config.clientId === 'mock-ml-client'
    
    // Testar se as credenciais são válidas fazendo uma chamada simples
    let credentialsValid = false
    let errorMessage = ''
    
    if (hasCredentials && !isPlaceholder) {
      try {
        // Fazer uma chamada simples para verificar se as credenciais são válidas
        const testUrl = `https://api.mercadolibre.com/sites/MLB/categories`
        const response = await fetch(testUrl)
        credentialsValid = response.ok
        
        if (!response.ok) {
          errorMessage = `API test failed: ${response.status} ${response.statusText}`
        }
      } catch (error) {
        errorMessage = `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }
    
    return NextResponse.json({
      hasCredentials,
      isPlaceholder,
      credentialsValid,
      errorMessage,
      clientIdLength: config.clientId?.length || 0,
      clientSecretLength: config.clientSecret?.length || 0,
      redirectUri: config.redirectUri,
      authUrl: hasCredentials && !isPlaceholder ?
        `https://auth.mercadolivre.com.br/authorization?response_type=code&client_id=${config.clientId}&redirect_uri=${encodeURIComponent(config.redirectUri)}&scope=offline_access+read+write` :
        null
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to test credentials',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
