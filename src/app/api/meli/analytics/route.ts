import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    const { searchParams } = new URL(request.url)
    
    // Get period parameter
    const period = searchParams.get('period') || 'last_30_days'
    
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

    // Calculate date range based on period
    const { startDate, endDate, previousStartDate, previousEndDate } = calculateDateRange(period)
    
    // Get overview metrics
    const overviewMetrics = await getOverviewMetrics(supabase, profile.company_id, startDate, endDate, previousStartDate, previousEndDate)
    
    // Get top products
    const topProducts = await getTopProducts(supabase, profile.company_id, startDate, endDate)
    
    // Get performance metrics
    const performanceMetrics = await getPerformanceMetrics(supabase, profile.company_id, startDate, endDate)
    
    // Get fees breakdown
    const feesBreakdown = await getFeesBreakdown(supabase, profile.company_id, startDate, endDate)
    
    return NextResponse.json({
      overview: overviewMetrics,
      top_products: topProducts,
      performance_metrics: performanceMetrics,
      fees_breakdown: feesBreakdown
    })
    
  } catch (error) {
    console.error('Error in ML analytics API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

function calculateDateRange(period: string) {
  const now = new Date()
  let startDate: Date, endDate: Date, previousStartDate: Date, previousEndDate: Date
  
  switch (period) {
    case 'last_7_days':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      endDate = now
      previousStartDate = new Date(startDate.getTime() - 7 * 24 * 60 * 60 * 1000)
      previousEndDate = startDate
      break
      
    case 'last_30_days':
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      endDate = now
      previousStartDate = new Date(startDate.getTime() - 30 * 24 * 60 * 60 * 1000)
      previousEndDate = startDate
      break
      
    case 'last_90_days':
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
      endDate = now
      previousStartDate = new Date(startDate.getTime() - 90 * 24 * 60 * 60 * 1000)
      previousEndDate = startDate
      break
      
    case 'this_month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1)
      endDate = now
      previousStartDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      previousEndDate = new Date(now.getFullYear(), now.getMonth(), 1)
      break
      
    case 'last_month':
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      endDate = new Date(now.getFullYear(), now.getMonth(), 1)
      previousStartDate = new Date(now.getFullYear(), now.getMonth() - 2, 1)
      previousEndDate = startDate
      break
      
    default:
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      endDate = now
      previousStartDate = new Date(startDate.getTime() - 30 * 24 * 60 * 60 * 1000)
      previousEndDate = startDate
  }
  
  return { startDate, endDate, previousStartDate, previousEndDate }
}

async function getOverviewMetrics(supabase: any, companyId: string, startDate: Date, endDate: Date, previousStartDate: Date, previousEndDate: Date) {
  // Get current period orders
  const { data: currentOrders } = await supabase
    .from('orders')
    .select('total_amount, shipping_cost, metadata')
    .eq('company_id', companyId)
    .eq('channel', 'meli')
    .gte('order_dt', startDate.toISOString())
    .lte('order_dt', endDate.toISOString())
  
  // Get previous period orders for comparison
  const { data: previousOrders } = await supabase
    .from('orders')
    .select('total_amount, shipping_cost')
    .eq('company_id', companyId)
    .eq('channel', 'meli')
    .gte('order_dt', previousStartDate.toISOString())
    .lte('order_dt', previousEndDate.toISOString())
  
  // Calculate current metrics
  const totalSales = currentOrders?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0
  const totalOrders = currentOrders?.length || 0
  const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0
  
  // Calculate fees
  const totalFees = currentOrders?.reduce((sum, order) => {
    const fees = order.metadata?.fees || {}
    return sum + (fees.marketplace_fee || 0) + (fees.payment_fee || 0)
  }, 0) || 0
  
  const netRevenue = totalSales - totalFees
  
  // Calculate previous metrics for comparison
  const previousTotalSales = previousOrders?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0
  const previousTotalOrders = previousOrders?.length || 0
  const previousAvgOrderValue = previousTotalOrders > 0 ? previousTotalSales / previousTotalOrders : 0
  
  // Calculate percentage changes
  const salesChange = previousTotalSales > 0 ? ((totalSales - previousTotalSales) / previousTotalSales) * 100 : 0
  const ordersChange = previousTotalOrders > 0 ? ((totalOrders - previousTotalOrders) / previousTotalOrders) * 100 : 0
  const aovChange = previousAvgOrderValue > 0 ? ((avgOrderValue - previousAvgOrderValue) / previousAvgOrderValue) * 100 : 0
  
  return {
    total_sales: totalSales,
    total_orders: totalOrders,
    avg_order_value: avgOrderValue,
    total_fees: totalFees,
    net_revenue: netRevenue,
    conversion_rate: 3.2, // Mock - would need views data
    period_comparison: {
      sales_change: salesChange,
      orders_change: ordersChange,
      aov_change: aovChange
    }
  }
}

async function getTopProducts(supabase: any, companyId: string, startDate: Date, endDate: Date) {
  const { data: orderItems } = await supabase
    .from('order_items')
    .select(`
      sku,
      product_name,
      quantity,
      total_price,
      orders!inner (
        order_dt,
        channel,
        company_id
      )
    `)
    .eq('orders.company_id', companyId)
    .eq('orders.channel', 'meli')
    .gte('orders.order_dt', startDate.toISOString())
    .lte('orders.order_dt', endDate.toISOString())
  
  // Group by SKU and calculate metrics
  const productMetrics = orderItems?.reduce((acc: any, item) => {
    const sku = item.sku
    if (!acc[sku]) {
      acc[sku] = {
        id: sku,
        title: item.product_name,
        sales: 0,
        revenue: 0,
        units_sold: 0,
        views: Math.floor(Math.random() * 5000) + 1000, // Mock
        conversion_rate: Math.random() * 5 + 1 // Mock
      }
    }
    
    acc[sku].sales += item.total_price || 0
    acc[sku].revenue += (item.total_price || 0) * 0.85 // Assuming 15% fees
    acc[sku].units_sold += item.quantity || 0
    
    return acc
  }, {}) || {}
  
  // Convert to array and sort by sales
  return Object.values(productMetrics)
    .sort((a: any, b: any) => b.sales - a.sales)
    .slice(0, 10)
}

async function getPerformanceMetrics(supabase: any, companyId: string, startDate: Date, endDate: Date) {
  // Mock performance metrics - in reality these would come from ML API or tracking
  return {
    total_views: Math.floor(Math.random() * 50000) + 30000,
    total_visits: Math.floor(Math.random() * 15000) + 8000,
    questions_received: Math.floor(Math.random() * 100) + 50,
    questions_answered: Math.floor(Math.random() * 90) + 45,
    avg_response_time: Math.random() * 5 + 1,
    reputation: {
      score: 4.8,
      level: 'Mercado Líder Platinum',
      transactions: Math.floor(Math.random() * 2000) + 1000
    }
  }
}

async function getFeesBreakdown(supabase: any, companyId: string, startDate: Date, endDate: Date) {
  const { data: fees } = await supabase
    .from('fact_fees')
    .select('fee_amount, metadata')
    .eq('company_id', companyId)
    .eq('channel', 'meli')
    .gte('fee_date', startDate.toISOString().split('T')[0])
    .lte('fee_date', endDate.toISOString().split('T')[0])
  
  const breakdown = fees?.reduce((acc, fee) => {
    const metadata = fee.metadata || {}
    const feeBreakdown = metadata.breakdown || {}
    
    acc.listing_fees += feeBreakdown.listing_fee || 0
    acc.sale_fees += feeBreakdown.sale_fee || 0
    acc.payment_fees += feeBreakdown.payment_fee || 0
    acc.shipping_fees += feeBreakdown.shipping_fee || 0
    acc.total_fees += fee.fee_amount || 0
    
    return acc
  }, {
    listing_fees: 0,
    sale_fees: 0,
    payment_fees: 0,
    shipping_fees: 0,
    total_fees: 0
  }) || {
    listing_fees: 0,
    sale_fees: 0,
    payment_fees: 0,
    shipping_fees: 0,
    total_fees: 0
  }
  
  return breakdown
}
