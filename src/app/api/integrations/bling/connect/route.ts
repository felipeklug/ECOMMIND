import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { clientId, clientSecret } = await request.json()

    if (!clientId || !clientSecret) {
      return NextResponse.json({
        success: false,
        error: 'Client ID e Client Secret são obrigatórios'
      })
    }

    // Validar credenciais básicas
    if (clientId.length < 10 || clientSecret.length < 10) {
      return NextResponse.json({
        success: false,
        error: 'Credenciais inválidas. Verifique Client ID e Client Secret'
      })
    }

    // Construir URL de autorização OAuth2 do Bling
    const redirectUri = `${process.env.NEXTAUTH_URL || 'http://localhost:3003'}/api/integrations/bling/callback`
    
    const authUrl = new URL('https://www.bling.com.br/Api/v3/oauth/authorize')
    authUrl.searchParams.set('response_type', 'code')
    authUrl.searchParams.set('client_id', clientId)
    authUrl.searchParams.set('redirect_uri', redirectUri)
    authUrl.searchParams.set('scope', 'read write')
    authUrl.searchParams.set('state', 'bling_integration')

    // Salvar credenciais temporariamente (em produção, usar banco de dados)
    const response = NextResponse.json({
      success: true,
      authUrl: authUrl.toString()
    })

    // Salvar credenciais em cookies temporários para o callback
    response.cookies.set('bling_client_id', clientId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 600 // 10 minutos
    })
    
    response.cookies.set('bling_client_secret', clientSecret, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 600 // 10 minutos
    })

    return response

  } catch (error) {
    console.error('Erro ao iniciar conexão Bling:', error)
    return NextResponse.json({
      success: false,
      error: 'Erro interno do servidor'
    })
  }
}
