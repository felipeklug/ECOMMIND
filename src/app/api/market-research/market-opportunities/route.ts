/**
 * Market Opportunities API - Varredura automática de oportunidades
 * Sistema de scoring baseado em regras para identificar oportunidades de mercado
 */

import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { SecurityMiddleware } from '@/lib/security/security-middleware'
import { createMercadoLivreClient, getMercadoLivreConfig } from '@/lib/integrations/mercado-livre/client'
import { decrypt } from '@/lib/crypto'

const securityMiddleware = new SecurityMiddleware()

interface OpportunityRule {
  id: string
  name: string
  weight: number
  enabled: boolean
}

const DEFAULT_RULES: OpportunityRule[] = [
  { id: 'low_competition', name: 'Baixa concorrência', weight: 25, enabled: true },
  { id: 'low_platinum_presence', name: 'Baixa presença Platinum/Oficial', weight: 20, enabled: true },
  { id: 'price_gap', name: 'Gap de preço atraente', weight: 20, enabled: true },
  { id: 'validated_demand', name: 'Demanda validada (seus dados)', weight: 15, enabled: true },
  { id: 'sales_velocity', name: 'Velocidade de vendas (proxy)', weight: 10, enabled: true },
  { id: 'attribute_coverage', name: 'Atributos mal especificados', weight: 10, enabled: true }
]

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
    const rulesParam = searchParams.get('rules') // JSON string of enabled rules

    // Parse rules configuration
    let rules = DEFAULT_RULES
    if (rulesParam) {
      try {
        const customRules = JSON.parse(rulesParam)
        rules = rules.map(rule => ({
          ...rule,
          enabled: customRules[rule.id]?.enabled ?? rule.enabled,
          weight: customRules[rule.id]?.weight ?? rule.weight
        }))
      } catch (error) {
        console.error('Error parsing rules:', error)
      }
    }

    if (!categoryId && !keyword) {
      return NextResponse.json({ 
        error: 'Either categoryId or keyword is required' 
      }, { status: 400 })
    }

    // Get seller's historical data for demand validation
    const sellerData = await getSellerHistoricalData(mlClient)
    
    // Analyze market opportunities
    const opportunities = await analyzeMarketOpportunities(mlClient, {
      categoryId,
      keyword,
      rules,
      sellerData
    })

    await securityMiddleware.logApiResponse(context, '/api/market-research/market-opportunities', 'GET', 200, true)

    return NextResponse.json({
      opportunities,
      rules,
      summary: {
        totalOpportunities: opportunities.length,
        highPotential: opportunities.filter(o => o.score >= 70).length,
        mediumPotential: opportunities.filter(o => o.score >= 40 && o.score < 70).length,
        lowPotential: opportunities.filter(o => o.score < 40).length
      }
    })

  } catch (error) {
    console.error('Market Opportunities API error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/market-research/market-opportunities',
        'GET',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to analyze market opportunities. Please check your ML integration.' 
    }, { status: 500 })
  }
}

/**
 * Get seller's historical data for demand validation
 */
async function getSellerHistoricalData(mlClient: any) {
  try {
    // Get seller's items and recent orders
    const [items, orders30d, orders60d] = await Promise.all([
      getAllSellerItems(mlClient),
      getSellerOrders(mlClient, 30),
      getSellerOrders(mlClient, 60)
    ])

    return { items, orders30d, orders60d }
  } catch (error) {
    console.error('Error getting seller historical data:', error)
    return { items: [], orders30d: [], orders60d: [] }
  }
}

/**
 * Get all seller items (helper function)
 */
async function getAllSellerItems(mlClient: any) {
  const allItems = []
  let offset = 0
  const limit = 50

  while (true) {
    try {
      const response = await mlClient.getSellerItems(offset, limit)
      allItems.push(...response.results)
      
      if (response.results.length < limit) break
      offset += limit
    } catch (error) {
      console.error(`Error fetching items at offset ${offset}:`, error)
      break
    }
  }

  return allItems
}

/**
 * Get seller orders (helper function)
 */
async function getSellerOrders(mlClient: any, days: number) {
  const dateTo = new Date().toISOString()
  const dateFrom = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
  
  try {
    const response = await mlClient.getSellerOrdersDetailed({
      dateFrom,
      dateTo,
      offset: 0,
      limit: 200
    })
    
    return response.results.filter((order: any) => 
      order.payments?.some((payment: any) => payment.status === 'approved')
    )
  } catch (error) {
    console.error('Error fetching seller orders:', error)
    return []
  }
}

/**
 * Analyze market opportunities with scoring
 */
