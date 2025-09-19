import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getMercadoLivreConfig, createMercadoLivreClient } from '@/lib/integrations/mercado-livre/client'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { encrypt } from '@/lib/crypto'

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url)
    const code = url.searchParams.get('code')
    const error = url.searchParams.get('error')

    // Verificar se houve erro na autorização
    if (error) {
      const errorDescription = url.searchParams.get('error_description')
      return NextResponse.redirect(
        `${url.origin}/app/integrations/mercado-livre?error=${encodeURIComponent(errorDescription || error)}`
      )
    }

    // Verificar se o código foi fornecido
    if (!code) {
      return NextResponse.redirect(
        `${url.origin}/app/integrations/mercado-livre?error=${encodeURIComponent('Código de autorização não fornecido')}`
      )
    }

    // Configurar cliente ML
    const config = getMercadoLivreConfig()
    const redirectUri = `${url.origin}/api/meli/callback`
    const clientConfig = {
      ...config,
      redirectUri
    }

    const client = createMercadoLivreClient(clientConfig)

    // Trocar código por tokens
    const tokens = await client.getAccessToken(code)

    // Obter informações do usuário
    const userClient = createMercadoLivreClient({
      ...clientConfig,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      userId: tokens.user_id
    })

    const userInfo = await userClient.getUserInfo()

    // Obter company_id do usuário logado
    const cookieStore = await cookies()
    const companyId = 'default-company' // Temporário até implementar autenticação completa

    // Salvar tokens em cookies
    const tokenData = {
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      user_id: tokens.user_id,
      expires_at: Date.now() + (tokens.expires_in * 1000),
      user_info: userInfo,
      last_sync: new Date().toISOString(),
      company_id: companyId,
      sync_status: 'starting'
    }

    cookieStore.set('ml-tokens', JSON.stringify(tokenData), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30 // 30 dias
    })

    // Iniciar sincronização automática dos últimos 12 meses em background
    fetch(`${url.origin}/api/meli/sync-initial`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': request.headers.get('cookie') || ''
      },
      body: JSON.stringify({
        companyId,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        userId: tokens.user_id
      })
    }).catch(error => {
      console.error('Erro ao iniciar sincronização:', error)
    })

    // Redirecionar para página de sucesso
    return NextResponse.redirect(
      `${url.origin}/app/integrations/mercado-livre?success=true&sync=started`
    )
  } catch (error) {
    console.error('Erro no callback do Mercado Livre:', error)
    return NextResponse.redirect(
      `${request.nextUrl.origin}/app/integrations/mercado-livre?error=${encodeURIComponent('Erro interno do servidor')}`
    )
  }
}
