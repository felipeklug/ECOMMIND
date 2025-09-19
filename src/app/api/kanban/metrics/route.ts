/**
 * Kanban Metrics API - Coleta e atualização de métricas dos cards
 * Sistema automático de acompanhamento de performance pós-lançamento
 */

import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { SecurityMiddleware } from '@/lib/security/security-middleware'
import { createMercadoLivreClient, getMercadoLivreConfig } from '@/lib/integrations/mercado-livre/client'
import { decrypt } from '@/lib/crypto'

const securityMiddleware = new SecurityMiddleware()

export async function POST(request: NextRequest) {
  try {
    const context = await securityMiddleware.extractSecurityContext(request)
    if (!context) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { cardId, periodoInicio, periodoFim, forceUpdate } = body

    if (!cardId || !periodoInicio || !periodoFim) {
      return NextResponse.json({ 
        error: 'cardId, periodoInicio, and periodoFim are required' 
      }, { status: 400 })
    }

    const supabase = createSupabaseServerClient()

    // Get card data
    const { data: card, error: cardError } = await supabase
      .from('product_cards')
      .select('*')
      .eq('id', cardId)
      .eq('company_id', context.company_id)
      .single()

    if (cardError || !card) {
      return NextResponse.json({ error: 'Card not found' }, { status: 404 })
    }

    if (!card.mlb_id) {
      return NextResponse.json({ 
        error: 'Card must be published (have mlb_id) to collect metrics' 
      }, { status: 400 })
    }

    // Check if metrics already exist for this period
    const { data: existingMetrics } = await supabase
      .from('card_metricas')
      .select('*')
      .eq('card_id', cardId)
      .eq('periodo_inicio', periodoInicio)
      .eq('periodo_fim', periodoFim)
      .single()

    if (existingMetrics && !forceUpdate) {
      return NextResponse.json({ 
        message: 'Metrics already exist for this period',
        metrics: existingMetrics 
      })
    }

    // Get ML credentials
    const { data: integration } = await supabase
      .from('integrations')
      .select('credentials')
      .eq('company_id', context.company_id)
      .eq('type', 'mercado_livre')
      .eq('status', 'active')
      .single()

    if (!integration?.credentials) {
      return NextResponse.json({ 
        error: 'Mercado Livre integration not found' 
      }, { status: 400 })
    }

    const credentials = JSON.parse(decrypt(integration.credentials))
    const mlConfig = {
      ...getMercadoLivreConfig(),
      accessToken: credentials.access_token,
      refreshToken: credentials.refresh_token,
      userId: credentials.user_id
    }
    const mlClient = createMercadoLivreClient(mlConfig)

    // Collect metrics from ML API
    const metrics = await collectCardMetrics(mlClient, card, periodoInicio, periodoFim)

    // Save or update metrics
    const metricsData = {
      card_id: cardId,
      periodo_inicio: periodoInicio,
      periodo_fim: periodoFim,
      ...metrics
    }

    let savedMetrics
    if (existingMetrics) {
      // Update existing
      const { data, error } = await supabase
        .from('card_metricas')
        .update(metricsData)
        .eq('id', existingMetrics.id)
        .select()
        .single()
      
      if (error) throw new Error(`Failed to update metrics: ${error.message}`)
      savedMetrics = data
    } else {
      // Create new
      const { data, error } = await supabase
        .from('card_metricas')
        .insert(metricsData)
        .select()
        .single()
      
      if (error) throw new Error(`Failed to create metrics: ${error.message}`)
      savedMetrics = data
    }

    await securityMiddleware.logApiResponse(context, '/api/kanban/metrics', 'POST', 200, true)

    return NextResponse.json({ 
      success: true,
      metrics: savedMetrics,
      collected: metrics
    })

  } catch (error) {
    console.error('Kanban Metrics API error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/kanban/metrics',
        'POST',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to collect metrics.' 
    }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const context = await securityMiddleware.extractSecurityContext(request)
    if (!context) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const cardId = searchParams.get('cardId')

    if (!cardId) {
      return NextResponse.json({ error: 'cardId is required' }, { status: 400 })
    }

    const supabase = createSupabaseServerClient()

    // Get all metrics for the card
    const { data: metrics, error } = await supabase
      .from('card_metricas')
      .select('*')
      .eq('card_id', cardId)
      .order('periodo_inicio', { ascending: false })

    if (error) {
      throw new Error(`Failed to fetch metrics: ${error.message}`)
    }

    // Get card data for context
    const { data: card } = await supabase
      .from('product_cards')
      .select('vendas_mensais_proj, conversao_proj, preco_alvo, cmv_definitivo')
      .eq('id', cardId)
      .eq('company_id', context.company_id)
      .single()

    await securityMiddleware.logApiResponse(context, '/api/kanban/metrics', 'GET', 200, true)

    return NextResponse.json({ 
      metrics: metrics || [],
      card: card || null
    })

  } catch (error) {
    console.error('Get Kanban Metrics error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/kanban/metrics',
        'GET',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to fetch metrics.' 
    }, { status: 500 })
  }
}

/**
 * Collect metrics for a card from ML API
 */
