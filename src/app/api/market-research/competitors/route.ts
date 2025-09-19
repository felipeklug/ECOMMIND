/**
 * Market Research Competitors API
 * Provides competitor analysis using REAL ML API seller data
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
    const category = searchParams.get('category') || 'electronics'
    const keyword = searchParams.get('keyword') || 'smartphone'

    // Search for products to find competitors
    const searchResults = await mlClient.searchProducts({
      q: keyword,
      category: category !== 'all' ? category : undefined,
      limit: 100
    })

    // Extract unique sellers from search results
    const sellerIds = new Set<number>()
    const sellerData = new Map<number, any>()

    searchResults.results.forEach((item: any) => {
      if (item.seller?.id && !sellerIds.has(item.seller.id)) {
        sellerIds.add(item.seller.id)
        sellerData.set(item.seller.id, {
          id: item.seller.id,
          nickname: item.seller.nickname,
          items: [item],
          isOfficialStore: !!item.official_store_id,
          officialStoreId: item.official_store_id
        })
      } else if (item.seller?.id && sellerData.has(item.seller.id)) {
        sellerData.get(item.seller.id).items.push(item)
      }
    })

    // Get detailed seller information for top sellers
    const topSellers = Array.from(sellerData.values())
      .sort((a, b) => b.items.length - a.items.length)
      .slice(0, 20)

    const competitors = await Promise.all(
      topSellers.map(async (seller) => {
        try {
          const sellerInfo = await mlClient.getSellerInfo(seller.id)

          // Calculate metrics from seller's items in search
          const prices = seller.items.map((item: any) => item.price).filter((p: number) => p > 0)
          const averagePrice = prices.length > 0 ? prices.reduce((sum: number, price: number) => sum + price, 0) / prices.length : 0
          const marketShare = (seller.items.length / searchResults.results.length) * 100

          return {
            id: seller.id.toString(),
            nickname: sellerInfo.nickname,
            reputation: {
              level: sellerInfo.seller_reputation?.level_id || 'Unknown',
              score: calculateReputationScore(sellerInfo.seller_reputation),
              transactions: sellerInfo.seller_reputation?.transactions?.total || 0
            },
            isOfficialStore: seller.isOfficialStore,
            category: categorizeSellerByItems(seller.items),
            totalListings: seller.items.length, // Only from this search
            averagePrice: Math.round(averagePrice * 100) / 100,
            marketShare: Math.round(marketShare * 100) / 100,
            growth: 0, // Would need historical data
            specialties: extractSpecialties(seller.items),
            location: `${sellerInfo.address?.city || 'N/A'}, ${sellerInfo.address?.state || 'N/A'}`
          }
        } catch (error) {
          console.error(`Error fetching seller info for ${seller.id}:`, error)
          return null
        }
      })
    )

    const validCompetitors = competitors.filter(c => c !== null)

    await securityMiddleware.logApiResponse(context, '/api/market-research/competitors', 'GET', 200, true)

    return NextResponse.json({ competitors: validCompetitors })

  } catch (error) {
    console.error('Competitors API error:', error)

    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/market-research/competitors',
        'GET',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }

    return NextResponse.json({
      error: 'Failed to fetch competitors data. Please check your ML integration.'
    }, { status: 500 })
  }
}

/**
 * Calculate reputation score from ML reputation data
 */
function calculateReputationScore(reputation: any): number {
  if (!reputation?.transactions) return 0

  const { positive = 0, negative = 0, neutral = 0 } = reputation.transactions.ratings || {}
  const total = positive + negative + neutral

  if (total === 0) return 0

  return Math.round(((positive * 5 + neutral * 3 + negative * 1) / (total * 5)) * 5 * 10) / 10
}

/**
 * Categorize seller based on their items
 */
function categorizeSellerByItems(items: any[]): string {
  const categories = items.map(item => item.category_id)
  const categoryCount = categories.reduce((acc, cat) => {
    acc[cat] = (acc[cat] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const topCategory = Object.entries(categoryCount)
    .sort(([,a], [,b]) => b - a)[0]?.[0]

  // Map ML category IDs to readable names
  const categoryMap: Record<string, string> = {
    'MLB1051': 'electronics',
    'MLB1648': 'electronics',
    'MLB1430': 'fashion',
    'MLB1574': 'home'
  }

  return categoryMap[topCategory] || 'other'
}

/**
 * Extract specialties from seller's items
 */
function extractSpecialties(items: any[]): string[] {
  const specialties = new Set<string>()

  items.forEach(item => {
    // Extract from title keywords
    const title = item.title.toLowerCase()
    if (title.includes('smartphone') || title.includes('celular')) specialties.add('Smartphones')
    if (title.includes('notebook') || title.includes('laptop')) specialties.add('Notebooks')
    if (title.includes('fone') || title.includes('headset')) specialties.add('Áudio')
    if (title.includes('mouse') || title.includes('teclado')) specialties.add('Periféricos')
    if (title.includes('monitor') || title.includes('tv')) specialties.add('Monitores')
  })

  return Array.from(specialties).slice(0, 4)
}
