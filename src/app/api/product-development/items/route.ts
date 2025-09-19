/**
 * Product Development Items API
 * Manages the CRM/Kanban pipeline for product development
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
    
    const stageId = searchParams.get('stageId')
    const status = searchParams.get('status')
    const assignedTo = searchParams.get('assignedTo')
    const priority = searchParams.get('priority')

    let query = supabase
      .from('product_development_items')
      .select(`
        *,
        stage:product_pipeline_stages(id, name, color),
        assigned_user:assigned_to(id, email),
        created_user:created_by(id, email),
        comments:product_development_comments(
          id, comment, comment_type, created_at,
          user:user_id(id, email)
        )
      `)
      .eq('company_id', context.company_id)
      .order('created_at', { ascending: false })

    // Apply filters
    if (stageId) query = query.eq('stage_id', stageId)
    if (status) query = query.eq('status', status)
    if (assignedTo) query = query.eq('assigned_to', assignedTo)
    if (priority) query = query.eq('priority', priority)

    const { data: items, error } = await query

    if (error) {
      throw new Error(`Failed to fetch product development items: ${error.message}`)
    }

    // Get pipeline stages for context
    const { data: stages } = await supabase
      .from('product_pipeline_stages')
      .select('*')
      .eq('is_active', true)
      .order('order_index')

    await securityMiddleware.logApiResponse(context, '/api/product-development/items', 'GET', 200, true)

    return NextResponse.json({
      items: items || [],
      stages: stages || []
    })

  } catch (error) {
    console.error('Product Development Items API error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/product-development/items',
        'GET',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to fetch product development items.' 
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
      title,
      brand,
      model,
      variation,
      categoryId,
      marketData,
      targetPrice,
      cmv,
      taxRate,
      averageShipping,
      monthlyDemand,
      demandJustification,
      initialLotSize,
      setupCost,
      expectedStockDate,
      assignedTo,
      priority,
      tags,
      notes,
      stageId
    } = body

    if (!title) {
      return NextResponse.json({ 
        error: 'Title is required' 
      }, { status: 400 })
    }

    const supabase = createSupabaseServerClient()

    // Get default stage if not provided
    let finalStageId = stageId
    if (!finalStageId) {
      const { data: defaultStage } = await supabase
        .from('product_pipeline_stages')
        .select('id')
        .eq('name', 'Ideias Detectadas')
        .single()
      
      finalStageId = defaultStage?.id
    }

    // Create the item
    const { data: item, error } = await supabase
      .from('product_development_items')
      .insert({
        company_id: context.company_id,
        stage_id: finalStageId,
        title,
        brand,
        model,
        variation,
        category_id: categoryId,
        market_data: marketData || {},
        target_price: targetPrice,
        cmv,
        tax_rate: taxRate,
        average_shipping: averageShipping,
        monthly_demand: monthlyDemand,
        demand_justification: demandJustification,
        initial_lot_size: initialLotSize,
        setup_cost: setupCost,
        expected_stock_date: expectedStockDate,
        assigned_to: assignedTo,
        priority: priority || 'medium',
        tags: tags || [],
        notes,
        created_by: context.user_id
      })
      .select(`
        *,
        stage:product_pipeline_stages(id, name, color)
      `)
      .single()

    if (error) {
      throw new Error(`Failed to create product development item: ${error.message}`)
    }

    // Add initial comment
    await supabase
      .from('product_development_comments')
      .insert({
        item_id: item.id,
        user_id: context.user_id,
        comment: 'Item criado no pipeline de desenvolvimento',
        comment_type: 'comment'
      })

    await securityMiddleware.logApiResponse(context, '/api/product-development/items', 'POST', 201, true)

    return NextResponse.json({ item }, { status: 201 })

  } catch (error) {
    console.error('Create Product Development Item error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/product-development/items',
        'POST',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to create product development item.' 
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
    const itemId = searchParams.get('id')
    
    if (!itemId) {
      return NextResponse.json({ error: 'Item ID is required' }, { status: 400 })
    }

    const body = await request.json()
    const supabase = createSupabaseServerClient()

    // Get current item for comparison
    const { data: currentItem } = await supabase
      .from('product_development_items')
      .select('*')
      .eq('id', itemId)
      .eq('company_id', context.company_id)
      .single()

    if (!currentItem) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 })
    }

    // Update the item
    const { data: item, error } = await supabase
      .from('product_development_items')
      .update(body)
      .eq('id', itemId)
      .eq('company_id', context.company_id)
      .select(`
        *,
        stage:product_pipeline_stages(id, name, color)
      `)
      .single()

    if (error) {
      throw new Error(`Failed to update product development item: ${error.message}`)
    }

    // Add comment for significant changes
    const comments = []
    
    if (body.stage_id && body.stage_id !== currentItem.stage_id) {
      const { data: newStage } = await supabase
        .from('product_pipeline_stages')
        .select('name')
        .eq('id', body.stage_id)
        .single()
      
      comments.push({
        item_id: itemId,
        user_id: context.user_id,
        comment: `Item movido para: ${newStage?.name}`,
        comment_type: 'stage_change'
      })
    }

    if (body.status && body.status !== currentItem.status) {
      comments.push({
        item_id: itemId,
        user_id: context.user_id,
        comment: `Status alterado para: ${body.status}`,
        comment_type: 'status_change'
      })
    }

    if (body.assigned_to && body.assigned_to !== currentItem.assigned_to) {
      comments.push({
        item_id: itemId,
        user_id: context.user_id,
        comment: `Item reatribuído`,
        comment_type: 'comment'
      })
    }

    // Insert comments
    if (comments.length > 0) {
      await supabase
        .from('product_development_comments')
        .insert(comments)
    }

    await securityMiddleware.logApiResponse(context, '/api/product-development/items', 'PATCH', 200, true)

    return NextResponse.json({ item })

  } catch (error) {
    console.error('Update Product Development Item error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/product-development/items',
        'PATCH',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to update product development item.' 
    }, { status: 500 })
  }
}
