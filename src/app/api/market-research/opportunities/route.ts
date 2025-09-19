/**
 * Market Research Opportunities API
 * Identifies product opportunities using REAL ML API data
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
    const category = searchParams.get('category') || 'MLB1051' // Default to electronics

    // Get category details to understand attributes
    const categoryDetails = await mlClient.getCategoryDetails(category)
    
    // Search for products in the category
    const searchResults = await mlClient.searchProducts({ 
      category,
      limit: 200 
    })

    // Analyze opportunities
    const opportunities = await analyzeOpportunities(mlClient, categoryDetails, searchResults)

    await securityMiddleware.logApiResponse(context, '/api/market-research/opportunities', 'GET', 200, true)

    return NextResponse.json({ opportunities })

  } catch (error) {
    console.error('Opportunities API error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/market-research/opportunities',
        'GET',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to fetch opportunities data. Please check your ML integration.' 
    }, { status: 500 })
  }
}

/**
 * Analyze opportunities based on category data and search results
 */
async function analyzeOpportunities(mlClient: any, categoryDetails: any, searchResults: any) {
  const results = searchResults.results || []
  const opportunities = []

  // Analyze attribute coverage gaps
  const attributeGaps = analyzeAttributeGaps(results)
  
  // Analyze price gaps
  const priceGaps = analyzePriceGaps(results)
  
  // Analyze brand gaps
  const brandGaps = analyzeBrandGaps(results)
  
  // Analyze shipping gaps
  const shippingGaps = analyzeShippingGaps(results)

  // Create opportunity objects
  attributeGaps.forEach(gap => {
    opportunities.push({
      id: `attr_${gap.attribute}`,
      title: `Produtos com ${gap.attribute}`,
      description: `Apenas ${gap.coverage}% dos produtos têm ${gap.attribute} especificado`,
      type: 'attribute_gap',
      score: calculateOpportunityScore(gap.coverage, 'attribute'),
      potential: gap.coverage < 30 ? 'high' : gap.coverage < 60 ? 'medium' : 'low',
      competition: gap.coverage > 70 ? 'high' : gap.coverage > 40 ? 'medium' : 'low',
      estimatedDemand: Math.floor(searchResults.paging.total * (1 - gap.coverage / 100)),
      suggestedActions: [
        `Incluir ${gap.attribute} nas especificações`,
        'Destacar esse diferencial no título',
        'Usar como filtro de busca'
      ],
      relatedProducts: gap.examples.slice(0, 3)
    })
  })

  priceGaps.forEach((gap, index) => {
    opportunities.push({
      id: `price_${index}`,
      title: `Faixa de preço R$ ${gap.start.toFixed(0)} - R$ ${gap.end.toFixed(0)}`,
      description: `Gap de preço com ${gap.size.toFixed(0)} reais de diferença`,
      type: 'price_gap',
      score: calculateOpportunityScore(gap.size, 'price'),
      potential: gap.size > 500 ? 'high' : gap.size > 200 ? 'medium' : 'low',
      competition: 'low', // By definition, gaps have low competition
      estimatedDemand: Math.floor(searchResults.paging.total * 0.1), // Estimate 10% of market
      suggestedActions: [
        'Posicionar produto nesta faixa',
        'Analisar custo vs margem',
        'Verificar demanda real'
      ],
      relatedProducts: []
    })
  })

  brandGaps.forEach(gap => {
    opportunities.push({
      id: `brand_${gap.brand}`,
      title: `Marca ${gap.brand} com baixa presença`,
      description: `Apenas ${gap.count} produtos da marca ${gap.brand}`,
      type: 'brand_gap',
      score: calculateOpportunityScore(gap.count, 'brand'),
      potential: gap.count < 5 ? 'high' : gap.count < 15 ? 'medium' : 'low',
      competition: gap.count < 10 ? 'low' : gap.count < 25 ? 'medium' : 'high',
      estimatedDemand: Math.floor(searchResults.paging.total * 0.05), // Estimate 5% market share
      suggestedActions: [
        `Buscar parceria com ${gap.brand}`,
        'Analisar demanda da marca',
        'Verificar exclusividade'
      ],
      relatedProducts: gap.examples.slice(0, 3)
    })
  })

  return opportunities
    .sort((a, b) => b.score - a.score)
    .slice(0, 20) // Top 20 opportunities
}

