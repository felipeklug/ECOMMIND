/**
 * Kanban Checkpoints API - Execução automática de checkpoints D+30/60/90
 * Sistema de monitoramento automático de performance pós-lançamento
 */

import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { SecurityMiddleware } from '@/lib/security/security-middleware'

const securityMiddleware = new SecurityMiddleware()

export async function POST(request: NextRequest) {
  try {
    const context = await securityMiddleware.extractSecurityContext(request)
    if (!context) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createSupabaseServerClient()

    // Execute pending checkpoints function
    const { error } = await supabase.rpc('execute_pending_checkpoints')

    if (error) {
      throw new Error(`Failed to execute checkpoints: ${error.message}`)
    }

    // Get summary of executed checkpoints
    const { data: executedToday } = await supabase
      .from('card_checkpoints')
      .select(`
        *,
        card:product_cards(sku_interno, titulo_proposto, mlb_id)
      `)
      .eq('executed_at::date', new Date().toISOString().split('T')[0])
      .order('executed_at', { ascending: false })

    await securityMiddleware.logApiResponse(context, '/api/kanban/checkpoints', 'POST', 200, true)

    return NextResponse.json({
      success: true,
      message: 'Checkpoints executed successfully',
      executedToday: executedToday || []
    })

  } catch (error) {
    console.error('Execute Checkpoints API error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/kanban/checkpoints',
        'POST',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to execute checkpoints.' 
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
    const pending = searchParams.get('pending') === 'true'

    const supabase = createSupabaseServerClient()

    let query = supabase
      .from('card_checkpoints')
      .select(`
        *,
        card:product_cards(
          sku_interno, titulo_proposto, mlb_id, company_id,
          vendas_mensais_proj, conversao_proj
        )
      `)

    // Filter by company through card relationship
    if (cardId) {
      query = query.eq('card_id', cardId)
    } else {
      // Get all checkpoints for company's cards
      const { data: companyCards } = await supabase
        .from('product_cards')
        .select('id')
        .eq('company_id', context.company_id)

      const cardIds = companyCards?.map(card => card.id) || []
      if (cardIds.length > 0) {
        query = query.in('card_id', cardIds)
      } else {
        // No cards for this company
        return NextResponse.json({ checkpoints: [] })
      }
    }

    if (pending) {
      query = query.eq('executado', false).lte('data_checkpoint', new Date().toISOString().split('T')[0])
    }

    query = query.order('data_checkpoint', { ascending: false })

    const { data: checkpoints, error } = await query

    if (error) {
      throw new Error(`Failed to fetch checkpoints: ${error.message}`)
    }

    // Filter out checkpoints from other companies (extra security)
    const filteredCheckpoints = checkpoints?.filter(checkpoint => 
      checkpoint.card?.company_id === context.company_id
    ) || []

    await securityMiddleware.logApiResponse(context, '/api/kanban/checkpoints', 'GET', 200, true)

    return NextResponse.json({ checkpoints: filteredCheckpoints })

  } catch (error) {
    console.error('Get Checkpoints API error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/kanban/checkpoints',
        'GET',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to fetch checkpoints.' 
    }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const context = await securityMiddleware.extractSecurityContext(request)
    if (!context) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const checkpointId = searchParams.get('id')
    
    if (!checkpointId) {
      return NextResponse.json({ error: 'Checkpoint ID is required' }, { status: 400 })
    }

    const body = await request.json()
    const supabase = createSupabaseServerClient()

    // Verify checkpoint belongs to user's company
    const { data: checkpoint } = await supabase
      .from('card_checkpoints')
      .select(`
        *,
        card:product_cards(company_id)
      `)
      .eq('id', checkpointId)
      .single()

    if (!checkpoint || checkpoint.card?.company_id !== context.company_id) {
      return NextResponse.json({ error: 'Checkpoint not found' }, { status: 404 })
    }

    // Update checkpoint
    const { data: updatedCheckpoint, error } = await supabase
      .from('card_checkpoints')
      .update(body)
      .eq('id', checkpointId)
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to update checkpoint: ${error.message}`)
    }

    await securityMiddleware.logApiResponse(context, '/api/kanban/checkpoints', 'PATCH', 200, true)

    return NextResponse.json({ checkpoint: updatedCheckpoint })

  } catch (error) {
    console.error('Update Checkpoint API error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/kanban/checkpoints',
        'PATCH',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to update checkpoint.' 
    }, { status: 500 })
  }
}

/**
 * Manual checkpoint execution for specific card
 */
export async function PUT(request: NextRequest) {
  try {
    const context = await securityMiddleware.extractSecurityContext(request)
    if (!context) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { cardId, tipo } = body

    if (!cardId || !tipo) {
      return NextResponse.json({ 
        error: 'cardId and tipo are required' 
      }, { status: 400 })
    }

    const supabase = createSupabaseServerClient()

    // Verify card belongs to user's company
    const { data: card } = await supabase
      .from('product_cards')
      .select('*')
      .eq('id', cardId)
      .eq('company_id', context.company_id)
      .single()

    if (!card) {
      return NextResponse.json({ error: 'Card not found' }, { status: 404 })
    }

    // Get the specific checkpoint
    const { data: checkpoint } = await supabase
      .from('card_checkpoints')
      .select('*')
      .eq('card_id', cardId)
      .eq('tipo', tipo)
      .single()

    if (!checkpoint) {
      return NextResponse.json({ error: 'Checkpoint not found' }, { status: 404 })
    }

    // Get latest metrics for the card
    const { data: latestMetrics } = await supabase
      .from('card_metricas')
      .select('*')
      .eq('card_id', cardId)
      .order('periodo_fim', { ascending: false })
      .limit(1)
      .single()

    // Determine checkpoint status based on metrics
    let statusResultado = 'PENDENTE'
    if (latestMetrics) {
      statusResultado = latestMetrics.status_semaforo || 'PENDENTE'
    }

    // Update checkpoint as executed
    const { data: updatedCheckpoint, error } = await supabase
      .from('card_checkpoints')
      .update({
        executado: true,
        executed_at: new Date().toISOString(),
        status_resultado: statusResultado,
        metricas_snapshot: latestMetrics ? {
          vendas: latestMetrics.vendas,
          gmv: latestMetrics.gmv,
          conversao: latestMetrics.conversao,
          ticket_medio: latestMetrics.ticket_medio,
          performance_vendas: latestMetrics.performance_vendas,
          performance_conversao: latestMetrics.performance_conversao
        } : {},
        observacoes: `Checkpoint executado manualmente - Status: ${statusResultado}`
      })
      .eq('id', checkpoint.id)
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to execute checkpoint: ${error.message}`)
    }

    await securityMiddleware.logApiResponse(context, '/api/kanban/checkpoints', 'PUT', 200, true)

    return NextResponse.json({ 
      success: true,
      checkpoint: updatedCheckpoint,
      message: `Checkpoint ${tipo} executado com sucesso`
    })

  } catch (error) {
    console.error('Manual Execute Checkpoint API error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/kanban/checkpoints',
        'PUT',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to execute checkpoint manually.' 
    }, { status: 500 })
  }
}
