/**
 * Kanban Cards API - Gerenciamento de cards pós-oportunidade
 * Sistema completo de acompanhamento do desenvolvimento ao lançamento
 */

import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { SecurityMiddleware } from '@/lib/security/security-middleware'

const securityMiddleware = new SecurityMiddleware()

export async function GET(request: NextRequest) {
  try {
    const context = await securityMiddleware.extractSecurityContext(request)
    if (!context) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createSupabaseServerClient()
    const { searchParams } = new URL(request.url)
    
    const estado = searchParams.get('estado')
    const statusSemaforo = searchParams.get('statusSemaforo')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    let query = supabase
      .from('product_cards')
      .select(`
        *,
        mlb_refs:card_mlb_refs(mlb_ref, titulo_ref, atributos_ref),
        latest_metrics:card_metricas(
          periodo_inicio, periodo_fim, visitas, vendas, gmv,
          conversao, ticket_medio, status_semaforo,
          performance_vendas, performance_conversao
        ),
        checkpoints:card_checkpoints(
          tipo, data_checkpoint, executado, status_resultado, observacoes
        )
      `)
      .eq('company_id', context.company_id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    // Apply filters
    if (estado) query = query.eq('estado', estado)
    if (statusSemaforo) query = query.eq('status_semaforo', statusSemaforo)

    const { data: cards, error } = await query

    if (error) {
      throw new Error(`Failed to fetch cards: ${error.message}`)
    }

    // Get summary statistics
    const { data: summary } = await supabase
      .from('product_cards')
      .select('estado, status_semaforo')
      .eq('company_id', context.company_id)

    const stats = {
      total: summary?.length || 0,
      byEstado: summary?.reduce((acc: any, card: any) => {
        acc[card.estado] = (acc[card.estado] || 0) + 1
        return acc
      }, {}) || {},
      bySemaforo: summary?.reduce((acc: any, card: any) => {
        acc[card.status_semaforo] = (acc[card.status_semaforo] || 0) + 1
        return acc
      }, {}) || {}
    }

    await securityMiddleware.logApiResponse(context, '/api/kanban/cards', 'GET', 200, true)

    return NextResponse.json({
      cards: cards || [],
      stats,
      pagination: {
        offset,
        limit,
        total: summary?.length || 0
      }
    })

  } catch (error) {
    console.error('Kanban Cards API error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/kanban/cards',
        'GET',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to fetch kanban cards.' 
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const context = await securityMiddleware.extractSecurityContext(request)
    if (!context) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      skuInterno,
      categoriaId,
      tituloProposto,
      atributosChave,
      precoAlvo,
      cmvDefinitivo,
      aliquotaImpostos,
      freteMedio,
      vendasMensaisProj,
      conversaoProj,
      dataEstoqueDisponivel,
      mlbRefs
    } = body

    if (!skuInterno || !categoriaId || !tituloProposto || !precoAlvo || !cmvDefinitivo) {
      return NextResponse.json({ 
        error: 'Required fields: skuInterno, categoriaId, tituloProposto, precoAlvo, cmvDefinitivo' 
      }, { status: 400 })
    }

    const supabase = createSupabaseServerClient()

    // Create the card
    const { data: card, error } = await supabase
      .from('product_cards')
      .insert({
        company_id: context.company_id,
        sku_interno: skuInterno,
        categoria_id: categoriaId,
        titulo_proposto: tituloProposto,
        atributos_chave: atributosChave || {},
        preco_alvo: precoAlvo,
        cmv_definitivo: cmvDefinitivo,
        aliquota_impostos: aliquotaImpostos || 0.14,
        frete_medio: freteMedio || 0,
        vendas_mensais_proj: vendasMensaisProj,
        conversao_proj: conversaoProj,
        data_estoque_disponivel: dataEstoqueDisponivel,
        created_by: context.user_id,
        estado: 'CRIAR_ANUNCIO'
      })
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to create card: ${error.message}`)
    }

    // Add MLB references if provided
    if (mlbRefs && Array.isArray(mlbRefs) && mlbRefs.length > 0) {
      const mlbRefsData = mlbRefs.map((ref: any) => ({
        card_id: card.id,
        mlb_ref: ref.mlbId,
        titulo_ref: ref.titulo,
        atributos_ref: ref.atributos || {}
      }))

      await supabase
        .from('card_mlb_refs')
        .insert(mlbRefsData)
    }

    await securityMiddleware.logApiResponse(context, '/api/kanban/cards', 'POST', 201, true)

    return NextResponse.json({ card }, { status: 201 })

  } catch (error) {
    console.error('Create Kanban Card error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/kanban/cards',
        'POST',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to create kanban card.' 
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
    const cardId = searchParams.get('id')
    
    if (!cardId) {
      return NextResponse.json({ error: 'Card ID is required' }, { status: 400 })
    }

    const body = await request.json()
    const supabase = createSupabaseServerClient()

    // Update the card
    const { data: card, error } = await supabase
      .from('product_cards')
      .update(body)
      .eq('id', cardId)
      .eq('company_id', context.company_id)
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to update card: ${error.message}`)
    }

    if (!card) {
      return NextResponse.json({ error: 'Card not found' }, { status: 404 })
    }

    await securityMiddleware.logApiResponse(context, '/api/kanban/cards', 'PATCH', 200, true)

    return NextResponse.json({ card })

  } catch (error) {
    console.error('Update Kanban Card error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/kanban/cards',
        'PATCH',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to update kanban card.' 
    }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const context = await securityMiddleware.extractSecurityContext(request)
    if (!context) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const cardId = searchParams.get('id')
    
    if (!cardId) {
      return NextResponse.json({ error: 'Card ID is required' }, { status: 400 })
    }

    const supabase = createSupabaseServerClient()

    // Delete the card (cascade will handle related records)
    const { error } = await supabase
      .from('product_cards')
      .delete()
      .eq('id', cardId)
      .eq('company_id', context.company_id)

    if (error) {
      throw new Error(`Failed to delete card: ${error.message}`)
    }

    await securityMiddleware.logApiResponse(context, '/api/kanban/cards', 'DELETE', 200, true)

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Delete Kanban Card error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/kanban/cards',
        'DELETE',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to delete kanban card.' 
    }, { status: 500 })
  }
}
