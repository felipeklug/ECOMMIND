import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300))

    // Mock data for ETL feed
    const mockData = [
      {
        id: '1',
        source: 'Mercado Livre',
        type: 'sync' as const,
        status: 'success' as const,
        message: 'Sincronização de produtos',
        startedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5min ago
        completedAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(), // 3min ago
        recordsProcessed: 1247,
        recordsTotal: 1247
      },
      {
        id: '2',
        source: 'Shopee',
        type: 'import' as const,
        status: 'running' as const,
        message: 'Importação de pedidos',
        startedAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(), // 2min ago
        recordsProcessed: 89,
        recordsTotal: 156
      },
      {
        id: '3',
        source: 'Amazon',
        type: 'sync' as const,
        status: 'error' as const,
        message: 'Sincronização de estoque',
        startedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15min ago
        error: 'API rate limit exceeded. Retry in 10 minutes.'
      },
      {
        id: '4',
        source: 'WhatsApp Business',
        type: 'export' as const,
        status: 'success' as const,
        message: 'Exportação de relatório',
        startedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30min ago
        completedAt: new Date(Date.now() - 28 * 60 * 1000).toISOString(), // 28min ago
        recordsProcessed: 342,
        recordsTotal: 342
      },
      {
        id: '5',
        source: 'Bling ERP',
        type: 'sync' as const,
        status: 'pending' as const,
        message: 'Sincronização de clientes',
        startedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString() // 45min ago
      },
      {
        id: '6',
        source: 'Instagram',
        type: 'import' as const,
        status: 'success' as const,
        message: 'Importação de mensagens',
        startedAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(), // 1h ago
        completedAt: new Date(Date.now() - 58 * 60 * 1000).toISOString(), // 58min ago
        recordsProcessed: 23,
        recordsTotal: 23
      },
      {
        id: '7',
        source: 'Facebook',
        type: 'sync' as const,
        status: 'error' as const,
        message: 'Sincronização de catálogo',
        startedAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(), // 1.5h ago
        error: 'Authentication failed. Please reconnect your Facebook account.'
      },
      {
        id: '8',
        source: 'Site Próprio',
        type: 'export' as const,
        status: 'success' as const,
        message: 'Backup de dados',
        startedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2h ago
        completedAt: new Date(Date.now() - 115 * 60 * 1000).toISOString(), // 1h55min ago
        recordsProcessed: 5678,
        recordsTotal: 5678
      }
    ]

    return NextResponse.json(mockData, { status: 200 })

  } catch (error) {
    console.error('Error fetching ETL feed:', error)
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: 'Failed to fetch ETL feed'
      },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, itemId } = body

    // Handle retry action
    if (action === 'retry' && itemId) {
      // In a real app, you would trigger the actual retry process
      console.log(`Retrying ETL process for item: ${itemId}`)
      
      return NextResponse.json({
        success: true,
        message: `Retry initiated for item ${itemId}`,
        itemId
      }, { status: 200 })
    }

    // Handle start action
    if (action === 'start' && itemId) {
      // In a real app, you would start the pending process
      console.log(`Starting ETL process for item: ${itemId}`)
      
      return NextResponse.json({
        success: true,
        message: `Process started for item ${itemId}`,
        itemId
      }, { status: 200 })
    }

    return NextResponse.json(
      { 
        error: 'Invalid action',
        message: 'Supported actions: retry, start'
      },
      { status: 400 }
    )

  } catch (error) {
    console.error('Error handling ETL action:', error)
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: 'Failed to process ETL action'
      },
      { status: 500 }
    )
  }
}
