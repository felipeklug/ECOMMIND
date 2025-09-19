import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { decrypt } from '@/lib/crypto'

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const mlTokens = cookieStore.get('ml-tokens')

    if (!mlTokens) {
      return NextResponse.json({
        connected: false,
        error: 'Não conectado ao Mercado Livre'
      })
    }

    const tokenData = JSON.parse(mlTokens.value)

    // Verificar se o token não expirou
    if (Date.now() > tokenData.expires_at) {
      return NextResponse.json({
        connected: false,
        error: 'Token expirado - reconecte sua conta'
      })
    }

    // Verificar se o token ainda é válido fazendo uma chamada para a API
    try {
      const response = await fetch('https://api.mercadolibre.com/users/me', {
        headers: {
          'Authorization': `Bearer ${tokenData.access_token}`
        }
      })

      if (response.ok) {
        const user = await response.json()

        // Simular estatísticas (será substituído quando o banco estiver configurado)
        const mockStats = {
          products: Math.floor(Math.random() * 100) + 50,
          orders: Math.floor(Math.random() * 500) + 200,
          lastFullSync: tokenData.last_sync
        }

        return NextResponse.json({
          connected: true,
          user: {
            id: user.id,
            nickname: user.nickname,
            email: user.email,
            country_id: user.country_id
          },
          lastSync: tokenData.last_sync,
          syncStatus: tokenData.sync_status || 'completed',
          stats: mockStats
        })
      } else {
        // Token inválido, remover cookies
        cookieStore.delete('ml-tokens')
        return NextResponse.json({
          connected: false,
          error: 'Token expirado ou inválido'
        })
      }
    } catch (error) {
      return NextResponse.json({
        connected: false,
        error: 'Erro ao verificar conexão com Mercado Livre'
      })
    }
  } catch (error) {
    console.error('Erro ao verificar status ML:', error)
    return NextResponse.json({
      connected: false,
      error: 'Erro interno do servidor'
    })
  }
}
