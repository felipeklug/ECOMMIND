import { NextRequest, NextResponse } from 'next/server'
import { createShopeeClient, getShopeeConfig } from '@/lib/integrations/shopee/client'

/**
 * GET /api/integrations/shopee/auth
 * Retorna a URL de autorização do Shopee
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const redirectUrl = searchParams.get('redirectUrl') || `${process.env.NEXT_PUBLIC_APP_URL}/app/settings/integrations`
    
    const config = getShopeeConfig()
    const client = createShopeeClient(config)
    
    const authUrl = client.getAuthUrl(redirectUrl)
    
    return NextResponse.json({
      success: true,
      authUrl
    })
  } catch (error) {
    console.error('Error generating Shopee auth URL:', error)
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
 * POST /api/integrations/shopee/auth
 * Troca o código de autorização por tokens de acesso
 */
export async function POST(request: NextRequest) {
  try {
    const { code, shopId, userId } = await request.json()
    
    if (!code || !shopId) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Authorization code and shop ID are required' 
        },
        { status: 400 }
      )
    }

    const config = getShopeeConfig()
    const client = createShopeeClient(config)
    
    // Troca o código por tokens
    const tokens = await client.getAccessToken(code, shopId)
    
    // TODO: Salvar tokens no banco de dados associados ao usuário
    // await saveUserIntegration(userId, 'shopee', {
    //   access_token: tokens.access_token,
    //   refresh_token: tokens.refresh_token,
    //   shop_id: shopId,
    //   expires_at: new Date(Date.now() + tokens.expire_in * 1000)
    // })
    
    // Configurar cliente com tokens para buscar informações da loja
    client.config.accessToken = tokens.access_token
    client.config.shopId = shopId
    
    const shopInfo = await client.getShopInfo()
    
    return NextResponse.json({
      success: true,
      data: {
        shop_id: shopInfo.shop_id,
        shop_name: shopInfo.shop_name,
        region: shopInfo.region,
        status: shopInfo.status,
        expires_in: tokens.expire_in
      }
    })
  } catch (error) {
    console.error('Error exchanging Shopee authorization code:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to exchange authorization code' 
      },
      { status: 500 }
    )
  }
}
