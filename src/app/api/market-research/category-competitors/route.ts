/**
 * Category Competitors API - Análise de concorrentes na categoria
 * Identifica "quem aparece na prateleira" nas categorias do seller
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
    const categoryId = searchParams.get('categoryId')
    const keyword = searchParams.get('keyword')
    const medalFilter = searchParams.get('medal') // platinum, gold, silver
    const officialFilter = searchParams.get('official') // true, false
    const fulfillmentFilter = searchParams.get('fulfillment') // true, false
    const conditionFilter = searchParams.get('condition') // new, used
    const priceMin = searchParams.get('priceMin')
    const priceMax = searchParams.get('priceMax')

    if (!categoryId && !keyword) {
      return NextResponse.json({ 
        error: 'Either categoryId or keyword is required' 
      }, { status: 400 })
    }

    // Analyze competitors in the category/keyword
    const competitorAnalysis = await analyzeCompetitorsInCategory(mlClient, {
      categoryId,
      keyword,
      filters: {
        medal: medalFilter,
        official: officialFilter === 'true',
        fulfillment: fulfillmentFilter === 'true',
        condition: conditionFilter,
        priceMin: priceMin ? parseFloat(priceMin) : undefined,
        priceMax: priceMax ? parseFloat(priceMax) : undefined
      }
    })

    await securityMiddleware.logApiResponse(context, '/api/market-research/category-competitors', 'GET', 200, true)

    return NextResponse.json(competitorAnalysis)

  } catch (error) {
    console.error('Category Competitors API error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/market-research/category-competitors',
        'GET',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to analyze category competitors. Please check your ML integration.' 
    }, { status: 500 })
  }
}

/**
 * Analyze competitors in category/keyword
 */
async function analyzeCompetitorsInCategory(mlClient: any, options: {
  categoryId?: string
  keyword?: string
  filters: {
    medal?: string
    official?: boolean
    fulfillment?: boolean
    condition?: string
    priceMin?: number
    priceMax?: number
  }
}) {
  // Get search results (paginated to get more data)
  const allResults = []
  const maxResults = 500 // Top 500 results for comprehensive analysis
  const limit = 50

  for (let offset = 0; offset < maxResults; offset += limit) {
    try {
      const searchOptions: any = {
        offset,
        limit,
        sort: 'relevance'
      }

      if (options.categoryId) {
        searchOptions.category = options.categoryId
      }
      if (options.keyword) {
        searchOptions.q = options.keyword
      }
      if (options.filters.condition) {
        searchOptions.condition = options.filters.condition
      }

      const response = await mlClient.searchProducts(searchOptions)
      
      if (!response.results || response.results.length === 0) {
        break
      }

      allResults.push(...response.results)

      if (response.results.length < limit) {
        break
      }
    } catch (error) {
      console.error(`Error fetching results at offset ${offset}:`, error)
      break
    }
  }

  // Apply filters
  let filteredResults = allResults

  if (options.filters.official !== undefined) {
    filteredResults = filteredResults.filter(item => 
      options.filters.official ? !!item.official_store_id : !item.official_store_id
    )
  }

  if (options.filters.fulfillment) {
    filteredResults = filteredResults.filter(item => 
      item.shipping?.tags?.includes('fulfillment') || 
      item.shipping?.tags?.includes('self_service_in')
    )
  }

  if (options.filters.priceMin !== undefined) {
    filteredResults = filteredResults.filter(item => item.price >= options.filters.priceMin!)
  }

  if (options.filters.priceMax !== undefined) {
    filteredResults = filteredResults.filter(item => item.price <= options.filters.priceMax!)
  }

  // Analyze sellers
  const sellerMap = new Map()
  const totalResults = filteredResults.length

  filteredResults.forEach((item, index) => {
    const sellerId = item.seller?.id
    if (!sellerId) return

    if (!sellerMap.has(sellerId)) {
      sellerMap.set(sellerId, {
        id: sellerId,
        nickname: item.seller.nickname,
        items: [],
        positions: [],
        isOfficialStore: !!item.official_store_id,
        officialStoreId: item.official_store_id,
        powerSellerStatus: null, // Will be fetched later
        shareOfShelf: 0,
        averagePrice: 0,
        medianPrice: 0,
        priceRange: { min: Infinity, max: 0 },
        fulfillmentPercentage: 0,
        freeShippingPercentage: 0,
        newConditionPercentage: 0
      })
    }

    const seller = sellerMap.get(sellerId)
    seller.items.push(item)
    seller.positions.push(index + 1) // 1-based position
  })

  // Calculate seller metrics
  const sellers = Array.from(sellerMap.values()).map(seller => {
    const prices = seller.items.map((item: any) => item.price).filter((p: number) => p > 0)
    const fulfillmentItems = seller.items.filter((item: any) => 
      item.shipping?.tags?.includes('fulfillment') || 
      item.shipping?.tags?.includes('self_service_in')
    )
    const freeShippingItems = seller.items.filter((item: any) => item.shipping?.free_shipping)
    const newItems = seller.items.filter((item: any) => item.condition === 'new')

    seller.shareOfShelf = (seller.items.length / totalResults) * 100
    seller.averagePrice = prices.length > 0 ? prices.reduce((sum, price) => sum + price, 0) / prices.length : 0
    seller.medianPrice = prices.length > 0 ? prices.sort((a, b) => a - b)[Math.floor(prices.length / 2)] : 0
    seller.priceRange.min = prices.length > 0 ? Math.min(...prices) : 0
    seller.priceRange.max = prices.length > 0 ? Math.max(...prices) : 0
    seller.fulfillmentPercentage = (fulfillmentItems.length / seller.items.length) * 100
    seller.freeShippingPercentage = (freeShippingItems.length / seller.items.length) * 100
    seller.newConditionPercentage = (newItems.length / seller.items.length) * 100

    return seller
  })

  // Get detailed seller information for top sellers
  const topSellers = sellers
    .sort((a, b) => b.shareOfShelf - a.shareOfShelf)
    .slice(0, 20)

  for (const seller of topSellers) {
    try {
      const sellerInfo = await mlClient.getSellerInfo(seller.id)
      seller.powerSellerStatus = sellerInfo.seller_reputation?.level_id || 'none'
      seller.reputation = {
        level: sellerInfo.seller_reputation?.level_id || 'none',
        transactions: sellerInfo.seller_reputation?.transactions?.total || 0,
        score: calculateReputationScore(sellerInfo.seller_reputation)
      }
    } catch (error) {
      console.error(`Error fetching seller info for ${seller.id}:`, error)
      seller.powerSellerStatus = 'unknown'
      seller.reputation = { level: 'unknown', transactions: 0, score: 0 }
    }
  }

  // Apply medal filter after getting seller info
  let finalSellers = topSellers
  if (options.filters.medal) {
    finalSellers = topSellers.filter(seller => 
      seller.powerSellerStatus?.toLowerCase().includes(options.filters.medal!.toLowerCase())
    )
  }

  // Calculate market insights
  const marketInsights = calculateMarketInsights(filteredResults, finalSellers)

  return {
    sellers: finalSellers.map(seller => ({
      ...seller,
      averagePrice: Math.round(seller.averagePrice * 100) / 100,
      medianPrice: Math.round(seller.medianPrice * 100) / 100,
      shareOfShelf: Math.round(seller.shareOfShelf * 100) / 100,
      fulfillmentPercentage: Math.round(seller.fulfillmentPercentage * 10) / 10,
      freeShippingPercentage: Math.round(seller.freeShippingPercentage * 10) / 10,
      newConditionPercentage: Math.round(seller.newConditionPercentage * 10) / 10,
      priceRange: {
        min: Math.round(seller.priceRange.min * 100) / 100,
        max: Math.round(seller.priceRange.max * 100) / 100
      }
    })),
    insights: marketInsights,
    summary: {
      totalResults: totalResults,
      uniqueSellers: sellers.length,
      topSellersAnalyzed: finalSellers.length,
      filters: options.filters
    }
  }
}

