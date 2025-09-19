import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  try {
    const { email, password, name } = await request.json()
    
    // Mock signup - aceita qualquer dados para desenvolvimento
    if (!email || !password) {
      return NextResponse.json({
        error: 'Email e senha são obrigatórios'
      }, { status: 400 })
    }

    // Simular usuário criado
    const mockUser = {
      id: 'mock-user-' + Date.now(),
      email: email,
      name: name || email.split('@')[0],
      created_at: new Date().toISOString()
    }

    // Criar sessão mock
    const cookieStore = await cookies()
    cookieStore.set('mock-session', JSON.stringify(mockUser), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7 // 7 dias
    })

    return NextResponse.json({
      success: true,
      user: mockUser,
      message: 'Conta criada com sucesso (modo desenvolvimento)'
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Erro interno do servidor'
    }, { status: 500 })
  }
}
