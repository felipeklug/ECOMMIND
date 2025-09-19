/**
 * Daily Checkpoints Cron Job
 * Executa checkpoints automáticos diariamente e atualiza métricas
 */

import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { createMercadoLivreClient, getMercadoLivreConfig } from '@/lib/integrations/mercado-livre/client'
import { decrypt } from '@/lib/crypto'

// This endpoint should be called by a cron service (Vercel Cron, GitHub Actions, etc.)
export async function POST(request: NextRequest) {
  try {
    // Verify cron authorization (optional - add your cron secret)
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET
    
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createSupabaseServerClient()
    
    console.log('🕐 Starting daily checkpoints job...')

    // Execute pending checkpoints
    const { error: checkpointError } = await supabase.rpc('execute_pending_checkpoints')
    
    if (checkpointError) {
      console.error('Error executing checkpoints:', checkpointError)
    } else {
      console.log('✅ Checkpoints executed successfully')
    }

    // Get all companies with active ML integrations
    const { data: companies } = await supabase
      .from('integrations')
      .select('company_id, credentials')
      .eq('type', 'mercado_livre')
      .eq('status', 'active')

    if (!companies || companies.length === 0) {
      console.log('No active ML integrations found')
      return NextResponse.json({ 
        success: true, 
        message: 'No active integrations to process' 
      })
    }

    const results = {
      companiesProcessed: 0,
      cardsUpdated: 0,
      errors: []
    }

    // Process each company
    for (const company of companies) {
      try {
        console.log(`Processing company ${company.company_id}...`)
        
        const credentials = JSON.parse(decrypt(company.credentials))
        const mlConfig = {
          ...getMercadoLivreConfig(),
          accessToken: credentials.access_token,
          refreshToken: credentials.refresh_token,
          userId: credentials.user_id
        }
        const mlClient = createMercadoLivreClient(mlConfig)

        // Get cards in ACOMPANHAR state for this company
        const { data: cards } = await supabase
          .from('product_cards')
          .select('*')
          .eq('company_id', company.company_id)
          .eq('estado', 'ACOMPANHAR')
          .not('mlb_id', 'is', null)

        if (!cards || cards.length === 0) {
          console.log(`No cards to update for company ${company.company_id}`)
          continue
        }

        // Update metrics for each card
        for (const card of cards) {
          try {
            // Calculate period (last 30 days)
            const periodoFim = new Date().toISOString().split('T')[0]
            const periodoInicio = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
              .toISOString().split('T')[0]

            // Collect metrics
            const metrics = await collectCardMetrics(mlClient, card, periodoInicio, periodoFim)

            // Save or update metrics
            const { error: metricsError } = await supabase
              .from('card_metricas')
              .upsert({
                card_id: card.id,
                periodo_inicio: periodoInicio,
                periodo_fim: periodoFim,
                ...metrics
              })

            if (metricsError) {
              console.error(`Error updating metrics for card ${card.id}:`, metricsError)
              results.errors.push({
                cardId: card.id,
                error: metricsError.message
              })
            } else {
              results.cardsUpdated++
              console.log(`✅ Updated metrics for card ${card.sku_interno}`)
            }

          } catch (cardError) {
            console.error(`Error processing card ${card.id}:`, cardError)
            results.errors.push({
              cardId: card.id,
              error: cardError instanceof Error ? cardError.message : 'Unknown error'
            })
          }
        }

        results.companiesProcessed++

      } catch (companyError) {
        console.error(`Error processing company ${company.company_id}:`, companyError)
        results.errors.push({
          companyId: company.company_id,
          error: companyError instanceof Error ? companyError.message : 'Unknown error'
        })
      }
    }

    console.log('🎉 Daily checkpoints job completed:', results)

    return NextResponse.json({
      success: true,
      message: 'Daily checkpoints job completed',
      results
    })

  } catch (error) {
    console.error('Daily checkpoints job error:', error)
    
    return NextResponse.json({ 
      error: 'Failed to execute daily checkpoints job',
      details: error instanceof Error ? error.message : 'Unknown error'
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
        }
      })
    })

    metrics.vendas = totalVendas
    metrics.gmv = totalGMV
    metrics.cancelamentos = totalCancelamentos

    // Try to get visits data (may not be available)
    try {
      const visitsData = await mlClient.getSellerVisits(periodoInicio, periodoFim)
      
      if (visitsData.results && visitsData.results.length > 0) {
        // Estimate visits for this item (simplified approach)
        const totalVisits = visitsData.results.reduce((sum: number, visit: any) => 
          sum + (visit.total_visits || 0), 0
        )
        metrics.visitas = Math.round(totalVisits * 0.1) // Rough estimation
      }
    } catch (visitsError) {
      console.warn('Visits data not available for card', card.id)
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
    // Return empty metrics instead of throwing
  }

  return metrics
}

// GET endpoint for manual testing
export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: 'Daily checkpoints cron job endpoint',
    usage: 'POST to this endpoint to execute the daily job',
    note: 'This should be called by a cron service daily'
  })
}
