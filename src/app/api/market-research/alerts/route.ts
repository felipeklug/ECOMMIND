/**
 * Market Research Alerts API
 * Manages monitoring alerts using REAL ML API data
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

    // Get alerts from database
    const { data: alerts, error } = await supabase
      .from('market_research_alerts')
      .select('*')
      .eq('company_id', context.company_id)
      .order('created_at', { ascending: false })

    if (error) {
      throw new Error(`Failed to fetch alerts: ${error.message}`)
    }

    await securityMiddleware.logApiResponse(context, '/api/market-research/alerts', 'GET', 200, true)

    return NextResponse.json({ alerts: alerts || [] })

  } catch (error) {
    console.error('Alerts API error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/market-research/alerts',
        'GET',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to fetch alerts data.' 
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
    const { name, type, frequency, conditions, keywords, category } = body

    if (!name || !type || !frequency || !conditions) {
      return NextResponse.json({ 
        error: 'Missing required fields: name, type, frequency, conditions' 
      }, { status: 400 })
    }

    const supabase = createSupabaseServerClient()

    // Create new alert
    const { data: alert, error } = await supabase
      .from('market_research_alerts')
      .insert({
        company_id: context.company_id,
        name,
        type,
        frequency,
        conditions,
        keywords: keywords || [],
        category,
        status: 'active',
        last_triggered: null,
        trigger_count: 0
      })
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to create alert: ${error.message}`)
    }

    await securityMiddleware.logApiResponse(context, '/api/market-research/alerts', 'POST', 201, true)

    return NextResponse.json({ alert }, { status: 201 })

  } catch (error) {
    console.error('Create alert error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/market-research/alerts',
        'POST',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to create alert.' 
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
    const alertId = searchParams.get('id')
    
    if (!alertId) {
      return NextResponse.json({ error: 'Alert ID is required' }, { status: 400 })
    }

    const body = await request.json()
    const supabase = createSupabaseServerClient()

    // Update alert
    const { data: alert, error } = await supabase
      .from('market_research_alerts')
      .update(body)
      .eq('id', alertId)
      .eq('company_id', context.company_id)
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to update alert: ${error.message}`)
    }

    await securityMiddleware.logApiResponse(context, '/api/market-research/alerts', 'PATCH', 200, true)

    return NextResponse.json({ alert })

  } catch (error) {
    console.error('Update alert error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/market-research/alerts',
        'PATCH',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to update alert.' 
    }, { status: 500 })
  }
}
