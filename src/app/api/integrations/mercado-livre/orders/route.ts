import { NextRequest, NextResponse } from 'next/server'
import { createMercadoLivreClient, getMercadoLivreConfig } from '@/lib/integrations/mercado-livre/client'

/**
 * GET /api/integrations/mercado-livre/orders
 * Busca pedidos do usuário no Mercado Livre
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const offset = parseInt(searchParams.get('offset') || '0')
    const limit = parseInt(searchParams.get('limit') || '50')
    const userId = searchParams.get('userId')
    
    if (!userId) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'User ID is required' 
        },
        { status: 400 }
      )
    }

    // TODO: Buscar tokens do usuário no banco de dados
    const config = getMercadoLivreConfig()
    const client = createMercadoLivreClient(config)
    
    // Buscar pedidos
    const ordersResponse = await client.getOrders(offset, limit)
    
    return NextResponse.json({
      success: true,
      data: {
        orders: ordersResponse.results,
        pagination: {
          total: ordersResponse.paging.total,
          offset: ordersResponse.paging.offset,
          limit: ordersResponse.paging.limit,
          hasMore: ordersResponse.paging.offset + ordersResponse.paging.limit < ordersResponse.paging.total
        }
      }
    })
  } catch (error) {
    console.error('Error fetching Mercado Livre orders:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch orders' 
      },
      { status: 500 }
    )
  }
}
