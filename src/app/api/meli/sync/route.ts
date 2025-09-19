import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getMercadoLivreConfig, createMercadoLivreClient } from '@/lib/integrations/mercado-livre/client'

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const mlTokens = cookieStore.get('ml-tokens')
    
    if (!mlTokens) {
      return NextResponse.json({
        error: 'Conta do Mercado Livre não conectada'
      }, { status: 401 })
    }

    const tokens = JSON.parse(mlTokens.value)
    
    // Configurar cliente ML
    const config = getMercadoLivreConfig()
    const client = createMercadoLivreClient({
      ...config,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      userId: tokens.user_id
    })

    // Sincronizar dados básicos
    const [userInfo, products] = await Promise.all([
      client.getUserInfo(),
      client.getProducts(0, 10) // Primeiros 10 produtos
    ])

    // Atualizar timestamp da última sincronização
    const updatedTokens = {
      ...tokens,
      last_sync: new Date().toISOString(),
      user_info: userInfo
    }

    cookieStore.set('ml-tokens', JSON.stringify(updatedTokens), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30 // 30 dias
    })

    return NextResponse.json({
      success: true,
      message: 'Sincronização realizada com sucesso',
      data: {
        user: userInfo,
        products_count: products.paging.total,
        last_sync: updatedTokens.last_sync
      }
    })
  } catch (error) {
    console.error('Erro na sincronização:', error)
    return NextResponse.json({
      error: 'Erro ao sincronizar dados do Mercado Livre'
    }, { status: 500 })
  }
}
