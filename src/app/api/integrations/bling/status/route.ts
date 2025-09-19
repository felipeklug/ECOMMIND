import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const blingToken = cookieStore.get('bling_access_token')?.value

    if (!blingToken) {
      return NextResponse.json({ 
        connected: false 
      })
    }

    // Verificar se o token ainda é válido fazendo uma chamada para a API do Bling
    try {
      const response = await fetch('https://www.bling.com.br/Api/v3/usuarios', {
        headers: {
          'Authorization': `Bearer ${blingToken}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        // Token inválido ou expirado
        return NextResponse.json({ 
          connected: false,
          error: 'Token expirado ou inválido'
        })
      }

      const userData = await response.json()
      
      // Buscar estatísticas básicas
      const [productsRes, ordersRes] = await Promise.all([
        fetch('https://www.bling.com.br/Api/v3/produtos?limite=1', {
          headers: { 'Authorization': `Bearer ${blingToken}` }
        }),
        fetch('https://www.bling.com.br/Api/v3/pedidos/vendas?limite=1', {
          headers: { 'Authorization': `Bearer ${blingToken}` }
        })
      ])

      const productsData = productsRes.ok ? await productsRes.json() : null
      const ordersData = ordersRes.ok ? await ordersRes.json() : null

      return NextResponse.json({
        connected: true,
        user: {
          name: userData.data?.nome || 'Usuário',
          email: userData.data?.email || '',
          company: userData.data?.empresa || 'Empresa'
        },
        lastSync: new Date().toISOString(),
        stats: {
          products: productsData?.data?.length || 0,
          orders: ordersData?.data?.length || 0,
          customers: 0 // Implementar depois
        }
      })

    } catch (apiError) {
      console.error('Erro ao verificar token Bling:', apiError)
      return NextResponse.json({ 
        connected: false,
        error: 'Erro ao verificar conexão com Bling'
      })
    }

  } catch (error) {
    console.error('Erro ao verificar status Bling:', error)
    return NextResponse.json({ 
      connected: false,
      error: 'Erro interno do servidor'
    })
  }
}
