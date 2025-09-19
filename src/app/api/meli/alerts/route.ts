import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { MLAlertSystem } from '@/core/monitoring/MLAlertSystem'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    const { searchParams } = new URL(request.url)
    
    // Get filter parameters
    const status = searchParams.get('status') || 'active'
    const type = searchParams.get('type')
    const severity = searchParams.get('severity')
    
    // Get user's company
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('id', user.id)
      .single()

    if (!profile?.company_id) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 })
    }

    // Mock alerts data - in reality this would come from alerts table
    const mockAlerts = [
      {
        id: 'alert_1',
        company_id: profile.company_id,
        rule_id: 'ml_low_stock',
        title: 'Estoque baixo: Smartphone XYZ Pro',
        description: 'Produto PHONE001 com apenas 3 unidades disponíveis no ML',
        severity: 'high',
        type: 'stock',
        data: {
          sku: 'PHONE001',
          meli_id: 'MLB123456789',
          available_quantity: 3,
          title: 'Smartphone XYZ Pro 128GB'
        },
        status: 'active',
        created_at: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        acknowledged_at: null,
        resolved_at: null
      },
      {
        id: 'alert_2',
        company_id: profile.company_id,
        rule_id: 'ml_questions_pending',
        title: '5 perguntas pendentes',
        description: 'Você tem 5 perguntas não respondidas há mais de 4 horas',
        severity: 'high',
        type: 'questions',
        data: {
          question_count: 5,
          oldest_question: new Date(Date.now() - 6 * 60 * 60 * 1000)
        },
        status: 'active',
        created_at: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
        acknowledged_at: null,
        resolved_at: null
      },
      {
        id: 'alert_3',
        company_id: profile.company_id,
        rule_id: 'ml_health_low',
        title: 'Health baixo: Fone Bluetooth Premium',
        description: 'Produto HEADPHONE001 com health score de 65%',
        severity: 'medium',
        type: 'health',
        data: {
          sku: 'HEADPHONE001',
          meli_id: 'MLB987654321',
          health_score: 65,
          title: 'Fone Bluetooth Premium'
        },
        status: 'active',
        created_at: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
        acknowledged_at: null,
        resolved_at: null
      }
    ]

    // Apply filters
    let filteredAlerts = mockAlerts.filter(alert => alert.company_id === profile.company_id)

    if (status) {
      filteredAlerts = filteredAlerts.filter(alert => alert.status === status)
    }

    if (type) {
      filteredAlerts = filteredAlerts.filter(alert => alert.type === type)
    }

    if (severity) {
      filteredAlerts = filteredAlerts.filter(alert => alert.severity === severity)
    }

    // Sort by created_at desc
    filteredAlerts.sort((a, b) => b.created_at.getTime() - a.created_at.getTime())

    return NextResponse.json({
      data: filteredAlerts,
      summary: {
        total: filteredAlerts.length,
        by_severity: {
          critical: filteredAlerts.filter(a => a.severity === 'critical').length,
          high: filteredAlerts.filter(a => a.severity === 'high').length,
          medium: filteredAlerts.filter(a => a.severity === 'medium').length,
          low: filteredAlerts.filter(a => a.severity === 'low').length
        },
        by_type: {
          stock: filteredAlerts.filter(a => a.type === 'stock').length,
          sync: filteredAlerts.filter(a => a.type === 'sync').length,
          health: filteredAlerts.filter(a => a.type === 'health').length,
          questions: filteredAlerts.filter(a => a.type === 'questions').length,
          performance: filteredAlerts.filter(a => a.type === 'performance').length
        }
      }
    })
    
  } catch (error) {
    console.error('Error in ML alerts API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    const body = await request.json()
    
    // Get user's company
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('id', user.id)
      .single()

    if (!profile?.company_id) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 })
    }
    
    const { action, alertId } = body
    
    switch (action) {
      case 'check_all':
        // Run alert system check
        const alertSystem = new MLAlertSystem()
        const newAlerts = await alertSystem.checkAllAlerts(profile.company_id)
        
        return NextResponse.json({
          success: true,
          message: `Alert check completed. ${newAlerts.length} new alerts generated.`,
          alerts: newAlerts
        })
        
      case 'acknowledge':
        if (!alertId) {
          return NextResponse.json({ error: 'Alert ID required' }, { status: 400 })
        }
        
        // TODO: Implement acknowledge alert
        return NextResponse.json({
          success: true,
          message: 'Alert acknowledged'
        })
        
      case 'resolve':
        if (!alertId) {
          return NextResponse.json({ error: 'Alert ID required' }, { status: 400 })
        }
        
        // TODO: Implement resolve alert
        return NextResponse.json({
          success: true,
          message: 'Alert resolved'
        })
        
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }
    
  } catch (error) {
    console.error('Error in ML alerts POST:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
