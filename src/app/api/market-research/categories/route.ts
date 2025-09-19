/**
 * Market Research Categories API
 * Provides category analysis data using REAL ML API data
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

    // Get ML credentials from database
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

    // Decrypt credentials
    const credentials = JSON.parse(decrypt(integration.credentials))

    // Create ML client
    const mlConfig = {
      ...getMercadoLivreConfig(),
      accessToken: credentials.access_token,
      refreshToken: credentials.refresh_token,
      userId: credentials.user_id
    }

    const mlClient = createMercadoLivreClient(mlConfig)

    // Get URL parameters
    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get('categoryId')

    if (categoryId) {
      // Get specific category details
      const categoryDetails = await mlClient.getCategoryDetails(categoryId)

      // Get category search results for analysis
      const searchResults = await mlClient.searchProducts({
        category: categoryId,
        limit: 200
      })

      // Analyze the results
      const analysis = analyzeCategoryData(searchResults, categoryDetails)

      await securityMiddleware.logApiResponse(context, '/api/market-research/categories', 'GET', 200, true)

      return NextResponse.json({ category: analysis })
    } else {
      // Get all categories and analyze top ones
      const allCategories = await mlClient.getCategories()

      // Analyze top 10 categories
      const topCategories = await Promise.all(
        allCategories.slice(0, 10).map(async (category) => {
          try {
            const [categoryDetails, searchResults] = await Promise.all([
              mlClient.getCategoryDetails(category.id),
              mlClient.searchProducts({ category: category.id, limit: 100 })
            ])

            return analyzeCategoryData(searchResults, categoryDetails)
          } catch (error) {
            console.error(`Error analyzing category ${category.id}:`, error)
            return {
              id: category.id,
              name: category.name,
              totalListings: 0,
              averagePrice: 0,
              priceRange: { min: 0, max: 0 },
              newVsUsed: { new: 0, used: 0 },
              officialStores: 0,
              saturationLevel: 'unknown' as const,
              growth: 0,
              subcategories: []
            }
          }
        })
      )

      await securityMiddleware.logApiResponse(context, '/api/market-research/categories', 'GET', 200, true)

      return NextResponse.json({ categories: topCategories.filter(cat => cat.totalListings > 0) })
    }

  } catch (error) {
    console.error('Categories API error:', error)

    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/market-research/categories',
        'GET',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }

    return NextResponse.json({
      error: 'Failed to fetch category data. Please check your ML integration.'
    }, { status: 500 })
  }
}

/**
 * Analyze category data from ML API results
 */
function analyzeCategoryData(searchResults: any, categoryDetails: any) {
  const results = searchResults.results || []
  const total = searchResults.paging?.total || 0

  // Calculate price statistics
  const prices = results.map((item: any) => item.price).filter((price: number) => price > 0)
  const averagePrice = prices.length > 0 ? prices.reduce((sum: number, price: number) => sum + price, 0) / prices.length : 0
  const minPrice = prices.length > 0 ? Math.min(...prices) : 0
  const maxPrice = prices.length > 0 ? Math.max(...prices) : 0

  // Calculate condition distribution
  const newItems = results.filter((item: any) => item.condition === 'new').length
  const usedItems = results.filter((item: any) => item.condition === 'used').length
  const totalConditionItems = newItems + usedItems

  // Count official stores
  const officialStores = new Set(
    results
      .filter((item: any) => item.official_store_id)
      .map((item: any) => item.official_store_id)
  ).size

  // Determine saturation level based on total listings
  let saturationLevel: 'low' | 'medium' | 'high' | 'critical'
  if (total < 1000) saturationLevel = 'low'
  else if (total < 10000) saturationLevel = 'medium'
  else if (total < 100000) saturationLevel = 'high'
  else saturationLevel = 'critical'

  return {
    id: categoryDetails.id,
    name: categoryDetails.name,
    totalListings: total,
    averagePrice: Math.round(averagePrice * 100) / 100,
    priceRange: {
      min: Math.round(minPrice * 100) / 100,
      max: Math.round(maxPrice * 100) / 100
    },
    newVsUsed: {
      new: totalConditionItems > 0 ? Math.round((newItems / totalConditionItems) * 100) : 0,
      used: totalConditionItems > 0 ? Math.round((usedItems / totalConditionItems) * 100) : 0
    },
    officialStores,
    saturationLevel,
    growth: 0, // Would need historical data to calculate
    subcategories: categoryDetails.children_categories?.slice(0, 5).map((sub: any) => ({
      id: sub.id,
      name: sub.name,
      listings: sub.total_items_in_this_category || 0,
      growth: 0 // Would need historical data
    })) || []
  }
}
