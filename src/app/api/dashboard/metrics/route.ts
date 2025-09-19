import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

interface DashboardMetrics {
  sales: {
    today: number
    yesterday: number
    change_percentage: number
  }
  orders: {
    today: number
    yesterday: number
    change_percentage: number
  }
  average_ticket: {
    current: number
    previous: number
    change_percentage: number
  }
  margin: {
    current: number
    previous: number
    change_percentage: number
  }
  channels: {
    mercado_livre: number
    shopee: number
    website: number
  }
  alerts: Array<{
    id: string
    type: 'critical' | 'warning' | 'info'
    title: string
    description: string
    created_at: string
  }>
}

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const userSession = cookieStore.get('mock-session')
    
    if (!userSession) {
      return NextResponse.json({
        error: 'Usuário não autenticado'
      }, { status: 401 })
    }

    // Verificar se há integrações conectadas
    const mlTokens = cookieStore.get('ml-tokens')
    const hasIntegrations = !!mlTokens

    if (!hasIntegrations) {
      // Retornar estado vazio se não há integrações
      return NextResponse.json({
        sales: {
          today: 0,
          yesterday: 0,
          change_percentage: 0
        },
        orders: {
          today: 0,
          yesterday: 0,
          change_percentage: 0
        },
        average_ticket: {
          current: 0,
          previous: 0,
          change_percentage: 0
        },
        margin: {
          current: 0,
          previous: 0,
          change_percentage: 0
        },
        channels: {
          mercado_livre: 0,
          shopee: 0,
          website: 0
        },
        alerts: [
          {
            id: 'no-integrations',
            type: 'warning' as const,
            title: 'Nenhuma integração conectada',
            description: 'Conecte suas contas de marketplace para ver dados reais',
            created_at: new Date().toISOString()
          }
        ],
        has_integrations: false
      })
    }

    // TODO: Implementar busca de dados reais das integrações
    // Por enquanto, retornar indicação de que dados estão sendo carregados
    return NextResponse.json({
      sales: {
        today: 0,
        yesterday: 0,
        change_percentage: 0
      },
      orders: {
        today: 0,
        yesterday: 0,
        change_percentage: 0
      },
      average_ticket: {
        current: 0,
        previous: 0,
        change_percentage: 0
      },
      margin: {
        current: 0,
        previous: 0,
        change_percentage: 0
      },
      channels: {
        mercado_livre: 0,
        shopee: 0,
        website: 0
      },
      alerts: [
        {
          id: 'loading-data',
          type: 'info' as const,
          title: 'Carregando dados',
          description: 'Sincronizando informações das suas integrações...',
          created_at: new Date().toISOString()
        }
      ],
      has_integrations: true,
      loading: true
    })

  } catch (error) {
    console.error('Erro ao buscar métricas do dashboard:', error)
    return NextResponse.json({
      error: 'Erro interno do servidor'
    }, { status: 500 })
  }
}
