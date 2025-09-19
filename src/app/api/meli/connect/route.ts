import { NextRequest, NextResponse } from 'next/server'
import { getMercadoLivreConfig, createMercadoLivreClient } from '@/lib/integrations/mercado-livre/client'

export async function GET(request: NextRequest) {
  try {
    // Verificar se as credenciais estão configuradas
    const config = getMercadoLivreConfig()

    if (!config.clientId || config.clientId === 'your_real_ml_client_id_here' || config.clientId === 'mock-ml-client') {
      return NextResponse.json({
        error: 'Credenciais do Mercado Livre não configuradas. Configure suas credenciais reais no arquivo .env.local:\n\nMERCADO_LIVRE_CLIENT_ID=seu_client_id_real\nMERCADO_LIVRE_CLIENT_SECRET=seu_client_secret_real\n\nObtenha suas credenciais em: https://developers.mercadolivre.com.br/devcenter'
      }, { status: 400 })
    }

    // Configurar URL de redirecionamento
    const redirectUri = `${request.nextUrl.origin}/api/meli/callback`
    const clientConfig = {
      ...config,
      redirectUri
    }

    const client = createMercadoLivreClient(clientConfig)
    const authUrl = client.getAuthUrl()

    return NextResponse.json({
      authUrl
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Erro ao gerar URL de autorização'
    }, { status: 500 })
  }
}