async function analyzeMarketOpportunities(mlClient: any, options: {
  categoryId?: string
  keyword?: string
  rules: OpportunityRule[]
  sellerData: any
}) {
  // Get market data
  const searchResults = await getMarketData(mlClient, options.categoryId, options.keyword)
  
  // Group by product variations (brand + model + key attributes)
  const productVariations = groupByProductVariations(searchResults)
  
  // Analyze each variation for opportunities
  const opportunities = []
  
  for (const [variationKey, items] of productVariations.entries()) {
    const opportunity = await analyzeProductVariation(
      variationKey,
      items,
      options.rules,
      options.sellerData,
      mlClient
    )
    
    if (opportunity.score > 0) {
      opportunities.push(opportunity)
    }
  }

  // Sort by score and return top opportunities
  return opportunities
    .sort((a, b) => b.score - a.score)
    .slice(0, 50) // Top 50 opportunities
}

/**
 * Get market data for analysis
 */
async function getMarketData(mlClient: any, categoryId?: string, keyword?: string) {
  const allResults = []
  const maxResults = 300
  const limit = 50

  for (let offset = 0; offset < maxResults; offset += limit) {
    try {
      const searchOptions: any = { offset, limit, sort: 'relevance' }
      
      if (categoryId) searchOptions.category = categoryId
      if (keyword) searchOptions.q = keyword

      const response = await mlClient.searchProducts(searchOptions)
      
      if (!response.results || response.results.length === 0) break
      
      allResults.push(...response.results)
      
      if (response.results.length < limit) break
    } catch (error) {
      console.error(`Error fetching market data at offset ${offset}:`, error)
      break
    }
  }

  return allResults
}

/**
 * Group items by product variations
 */
function groupByProductVariations(items: any[]) {
  const variations = new Map()

  items.forEach(item => {
    // Extract key attributes for grouping
    const brand = item.attributes?.find((attr: any) => attr.id === 'BRAND')?.value_name || 'Unknown'
    const model = item.attributes?.find((attr: any) => attr.id === 'MODEL')?.value_name || 'Unknown'
    const capacity = item.attributes?.find((attr: any) => 
      attr.id.includes('CAPACITY') || attr.id.includes('STORAGE')
    )?.value_name || ''
    
    const variationKey = `${brand}|${model}|${capacity}`.toLowerCase()
    
    if (!variations.has(variationKey)) {
      variations.set(variationKey, [])
    }
    
    variations.get(variationKey).push(item)
  })

  return variations
}

/**
 * Analyze individual product variation for opportunities
 */
async function analyzeProductVariation(
  variationKey: string,
  items: any[],
  rules: OpportunityRule[],
  sellerData: any,
  mlClient: any
) {
  const [brand, model, capacity] = variationKey.split('|')
  
  // Calculate rule scores
  const ruleScores = new Map()
  let totalScore = 0
  const reasons = []

  for (const rule of rules.filter(r => r.enabled)) {
    let score = 0
    let reason = ''

    switch (rule.id) {
      case 'low_competition':
        score = calculateLowCompetitionScore(items)
        reason = `${items.length} anúncios encontrados`
        break
        
      case 'low_platinum_presence':
        score = await calculateLowPlatinumScore(items, mlClient)
        reason = `Baixa presença de sellers premium`
        break
        
      case 'price_gap':
        score = calculatePriceGapScore(items)
        reason = `Gap de preço identificado`
        break
        
      case 'validated_demand':
        score = calculateValidatedDemandScore(variationKey, sellerData)
        reason = `Demanda validada nos seus dados`
        break
        
      case 'sales_velocity':
        score = calculateSalesVelocityScore(items)
        reason = `Velocidade de vendas detectada`
        break
        
      case 'attribute_coverage':
        score = calculateAttributeCoverageScore(items)
        reason = `Atributos mal especificados`
        break
    }

    ruleScores.set(rule.id, { score, reason })
    totalScore += (score * rule.weight) / 100
  }

  // Calculate final metrics
  const prices = items.map(item => item.price).filter(p => p > 0)
  const competition = {
    totalListings: items.length,
    uniqueSellers: new Set(items.map(item => item.seller?.id)).size,
    officialStores: items.filter(item => item.official_store_id).length,
    averagePrice: prices.length > 0 ? prices.reduce((sum, p) => sum + p, 0) / prices.length : 0,
    priceRange: {
      min: prices.length > 0 ? Math.min(...prices) : 0,
      max: prices.length > 0 ? Math.max(...prices) : 0
    }
  }

  return {
    id: variationKey,
    title: `${brand} ${model} ${capacity}`.trim(),
    brand,
    model,
    capacity,
    score: Math.round(totalScore),
    potential: totalScore >= 70 ? 'high' : totalScore >= 40 ? 'medium' : 'low',
    competition,
    ruleScores: Object.fromEntries(ruleScores),
    reasons: Array.from(ruleScores.values()).map(r => r.reason).filter(r => r),
    suggestedActions: generateSuggestedActions(totalScore, ruleScores),
    sampleItems: items.slice(0, 3).map(item => ({
      id: item.id,
      title: item.title,
      price: item.price,
      seller: item.seller?.nickname
    }))
  }
}

