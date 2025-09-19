import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get('mock-session')

    if (!sessionCookie) {
      return NextResponse.json({
        authenticated: false,
        user: null
      })
    }

    const user = JSON.parse(sessionCookie.value)

    return NextResponse.json({
      authenticated: true,
      user: user
    })
  } catch (error) {
    return NextResponse.json({
      authenticated: false,
      user: null,
      error: 'Erro ao verificar sessão'
    })
  }
}
