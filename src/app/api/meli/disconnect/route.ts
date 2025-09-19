import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    
    // Remover tokens do Mercado Livre
    cookieStore.delete('ml-tokens')

    return NextResponse.json({
      success: true,
      message: 'Conta do Mercado Livre desconectada com sucesso'
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Erro ao desconectar conta do Mercado Livre'
    }, { status: 500 })
  }
}