/**
 * Rule scoring functions
 */
function calculateLowCompetitionScore(items: any[]): number {
  // Fewer items = higher score
  if (items.length <= 5) return 100
  if (items.length <= 15) return 80
  if (items.length <= 30) return 60
  if (items.length <= 50) return 40
  return 20
}

async function calculateLowPlatinumScore(items: any[], mlClient: any): Promise<number> {
  // This would require fetching seller info for each seller
  // For now, use a simplified approach based on official stores
  const officialStores = items.filter(item => item.official_store_id).length
  const percentage = (officialStores / items.length) * 100
  
  if (percentage <= 10) return 100
  if (percentage <= 25) return 80
  if (percentage <= 40) return 60
  return 20
}

function calculatePriceGapScore(items: any[]): number {
  const prices = items.map(item => item.price).filter(p => p > 0).sort((a, b) => a - b)
  if (prices.length < 3) return 0
  
  // Look for significant gaps
  let maxGap = 0
  for (let i = 1; i < prices.length; i++) {
    const gap = prices[i] - prices[i - 1]
    const relativeGap = gap / prices[i - 1]
    if (relativeGap > maxGap) maxGap = relativeGap
  }
  
  if (maxGap > 0.5) return 100 // 50%+ gap
  if (maxGap > 0.3) return 80   // 30%+ gap
  if (maxGap > 0.2) return 60   // 20%+ gap
  return 20
}

function calculateValidatedDemandScore(variationKey: string, sellerData: any): number {
  // Check if seller has sold similar products
  const [brand, model] = variationKey.split('|')
  
  const relatedOrders = sellerData.orders30d.filter((order: any) =>
    order.order_items.some((item: any) =>
      item.item.title.toLowerCase().includes(brand.toLowerCase()) ||
      item.item.title.toLowerCase().includes(model.toLowerCase())
    )
  )
  
  if (relatedOrders.length > 5) return 100
  if (relatedOrders.length > 2) return 80
  if (relatedOrders.length > 0) return 60
  return 0
}

function calculateSalesVelocityScore(items: any[]): number {
  // Use sold_quantity as proxy (this would be better with historical snapshots)
  const avgSoldQuantity = items.reduce((sum, item) => sum + (item.sold_quantity || 0), 0) / items.length
  
  if (avgSoldQuantity > 100) return 100
  if (avgSoldQuantity > 50) return 80
  if (avgSoldQuantity > 20) return 60
  if (avgSoldQuantity > 5) return 40
  return 20
}

function calculateAttributeCoverageScore(items: any[]): number {
  // Check how many items have key attributes filled
  const keyAttributes = ['BRAND', 'MODEL', 'COLOR', 'WARRANTY']
  let totalCoverage = 0
  
  keyAttributes.forEach(attrId => {
    const itemsWithAttr = items.filter(item =>
      item.attributes?.some((attr: any) => attr.id === attrId && attr.value_name)
    ).length
    totalCoverage += (itemsWithAttr / items.length) * 100
  })
  
  const avgCoverage = totalCoverage / keyAttributes.length
  
  // Lower coverage = higher opportunity score
  if (avgCoverage < 30) return 100
  if (avgCoverage < 50) return 80
  if (avgCoverage < 70) return 60
  return 20
}

/**
 * Generate suggested actions based on scores
 */
function generateSuggestedActions(totalScore: number, ruleScores: Map<string, any>): string[] {
  const actions = []
  
  if (totalScore >= 70) {
    actions.push('Priorizar desenvolvimento deste produto')
    actions.push('Analisar viabilidade financeira imediatamente')
  }
  
  if (ruleScores.get('low_competition')?.score > 80) {
    actions.push('Aproveitar baixa concorrência para entrada rápida')
  }
  
  if (ruleScores.get('price_gap')?.score > 60) {
    actions.push('Posicionar preço no gap identificado')
  }
  
  if (ruleScores.get('attribute_coverage')?.score > 60) {
    actions.push('Focar em especificações técnicas detalhadas')
  }
  
  actions.push('Enviar para análise no CRM')
  
  return actions
}