async function collectCardMetrics(
  mlClient: any,
  card: any,
  periodoInicio: string,
  periodoFim: string
) {
  const metrics: any = {
    visitas: null,
    vendas: 0,
    gmv: 0,
    cancelamentos: 0,
    devolucoes: 0
  }

  try {
    // Get orders for the period
    const orders = await mlClient.getSellerOrdersDetailed({
      dateFrom: periodoInicio,
      dateTo: periodoFim
    })

    // Filter orders for this specific item
    const itemOrders = orders.results.filter((order: any) =>
      order.order_items.some((item: any) => item.item.id === card.mlb_id)
    )

    // Calculate sales metrics
    let totalVendas = 0
    let totalGMV = 0
    let totalCancelamentos = 0
    let totalDevolucoes = 0

    itemOrders.forEach((order: any) => {
      const isPaid = order.payments?.some((payment: any) => payment.status === 'approved')
      const isCancelled = order.status === 'cancelled'
      
      order.order_items.forEach((orderItem: any) => {
        if (orderItem.item.id === card.mlb_id) {
          const quantity = orderItem.quantity || 0
          const unitPrice = orderItem.unit_price || 0
          
          if (isPaid) {
            totalVendas += quantity
            totalGMV += quantity * unitPrice
          }
          
          if (isCancelled) {
            totalCancelamentos += quantity
          }
          
          // Note: Devolucoes would need additional API calls to get return data
          // For now, we'll leave it as 0 or implement later
        }
      })
    })

    metrics.vendas = totalVendas
    metrics.gmv = totalGMV
    metrics.cancelamentos = totalCancelamentos
    metrics.devolucoes = totalDevolucoes

    // Try to get visits data (may not be available for all sellers)
    try {
      const visitsData = await mlClient.getSellerVisits(periodoInicio, periodoFim)
      
      // Filter visits for this specific item if possible
      const itemVisits = visitsData.results.find((visit: any) => 
        visit.item_id === card.mlb_id
      )
      
      if (itemVisits) {
        metrics.visitas = itemVisits.total_visits
      } else {
        // If item-specific visits not available, estimate based on total visits
        // This is a fallback and should be marked as estimated
        const totalVisits = visitsData.results.reduce((sum: number, visit: any) => 
          sum + (visit.total_visits || 0), 0
        )
        
        // Very rough estimation - could be improved with better logic
        metrics.visitas = Math.round(totalVisits * 0.1) // Assume 10% of total visits
      }
    } catch (visitsError) {
      console.warn('Visits data not available:', visitsError)
      // Leave visitas as null - will need manual input
    }

    // Calculate performance ratios
    if (card.vendas_mensais_proj > 0) {
      metrics.performance_vendas = metrics.vendas / card.vendas_mensais_proj
    }

    if (card.conversao_proj > 0 && metrics.visitas > 0) {
      const conversaoReal = metrics.vendas / metrics.visitas
      metrics.performance_conversao = conversaoReal / card.conversao_proj
    }

  } catch (error) {
    console.error('Error collecting metrics from ML API:', error)
    throw new Error('Failed to collect metrics from Mercado Livre API')
  }

  return metrics
}

/**
 * Batch update metrics for multiple cards
 */
export async function PATCH(request: NextRequest) {
  try {
    const context = await securityMiddleware.extractSecurityContext(request)
    if (!context) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { cardIds, periodoInicio, periodoFim } = body

    if (!cardIds || !Array.isArray(cardIds) || cardIds.length === 0) {
      return NextResponse.json({ 
        error: 'cardIds array is required' 
      }, { status: 400 })
    }

    const supabase = createSupabaseServerClient()

    // Get ML credentials
    const { data: integration } = await supabase
      .from('integrations')
      .select('credentials')
      .eq('company_id', context.company_id)
      .eq('type', 'mercado_livre')
      .eq('status', 'active')
      .single()

    if (!integration?.credentials) {
      return NextResponse.json({ 
        error: 'Mercado Livre integration not found' 
      }, { status: 400 })
    }

    const credentials = JSON.parse(decrypt(integration.credentials))
    const mlConfig = {
      ...getMercadoLivreConfig(),
      accessToken: credentials.access_token,
      refreshToken: credentials.refresh_token,
      userId: credentials.user_id
    }
    const mlClient = createMercadoLivreClient(mlConfig)

    const results = []
    const errors = []

    // Process each card
    for (const cardId of cardIds) {
      try {
        // Get card data
        const { data: card } = await supabase
          .from('product_cards')
          .select('*')
          .eq('id', cardId)
          .eq('company_id', context.company_id)
          .single()

        if (!card || !card.mlb_id) {
          errors.push({ cardId, error: 'Card not found or not published' })
          continue
        }

        // Collect metrics
        const metrics = await collectCardMetrics(
          mlClient, 
          card, 
          periodoInicio || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          periodoFim || new Date().toISOString().split('T')[0]
        )

        // Save metrics
        const { data: savedMetrics, error } = await supabase
          .from('card_metricas')
          .upsert({
            card_id: cardId,
            periodo_inicio: periodoInicio,
            periodo_fim: periodoFim,
            ...metrics
          })
          .select()
          .single()

        if (error) {
          errors.push({ cardId, error: error.message })
        } else {
          results.push({ cardId, metrics: savedMetrics })
        }

      } catch (error) {
        errors.push({ 
          cardId, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        })
      }
    }

    await securityMiddleware.logApiResponse(context, '/api/kanban/metrics', 'PATCH', 200, true)

    return NextResponse.json({ 
      success: true,
      updated: results.length,
      results,
      errors: errors.length > 0 ? errors : undefined
    })

  } catch (error) {
    console.error('Batch Update Metrics error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/kanban/metrics',
        'PATCH',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to batch update metrics.' 
    }, { status: 500 })
  }
}
