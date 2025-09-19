import { NextRequest, NextResponse } from 'next/server'
import { createAmazonClient, getAmazonConfig } from '@/lib/integrations/amazon/client'

/**
 * GET /api/integrations/amazon/auth
 * Retorna informações sobre a configuração da Amazon SP-API
 */
export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      message: 'Amazon SP-API requires manual configuration with refresh tokens',
      documentation: 'https://developer-docs.amazon.com/sp-api/docs/self-authorization',
      steps: [
        '1. Register your application in Seller Central',
        '2. Generate refresh token through self-authorization',
        '3. Configure environment variables with tokens',
        '4. Test connection using the POST endpoint'
      ]
    })
  } catch (error) {
    console.error('Error getting Amazon auth info:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to get Amazon auth information' 
      },
      { status: 500 }
    )
  }
}

/**
 * POST /api/integrations/amazon/auth
 * Testa a conexão com a Amazon SP-API usando tokens configurados
 */
export async function POST(request: NextRequest) {
  try {
    const { userId } = await request.json()
    
    if (!userId) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'User ID is required' 
        },
        { status: 400 }
      )
    }

    const config = getAmazonConfig()
    
    // Verificar se todas as configurações necessárias estão presentes
    if (!config.clientId || !config.clientSecret || !config.refreshToken || !config.accessKeyId || !config.secretAccessKey) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Amazon SP-API configuration is incomplete. Please check environment variables.' 
        },
        { status: 400 }
      )
    }
    
    const client = createAmazonClient(config)
    
    // Testar conexão buscando participações no marketplace
    const marketplaces = await client.getMarketplaceParticipations()
    
    // TODO: Salvar configuração no banco de dados associada ao usuário
    // await saveUserIntegration(userId, 'amazon', {
    //   marketplace_id: config.marketplace,
    //   region: config.region,
    //   configured_at: new Date()
    // })
    
    return NextResponse.json({
      success: true,
      data: {
        marketplaces: marketplaces.marketplaceParticipations.map(mp => ({
          id: mp.marketplace.id,
          name: mp.marketplace.name,
          country: mp.marketplace.countryCode,
          currency: mp.marketplace.defaultCurrencyCode,
          participating: mp.participation.isParticipating
        })),
        region: config.region,
        configured: true
      }
    })
  } catch (error) {
    console.error('Error testing Amazon SP-API connection:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to connect to Amazon SP-API. Please check your configuration.' 
      },
      { status: 500 }
    )
  }
}
