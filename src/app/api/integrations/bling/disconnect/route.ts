import { NextRequest, NextResponse } from 'next/server'

export async function POST() {
  try {
    // Limpar tokens de acesso
    const response = NextResponse.json({
      success: true,
      message: 'Desconectado com sucesso'
    })

    // Remover cookies de autenticação
    response.cookies.delete('bling_access_token')
    response.cookies.delete('bling_refresh_token')

    // TODO: Em produção, também remover tokens do banco de dados
    // e revogar tokens na API do Bling se necessário

    return response

  } catch (error) {
    console.error('Erro ao desconectar Bling:', error)
    return NextResponse.json({
      success: false,
      error: 'Erro interno do servidor'
    })
  }
}