/**
 * Analyze attribute coverage gaps
 */
function analyzeAttributeGaps(results: any[]) {
  const attributeMap = new Map<string, { count: number, examples: any[] }>()
  
  results.forEach(item => {
    if (item.attributes) {
      item.attributes.forEach((attr: any) => {
        if (!attributeMap.has(attr.id)) {
          attributeMap.set(attr.id, { count: 0, examples: [] })
        }
        const attrData = attributeMap.get(attr.id)!
        attrData.count++
        if (attrData.examples.length < 5) {
          attrData.examples.push(item)
        }
      })
    }
  })

  const gaps = []
  const totalItems = results.length

  // Find attributes with low coverage
  for (const [attrId, data] of attributeMap.entries()) {
    const coverage = (data.count / totalItems) * 100
    if (coverage < 80) { // Less than 80% coverage
      gaps.push({
        attribute: attrId,
        coverage: Math.round(coverage * 10) / 10,
        count: data.count,
        examples: data.examples
      })
    }
  }

  return gaps.sort((a, b) => a.coverage - b.coverage).slice(0, 10)
}

/**
 * Analyze price gaps
 */
function analyzePriceGaps(results: any[]) {
  const prices = results
    .map(item => item.price)
    .filter(price => price > 0)
    .sort((a, b) => a - b)

  const gaps = []
  const significantGapThreshold = 100 // R$ 100

  for (let i = 1; i < prices.length; i++) {
    const gap = prices[i] - prices[i - 1]
    if (gap > significantGapThreshold) {
      gaps.push({
        start: prices[i - 1],
        end: prices[i],
        size: gap
      })
    }
  }

  return gaps.sort((a, b) => b.size - a.size).slice(0, 5)
}

/**
 * Analyze brand gaps
 */
function analyzeBrandGaps(results: any[]) {
  const brandMap = new Map<string, { count: number, examples: any[] }>()
  
  results.forEach(item => {
    const brandAttr = item.attributes?.find((attr: any) => attr.id === 'BRAND')
    if (brandAttr) {
      const brand = brandAttr.value_name
      if (!brandMap.has(brand)) {
        brandMap.set(brand, { count: 0, examples: [] })
      }
      const brandData = brandMap.get(brand)!
      brandData.count++
      if (brandData.examples.length < 3) {
        brandData.examples.push(item)
      }
    }
  })

  const gaps = []
  
  // Find brands with low presence
  for (const [brand, data] of brandMap.entries()) {
    if (data.count < 20) { // Less than 20 products
      gaps.push({
        brand,
        count: data.count,
        examples: data.examples
      })
    }
  }

  return gaps.sort((a, b) => a.count - b.count).slice(0, 10)
}

/**
 * Analyze shipping gaps
 */
function analyzeShippingGaps(results: any[]) {
  const freeShippingCount = results.filter(item => item.shipping?.free_shipping).length
  const fulfillmentCount = results.filter(item => 
    item.shipping?.tags?.includes('fulfillment') || 
    item.shipping?.tags?.includes('self_service_in')
  ).length

  return {
    freeShippingGap: {
      coverage: (freeShippingCount / results.length) * 100,
      opportunity: freeShippingCount < results.length * 0.7 ? 'high' : 'low'
    },
    fulfillmentGap: {
      coverage: (fulfillmentCount / results.length) * 100,
      opportunity: fulfillmentCount < results.length * 0.3 ? 'high' : 'low'
    }
  }
}

/**
 * Calculate opportunity score
 */
function calculateOpportunityScore(value: number, type: string): number {
  switch (type) {
    case 'attribute':
      return Math.max(0, 100 - value) // Lower coverage = higher score
    case 'price':
      return Math.min(100, value / 10) // Larger gaps = higher score
    case 'brand':
      return Math.max(0, 50 - value) // Fewer products = higher score
    default:
      return 50
  }
}
