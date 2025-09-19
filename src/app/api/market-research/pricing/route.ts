/**
 * Market Research Pricing API
 * Provides pricing analysis using REAL ML API data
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
    const keyword = searchParams.get('keyword') || 'smartphone'
    const category = searchParams.get('category')

    // Search for products to analyze pricing
    const searchResults = await mlClient.searchProducts({ 
      q: keyword,
      category: category || undefined,
      limit: 200,
      sort: 'price_asc'
    })

    // Analyze pricing data
    const analysis = analyzePricingData(searchResults)

    await securityMiddleware.logApiResponse(context, '/api/market-research/pricing', 'GET', 200, true)

    return NextResponse.json(analysis)

  } catch (error) {
    console.error('Pricing API error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/market-research/pricing',
        'GET',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to fetch pricing data. Please check your ML integration.' 
    }, { status: 500 })
  }
}

/**
 * Analyze pricing data from search results
 */
function analyzePricingData(searchResults: any) {
  const results = searchResults.results || []
  const prices = results.map((item: any) => item.price).filter((price: number) => price > 0)
  
  if (prices.length === 0) {
    return {
      priceRanges: [],
      gaps: [],
      freeShippingImpact: { withFreeShipping: 0, withoutFreeShipping: 0, premium: 0 },
      officialStoreImpact: { officialStore: 0, regularSeller: 0, premium: 0 },
      statistics: { min: 0, max: 0, median: 0, average: 0, count: 0 }
    }
  }

  prices.sort((a, b) => a - b)
  
  // Calculate statistics
  const min = prices[0]
  const max = prices[prices.length - 1]
  const median = prices[Math.floor(prices.length / 2)]
  const average = prices.reduce((sum, price) => sum + price, 0) / prices.length
  
  // Create price ranges
  const rangeSize = (max - min) / 10
  const priceRanges = []
  
  for (let i = 0; i < 10; i++) {
    const rangeMin = min + (i * rangeSize)
    const rangeMax = min + ((i + 1) * rangeSize)
    const count = prices.filter(price => price >= rangeMin && price < rangeMax).length
    const percentage = (count / prices.length) * 100
    
    priceRanges.push({
      range: `R$ ${rangeMin.toFixed(0)} - R$ ${rangeMax.toFixed(0)}`,
      count,
      percentage: Math.round(percentage * 10) / 10
    })
  }
  
  // Identify price gaps
  const gaps = []
  const significantGapThreshold = rangeSize * 0.5
  
  for (let i = 1; i < prices.length; i++) {
    const gap = prices[i] - prices[i - 1]
    if (gap > significantGapThreshold) {
      gaps.push({
        start: prices[i - 1],
        end: prices[i],
        size: gap,
        opportunity: gap > rangeSize ? 'high' : gap > rangeSize * 0.75 ? 'medium' : 'low'
      })
    }
  }
  
  // Analyze free shipping impact
  const withFreeShipping = results.filter((item: any) => item.shipping?.free_shipping)
  const withoutFreeShipping = results.filter((item: any) => !item.shipping?.free_shipping)
  
  const avgPriceWithFreeShipping = withFreeShipping.length > 0 
    ? withFreeShipping.reduce((sum: number, item: any) => sum + item.price, 0) / withFreeShipping.length 
    : 0
  const avgPriceWithoutFreeShipping = withoutFreeShipping.length > 0 
    ? withoutFreeShipping.reduce((sum: number, item: any) => sum + item.price, 0) / withoutFreeShipping.length 
    : 0
  
  const freeShippingPremium = avgPriceWithFreeShipping > 0 && avgPriceWithoutFreeShipping > 0
    ? ((avgPriceWithFreeShipping - avgPriceWithoutFreeShipping) / avgPriceWithoutFreeShipping) * 100
    : 0
  
  // Analyze official store impact
  const officialStoreItems = results.filter((item: any) => item.official_store_id)
  const regularSellerItems = results.filter((item: any) => !item.official_store_id)
  
  const avgPriceOfficialStore = officialStoreItems.length > 0 
    ? officialStoreItems.reduce((sum: number, item: any) => sum + item.price, 0) / officialStoreItems.length 
    : 0
  const avgPriceRegularSeller = regularSellerItems.length > 0 
    ? regularSellerItems.reduce((sum: number, item: any) => sum + item.price, 0) / regularSellerItems.length 
    : 0
  
  const officialStorePremium = avgPriceOfficialStore > 0 && avgPriceRegularSeller > 0
    ? ((avgPriceOfficialStore - avgPriceRegularSeller) / avgPriceRegularSeller) * 100
    : 0
  
  return {
    priceRanges: priceRanges.filter(range => range.count > 0),
    gaps: gaps.slice(0, 5), // Top 5 gaps
    freeShippingImpact: {
      withFreeShipping: Math.round(avgPriceWithFreeShipping * 100) / 100,
      withoutFreeShipping: Math.round(avgPriceWithoutFreeShipping * 100) / 100,
      premium: Math.round(freeShippingPremium * 10) / 10
    },
    officialStoreImpact: {
      officialStore: Math.round(avgPriceOfficialStore * 100) / 100,
      regularSeller: Math.round(avgPriceRegularSeller * 100) / 100,
      premium: Math.round(officialStorePremium * 10) / 10
    },
    statistics: {
      min: Math.round(min * 100) / 100,
      max: Math.round(max * 100) / 100,
      median: Math.round(median * 100) / 100,
      average: Math.round(average * 100) / 100,
      count: prices.length
    }
  }
}