/**
 * Calculate reputation score from ML data
 */
function calculateReputationScore(reputation: any): number {
  if (!reputation?.transactions?.ratings) return 0
  
  const { positive = 0, negative = 0, neutral = 0 } = reputation.transactions.ratings
  const total = positive + negative + neutral
  
  if (total === 0) return 0
  
  return Math.round(((positive * 5 + neutral * 3 + negative * 1) / (total * 5)) * 5 * 10) / 10
}

/**
 * Calculate market insights
 */
function calculateMarketInsights(results: any[], sellers: any[]) {
  const officialStores = sellers.filter(s => s.isOfficialStore).length
  const platinumSellers = sellers.filter(s => s.powerSellerStatus?.includes('platinum')).length
  const goldSellers = sellers.filter(s => s.powerSellerStatus?.includes('gold')).length
  
  const prices = results.map(item => item.price).filter(p => p > 0)
  const freeShippingItems = results.filter(item => item.shipping?.free_shipping).length
  const fulfillmentItems = results.filter(item => 
    item.shipping?.tags?.includes('fulfillment') || 
    item.shipping?.tags?.includes('self_service_in')
  ).length

  return {
    marketConcentration: {
      top5ShareOfShelf: sellers.slice(0, 5).reduce((sum, s) => sum + s.shareOfShelf, 0),
      top10ShareOfShelf: sellers.slice(0, 10).reduce((sum, s) => sum + s.shareOfShelf, 0)
    },
    sellerTypes: {
      officialStores: (officialStores / sellers.length) * 100,
      platinumSellers: (platinumSellers / sellers.length) * 100,
      goldSellers: (goldSellers / sellers.length) * 100
    },
    marketFeatures: {
      freeShippingPercentage: (freeShippingItems / results.length) * 100,
      fulfillmentPercentage: (fulfillmentItems / results.length) * 100,
      averagePrice: prices.length > 0 ? prices.reduce((sum, p) => sum + p, 0) / prices.length : 0,
      priceRange: {
        min: prices.length > 0 ? Math.min(...prices) : 0,
        max: prices.length > 0 ? Math.max(...prices) : 0
      }
    }
  }
}
