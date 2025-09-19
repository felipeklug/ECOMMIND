import { NextRequest, NextResponse } from 'next/server'
import { createMercadoLivreClient, getMercadoLivreConfig } from '@/lib/integrations/mercado-livre/client'

/**
 * GET /api/integrations/mercado-livre/auth
 * Retorna a URL de autorização do Mercado Livre
 */
export async function GET() {
  try {
    const config = getMercadoLivreConfig()
    const client = createMercadoLivreClient(config)
    
    const authUrl = client.getAuthUrl()
    
    return NextResponse.json({
      success: true,
      authUrl
    })
  } catch (error) {
    console.error('Error generating Mercado Livre auth URL:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to generate authorization URL' 
      },
      { status: 500 }
    )
  }
}

/**
 * POST /api/integrations/mercado-livre/auth
 * Troca o código de autorização por tokens de acesso
 */
export async function POST(request: NextRequest) {
  try {
    const { code, userId } = await request.json()
    
    if (!code) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Authorization code is required' 
        },
        { status: 400 }
      )
    }

    const config = getMercadoLivreConfig()
    const client = createMercadoLivreClient(config)
    
    // Troca o código por tokens
    const tokens = await client.getAccessToken(code)
    
    // TODO: Salvar tokens no banco de dados associados ao usuário
    // await saveUserIntegration(userId, 'mercado_livre', {
    //   access_token: tokens.access_token,
    //   refresh_token: tokens.refresh_token,
    //   user_id: tokens.user_id,
    //   expires_at: new Date(Date.now() + tokens.expires_in * 1000)
    // })
    
    // Configurar cliente com tokens para buscar informações do usuário
    client.config.accessToken = tokens.access_token
    client.config.userId = tokens.user_id
    
    const userInfo = await client.getUserInfo()
    
    return NextResponse.json({
      success: true,
      data: {
        user_id: tokens.user_id,
        nickname: userInfo.nickname,
        email: userInfo.email,
        country: userInfo.country_id,
        expires_in: tokens.expires_in
      }
    })
  } catch (error) {
    console.error('Error exchanging Mercado Livre authorization code:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to exchange authorization code' 
      },
      { status: 500 }
    )
  }
}
