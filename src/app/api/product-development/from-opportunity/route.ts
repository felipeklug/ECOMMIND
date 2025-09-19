/**
 * Create Product Development Item from Market Opportunity API
 * Converts market opportunities into CRM pipeline items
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
    const { opportunities } = body // Array of opportunity objects

    if (!opportunities || !Array.isArray(opportunities) || opportunities.length === 0) {
      return NextResponse.json({ 
        error: 'Opportunities array is required' 
      }, { status: 400 })
    }

    const supabase = createSupabaseServerClient()

    // Get the "Ideias Detectadas" stage
    const { data: stage } = await supabase
      .from('product_pipeline_stages')
      .select('id')
      .eq('name', 'Ideias Detectadas')
      .single()

    if (!stage) {
      return NextResponse.json({ 
        error: 'Default pipeline stage not found' 
      }, { status: 500 })
    }

    const createdItems = []
    const errors = []

    // Process each opportunity
    for (const opportunity of opportunities) {
      try {
        // Use the database function to create the item
        const { data: itemId, error } = await supabase
          .rpc('create_product_from_opportunity', {
            p_company_id: context.company_id,
            p_opportunity_data: opportunity,
            p_created_by: context.user_id
          })

        if (error) {
          throw new Error(`Failed to create item from opportunity: ${error.message}`)
        }

        // Get the created item with full details
        const { data: item } = await supabase
          .from('product_development_items')
          .select(`
            *,
            stage:product_pipeline_stages(id, name, color),
            created_user:created_by(id, email)
          `)
          .eq('id', itemId)
          .single()

        if (item) {
          createdItems.push(item)
        }

      } catch (error) {
        console.error(`Error creating item from opportunity ${opportunity.id}:`, error)
        errors.push({
          opportunityId: opportunity.id,
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    await securityMiddleware.logApiResponse(
      context, 
      '/api/product-development/from-opportunity', 
      'POST', 
      201, 
      true
    )

    return NextResponse.json({
      success: true,
      created: createdItems.length,
      items: createdItems,
      errors: errors.length > 0 ? errors : undefined
    }, { status: 201 })

  } catch (error) {
    console.error('Create from opportunity error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/product-development/from-opportunity',
        'POST',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to create items from opportunities.' 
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

    // Get pipeline stages for reference
    const { data: stages } = await supabase
      .from('product_pipeline_stages')
      .select('*')
      .eq('is_active', true)
      .order('order_index')

    // Get recent items created from opportunities
    const { data: recentItems } = await supabase
      .from('product_development_items')
      .select(`
        id,
        title,
        brand,
        model,
        created_at,
        stage:product_pipeline_stages(name, color),
        market_data
      `)
      .eq('company_id', context.company_id)
      .not('market_data', 'is', null)
      .order('created_at', { ascending: false })
      .limit(10)

    await securityMiddleware.logApiResponse(
      context, 
      '/api/product-development/from-opportunity', 
      'GET', 
      200, 
      true
    )

    return NextResponse.json({
      stages: stages || [],
      recentItems: recentItems || []
    })

  } catch (error) {
    console.error('Get opportunity conversion data error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/product-development/from-opportunity',
        'GET',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to fetch opportunity conversion data.' 
    }, { status: 500 })
  }
}
