/**
 * Kanban From Opportunity API - Conversão de oportunidades em cards do Kanban
 * Integração entre o sistema de oportunidades e o pipeline Kanban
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

    const body = await request.json()
    const { opportunities } = body

    if (!opportunities || !Array.isArray(opportunities) || opportunities.length === 0) {
      return NextResponse.json({ 
        error: 'Opportunities array is required' 
      }, { status: 400 })
    }

    const supabase = createSupabaseServerClient()
    const createdCards = []
    const errors = []

    // Process each opportunity
    for (const opportunity of opportunities) {
      try {
        // Use the database function to create the card
        const { data: cardId, error } = await supabase
          .rpc('create_card_from_opportunity', {
            p_company_id: context.company_id,
            p_opportunity_data: opportunity,
            p_created_by: context.user_id
          })

        if (error) {
          throw new Error(`Failed to create card from opportunity: ${error.message}`)
        }

        // Get the created card with full details
        const { data: card } = await supabase
          .from('product_cards')
          .select('*')
          .eq('id', cardId)
          .single()

        if (card) {
          // Add sample MLB references if available
          if (opportunity.sampleItems && Array.isArray(opportunity.sampleItems)) {
            const mlbRefs = opportunity.sampleItems.map((item: any) => ({
              card_id: cardId,
              mlb_ref: item.id,
              titulo_ref: item.title,
              atributos_ref: {}
            }))

            if (mlbRefs.length > 0) {
              await supabase
                .from('card_mlb_refs')
                .insert(mlbRefs)
            }
          }

          createdCards.push(card)
        }

      } catch (error) {
        console.error(`Error creating card from opportunity ${opportunity.id}:`, error)
        errors.push({
          opportunityId: opportunity.id,
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    await securityMiddleware.logApiResponse(
      context, 
      '/api/kanban/from-opportunity', 
      'POST', 
      201, 
      true
    )

    return NextResponse.json({
      success: true,
      created: createdCards.length,
      cards: createdCards,
      errors: errors.length > 0 ? errors : undefined
    }, { status: 201 })

  } catch (error) {
    console.error('Create Kanban from opportunity error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/kanban/from-opportunity',
        'POST',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to create cards from opportunities.' 
    }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const context = await securityMiddleware.extractSecurityContext(request)
    if (!context) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createSupabaseServerClient()

    // Get recent cards created from opportunities
    const { data: recentCards } = await supabase
      .from('product_cards')
      .select(`
        id,
        sku_interno,
        titulo_proposto,
        categoria_id,
        estado,
        status_semaforo,
        preco_alvo,
        cmv_definitivo,
        created_at
      `)
      .eq('company_id', context.company_id)
      .order('created_at', { ascending: false })
      .limit(10)

    // Get conversion statistics
    const { data: allCards } = await supabase
      .from('product_cards')
      .select('estado, status_semaforo, created_at')
      .eq('company_id', context.company_id)

    const stats = {
      totalCards: allCards?.length || 0,
      byEstado: allCards?.reduce((acc: any, card: any) => {
        acc[card.estado] = (acc[card.estado] || 0) + 1
        return acc
      }, {}) || {},
      bySemaforo: allCards?.reduce((acc: any, card: any) => {
        acc[card.status_semaforo] = (acc[card.status_semaforo] || 0) + 1
        return acc
      }, {}) || {},
      recentConversions: allCards?.filter(card => {
        const createdDate = new Date(card.created_at)
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        return createdDate >= weekAgo
      }).length || 0
    }

    await securityMiddleware.logApiResponse(
      context, 
      '/api/kanban/from-opportunity', 
      'GET', 
      200, 
      true
    )

    return NextResponse.json({
      recentCards: recentCards || [],
      stats
    })

  } catch (error) {
    console.error('Get Kanban conversion data error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/kanban/from-opportunity',
        'GET',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to fetch conversion data.' 
    }, { status: 500 })
  }
}

/**
 * Bulk conversion with advanced options
 */
export async function PATCH(request: NextRequest) {
  try {
    const context = await securityMiddleware.extractSecurityContext(request)
    if (!context) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { 
      opportunities, 
      defaultCMVPercent = 0.7, 
      defaultConversaoProj = 0.0085,
      defaultVendasMensaisProj = 100,
      autoAddMLBRefs = true
    } = body

    if (!opportunities || !Array.isArray(opportunities)) {
      return NextResponse.json({ 
        error: 'Opportunities array is required' 
      }, { status: 400 })
    }

    const supabase = createSupabaseServerClient()
    const results = []

    for (const opportunity of opportunities) {
      try {
        // Generate SKU
        const { data: skuData } = await supabase
          .rpc('nextval', { sequence_name: 'sku_sequence' })
        
        const skuNumber = skuData || 1
        const skuInterno = `SKU-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(skuNumber).padStart(4, '0')}`

        // Calculate financial projections
        const precoAlvo = opportunity.competition?.averagePrice || 100
        const cmvDefinitivo = precoAlvo * defaultCMVPercent

        // Create card
        const { data: card, error } = await supabase
          .from('product_cards')
          .insert({
            company_id: context.company_id,
            sku_interno: skuInterno,
            categoria_id: opportunity.categoryId || 'default',
            titulo_proposto: opportunity.title,
            atributos_chave: {
              brand: opportunity.brand,
              model: opportunity.model,
              capacity: opportunity.capacity,
              score: opportunity.score,
              potential: opportunity.potential
            },
            preco_alvo: precoAlvo,
            cmv_definitivo: cmvDefinitivo,
            vendas_mensais_proj: defaultVendasMensaisProj,
            conversao_proj: defaultConversaoProj,
            created_by: context.user_id,
            estado: 'CRIAR_ANUNCIO'
          })
          .select()
          .single()

        if (error) {
          throw new Error(`Failed to create card: ${error.message}`)
        }

        // Add MLB references if enabled and available
        if (autoAddMLBRefs && opportunity.sampleItems && Array.isArray(opportunity.sampleItems)) {
          const mlbRefs = opportunity.sampleItems.slice(0, 5).map((item: any) => ({
            card_id: card.id,
            mlb_ref: item.id,
            titulo_ref: item.title,
            atributos_ref: {}
          }))

          if (mlbRefs.length > 0) {
            await supabase
              .from('card_mlb_refs')
              .insert(mlbRefs)
          }
        }

        results.push({
          opportunityId: opportunity.id,
          cardId: card.id,
          skuInterno: card.sku_interno,
          success: true
        })

      } catch (error) {
        results.push({
          opportunityId: opportunity.id,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    const successCount = results.filter(r => r.success).length
    const errorCount = results.filter(r => !r.success).length

    await securityMiddleware.logApiResponse(
      context, 
      '/api/kanban/from-opportunity', 
      'PATCH', 
      200, 
      true
    )

    return NextResponse.json({
      success: true,
      processed: opportunities.length,
      created: successCount,
      errors: errorCount,
      results
    })

  } catch (error) {
    console.error('Bulk Kanban conversion error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/kanban/from-opportunity',
        'PATCH',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to bulk convert opportunities.' 
    }, { status: 500 })
  }
}
