/**
 * Market Research Market Changes API
 * Tracks and reports market changes using REAL ML API data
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

    // Get recent market changes from database
    const { data: changes, error } = await supabase
      .from('market_research_changes')
      .select('*')
      .eq('company_id', context.company_id)
      .order('timestamp', { ascending: false })
      .limit(50)

    if (error) {
      throw new Error(`Failed to fetch market changes: ${error.message}`)
    }

    await securityMiddleware.logApiResponse(context, '/api/market-research/market-changes', 'GET', 200, true)

    return NextResponse.json({ changes: changes || [] })

  } catch (error) {
    console.error('Market Changes API error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/market-research/market-changes',
        'GET',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to fetch market changes data.' 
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
    const { type, title, description, impact, category, actionRequired, metadata } = body

    if (!type || !title || !description) {
      return NextResponse.json({ 
        error: 'Missing required fields: type, title, description' 
      }, { status: 400 })
    }

    const supabase = createSupabaseServerClient()

    // Create new market change record
    const { data: change, error } = await supabase
      .from('market_research_changes')
      .insert({
        company_id: context.company_id,
        type,
        title,
        description,
        impact: impact || 'medium',
        category: category || 'general',
        action_required: actionRequired || false,
        metadata: metadata || {},
        timestamp: new Date().toISOString()
      })
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to create market change: ${error.message}`)
    }

    await securityMiddleware.logApiResponse(context, '/api/market-research/market-changes', 'POST', 201, true)

    return NextResponse.json({ change }, { status: 201 })

  } catch (error) {
    console.error('Create market change error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/market-research/market-changes',
        'POST',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to create market change record.' 
    }, { status: 500 })
  }
}
