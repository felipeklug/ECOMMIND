/**
 * My Categories API - Detecção automática de categorias principais
 * Analisa itens ativos e pedidos para descobrir onde o seller realmente atua
 */

import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { SecurityMiddleware } from '@/lib/security/security-middleware'
import { createMercadoLivreClient, getMercadoLivreConfig } from '@/lib/integrations/mercado-livre/client'
import { decrypt } from '@/lib/crypto'

const securityMiddleware = new SecurityMiddleware()

export async function GET(request: NextRequest) {
  try {
    const context = await securityMiddleware.extractSecurityContext(request)
    if (!context) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createSupabaseServerClient()

    // Get ML credentials
    const { data: integration } = await supabase
      .from('integrations')
      .select('credentials')
      .eq('company_id', context.company_id)
      .eq('type', 'mercado_livre')
      .eq('status', 'active')
      .single()

    if (!integration?.credentials) {
      return NextResponse.json({ 
        error: 'Mercado Livre integration not found. Please connect your ML account first.' 
      }, { status: 400 })
    }

    const credentials = JSON.parse(decrypt(integration.credentials))
    const mlConfig = {
      ...getMercadoLivreConfig(),
      accessToken: credentials.access_token,
      refreshToken: credentials.refresh_token,
      userId: credentials.user_id
    }
    const mlClient = createMercadoLivreClient(mlConfig)

    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || '60' // 30 or 60 days
    const metric = searchParams.get('metric') || 'gmv' // gmv, orders, stock

    // Get seller's active items
    const activeItems = await getAllSellerItems(mlClient)
    
    // Get seller's orders for the specified period
    const orders = await getSellerOrders(mlClient, parseInt(period))
    
    // Analyze categories
    const categoryAnalysis = await analyzeCategoriesPerformance(
      mlClient, 
      activeItems, 
      orders, 
      metric
    )

    await securityMiddleware.logApiResponse(context, '/api/market-research/my-categories', 'GET', 200, true)

    return NextResponse.json({
      categories: categoryAnalysis,
      summary: {
        totalActiveItems: activeItems.length,
        totalOrders: orders.length,
        period: parseInt(period),
        metric
      }
    })

  } catch (error) {
    console.error('My Categories API error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/market-research/my-categories',
        'GET',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to analyze categories. Please check your ML integration.' 
    }, { status: 500 })
  }
}

/**
 * Get all seller's active items (paginated)
 */
async function getAllSellerItems(mlClient: any) {
  const allItems = []
  let offset = 0
  const limit = 50

  while (true) {
    try {
      const response = await mlClient.getSellerItems(offset, limit)
      allItems.push(...response.results)
      
      if (response.results.length < limit) {
        break // No more items
      }
      
      offset += limit
    } catch (error) {
      console.error(`Error fetching items at offset ${offset}:`, error)
      break
    }
  }

  return allItems
}

/**
 * Get seller's orders for specified period
 */
async function getSellerOrders(mlClient: any, days: number) {
  const dateTo = new Date().toISOString()
  const dateFrom = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
  
  const allOrders = []
  let offset = 0
  const limit = 50

  while (true) {
    try {
      const response = await mlClient.getSellerOrdersDetailed({
        dateFrom,
        dateTo,
        offset,
        limit
      })
      
      // Filter only paid orders
      const paidOrders = response.results.filter(order => 
        order.payments?.some(payment => payment.status === 'approved')
      )
      
      allOrders.push(...paidOrders)
      
      if (response.results.length < limit) {
        break
      }
      
      offset += limit
    } catch (error) {
      console.error(`Error fetching orders at offset ${offset}:`, error)
      break
    }
  }

  return allOrders
}

/**
 * Analyze categories performance
 */
async function analyzeCategoriesPerformance(
  mlClient: any, 
  activeItems: any[], 
  orders: any[], 
  metric: string
) {
  // Get category details for all categories
  const categoryIds = new Set([
    ...activeItems.map(item => item.category_id),
    ...orders.flatMap(order => 
      order.order_items.map((item: any) => item.item.category_id)
    )
  ])

  const categoryDetails = new Map()
  for (const categoryId of categoryIds) {
    try {
      const details = await mlClient.getCategoryDetails(categoryId)
      categoryDetails.set(categoryId, details)
    } catch (error) {
      console.error(`Error fetching category ${categoryId}:`, error)
      categoryDetails.set(categoryId, { id: categoryId, name: categoryId })
    }
  }

  // Analyze by category
  const categoryMap = new Map()

  // Process active items (stock analysis)
  activeItems.forEach(item => {
    const categoryId = item.category_id
    if (!categoryMap.has(categoryId)) {
      categoryMap.set(categoryId, {
        categoryId,
        name: categoryDetails.get(categoryId)?.name || categoryId,
        activeItems: 0,
        totalStock: 0,
        averagePrice: 0,
        totalValue: 0,
        orders30d: 0,
        orders60d: 0,
        gmv30d: 0,
        gmv60d: 0,
        items: []
      })
    }

    const category = categoryMap.get(categoryId)
    category.activeItems++
    category.totalStock += item.available_quantity || 0
    category.totalValue += (item.price || 0) * (item.available_quantity || 0)
    category.items.push(item)
  })

  // Process orders (sales analysis)
  orders.forEach(order => {
    const orderDate = new Date(order.date_created)
    const daysAgo = (Date.now() - orderDate.getTime()) / (1000 * 60 * 60 * 24)
    
    order.order_items.forEach((orderItem: any) => {
      const categoryId = orderItem.item.category_id
      if (!categoryMap.has(categoryId)) {
        categoryMap.set(categoryId, {
          categoryId,
          name: categoryDetails.get(categoryId)?.name || categoryId,
          activeItems: 0,
          totalStock: 0,
          averagePrice: 0,
          totalValue: 0,
          orders30d: 0,
          orders60d: 0,
          gmv30d: 0,
          gmv60d: 0,
          items: []
        })
      }

      const category = categoryMap.get(categoryId)
      const quantity = orderItem.quantity || 0
      const revenue = (orderItem.unit_price || 0) * quantity

      if (daysAgo <= 30) {
        category.orders30d += quantity
        category.gmv30d += revenue
      }
      if (daysAgo <= 60) {
        category.orders60d += quantity
        category.gmv60d += revenue
      }
    })
  })

  // Calculate averages and growth
  const categories = Array.from(categoryMap.values()).map(category => {
    const prices = category.items.map((item: any) => item.price).filter((price: number) => price > 0)
    category.averagePrice = prices.length > 0 
      ? prices.reduce((sum: number, price: number) => sum + price, 0) / prices.length 
      : 0

    // Calculate growth (60d vs 30d)
    const gmv30dRate = category.gmv30d / 30
    const gmv60dRate = category.gmv60d / 60
    const growth = gmv60dRate > 0 ? ((gmv30dRate - gmv60dRate) / gmv60dRate) * 100 : 0

    return {
      ...category,
      averagePrice: Math.round(category.averagePrice * 100) / 100,
      growth: Math.round(growth * 10) / 10,
      // Calculate score based on selected metric
      score: calculateCategoryScore(category, metric)
    }
  })

  // Sort by score and return top 10
  return categories
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
}

/**
 * Calculate category score based on metric
 */
function calculateCategoryScore(category: any, metric: string): number {
  switch (metric) {
    case 'gmv':
      return category.gmv60d
    case 'orders':
      return category.orders60d
    case 'stock':
      return category.totalValue
    case 'growth':
      return Math.max(0, category.growth || 0)
    default:
      return category.gmv60d
  }
}
