import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))

    // Mock data for dashboard summary
    const mockData = {
      sales: {
        today: 15420.50,
        yesterday: 12350.75,
        change: 24.8,
        changeType: 'increase' as const
      },
      orders: {
        today: 47,
        yesterday: 38,
        change: 23.7,
        changeType: 'increase' as const
      },
      stockOut: {
        count: 3,
        items: [
          {
            id: '1',
            name: 'Smartphone Galaxy S24',
            sku: 'SMSG24-128',
            currentStock: 0,
            minStock: 5,
            channel: 'Mercado Livre'
          },
          {
            id: '2',
            name: 'Fone Bluetooth JBL',
            sku: 'JBL-BT-001',
            currentStock: 2,
            minStock: 10,
            channel: 'Shopee'
          },
          {
            id: '3',
            name: 'Carregador USB-C',
            sku: 'CHG-USBC-20W',
            currentStock: 1,
            minStock: 15,
            channel: 'Amazon'
          }
        ]
      },
      tickets: {
        open: 8,
        urgent: 2,
        items: [
          {
            id: '1',
            title: 'Produto não chegou - Pedido #12345',
            priority: 'urgent' as const,
            channel: 'WhatsApp',
            createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2h ago
          },
          {
            id: '2',
            title: 'Dúvida sobre garantia',
            priority: 'medium' as const,
            channel: 'Mercado Livre',
            createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() // 4h ago
          },
          {
            id: '3',
            title: 'Solicitação de troca',
            priority: 'high' as const,
            channel: 'Site',
            createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() // 6h ago
          },
          {
            id: '4',
            title: 'Problema com pagamento',
            priority: 'urgent' as const,
            channel: 'WhatsApp',
            createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString() // 8h ago
          },
          {
            id: '5',
            title: 'Informações sobre frete',
            priority: 'low' as const,
            channel: 'Instagram',
            createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString() // 12h ago
          }
        ]
      },
      aiAlerts: {
        count: 5,
        items: [
          {
            id: '1',
            type: 'opportunity' as const,
            title: 'Oportunidade de Cross-sell',
            description: 'Clientes que compraram smartphones têm 78% de chance de comprar capas protetoras nos próximos 7 dias.',
            confidence: 87,
            createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString() // 30min ago
          },
          {
            id: '2',
            type: 'warning' as const,
            title: 'Queda na conversão',
            description: 'Taxa de conversão no Mercado Livre caiu 15% nos últimos 3 dias. Possível problema com anúncios.',
            confidence: 92,
            createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2h ago
          },
          {
            id: '3',
            type: 'critical' as const,
            title: 'Concorrente com preço menor',
            description: 'Produto "Fone JBL" está 25% mais caro que a concorrência. Risco de perda de vendas.',
            confidence: 95,
            createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() // 4h ago
          },
          {
            id: '4',
            type: 'opportunity' as const,
            title: 'Tendência de alta demanda',
            description: 'Busca por "carregador wireless" aumentou 40% na última semana. Considere aumentar estoque.',
            confidence: 83,
            createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() // 6h ago
          },
          {
            id: '5',
            type: 'warning' as const,
            title: 'Sazonalidade detectada',
            description: 'Vendas de eletrônicos costumam cair 20% na próxima semana. Prepare promoções.',
            confidence: 76,
            createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString() // 8h ago
          }
        ]
      }
    }

    return NextResponse.json(mockData, { status: 200 })

  } catch (error) {
    console.error('Error fetching dashboard summary:', error)
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: 'Failed to fetch dashboard summary'
      },
      { status: 500 }
    )
  }
}

export async function POST() {
  return NextResponse.json(
    { 
      message: 'Method not allowed. Use GET to fetch dashboard summary.' 
    },
    { status: 405 }
  )
}
