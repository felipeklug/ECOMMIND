import { NextRequest, NextResponse } from 'next/server'
import { createMercadoLivreClient, getMercadoLivreConfig } from '@/lib/integrations/mercado-livre/client'

/**
 * GET /api/integrations/mercado-livre/products
 * Busca produtos do usuário no Mercado Livre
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
    // const integration = await getUserIntegration(userId, 'mercado_livre')
    // if (!integration) {
    //   return NextResponse.json(
    //     { success: false, error: 'Mercado Livre integration not found' },
    //     { status: 404 }
    //   )
    // }

    const config = getMercadoLivreConfig()
    // config.accessToken = integration.access_token
    // config.refreshToken = integration.refresh_token
    // config.userId = integration.user_id
    
    const client = createMercadoLivreClient(config)
    
    // Buscar lista de produtos
    const productList = await client.getProducts(offset, limit)
    
    // Buscar detalhes de cada produto
    const products = await Promise.all(
      productList.results.map(async (productId) => {
        try {
          return await client.getProduct(productId)
        } catch (error) {
          console.error(`Error fetching product ${productId}:`, error)
          return null
        }
      })
    )
    
    // Filtrar produtos que falharam
    const validProducts = products.filter(product => product !== null)
    
    return NextResponse.json({
      success: true,
      data: {
        products: validProducts,
        pagination: {
          total: productList.paging.total,
          offset: productList.paging.offset,
          limit: productList.paging.limit,
          hasMore: productList.paging.offset + productList.paging.limit < productList.paging.total
        }
      }
    })
  } catch (error) {
    console.error('Error fetching Mercado Livre products:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch products' 
      },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/integrations/mercado-livre/products
 * Atualiza produto no Mercado Livre
 */
export async function PUT(request: NextRequest) {
  try {
    const { productId, updates, userId } = await request.json()
    
    if (!productId || !updates || !userId) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Product ID, updates, and user ID are required' 
        },
        { status: 400 }
      )
    }

    // TODO: Buscar tokens do usuário no banco de dados
    const config = getMercadoLivreConfig()
    const client = createMercadoLivreClient(config)
    
    // Atualizar produto
    const updatedProduct = await client.updateProduct(productId, updates)
    
    return NextResponse.json({
      success: true,
      data: updatedProduct
    })
  } catch (error) {
    console.error('Error updating Mercado Livre product:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to update product' 
      },
      { status: 500 }
    )
  }
}
