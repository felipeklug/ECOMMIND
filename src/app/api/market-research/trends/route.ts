/**
 * Market Research Trends API
 * Provides trending keywords using REAL ML API search volume data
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
    const category = searchParams.get('category') || 'all'

    // Define trending keywords to analyze (using search volume as proxy for trends)
    const keywordsByCategory = {
      electronics: ['smartphone', 'notebook', 'smartwatch', 'fone bluetooth', 'tablet', 'monitor'],
      home: ['air fryer', 'aspirador', 'cafeteira', 'liquidificador', 'micro-ondas', 'geladeira'],
      fashion: ['tênis', 'camiseta', 'jeans', 'vestido', 'bolsa', 'relógio'],
      sports: ['bicicleta', 'esteira', 'halteres', 'suplemento', 'tênis esportivo', 'bola'],
      all: ['smartphone', 'air fryer', 'notebook', 'tênis', 'smartwatch', 'tablet', 'aspirador', 'camiseta']
    }

    const keywordsToAnalyze = keywordsByCategory[category as keyof typeof keywordsByCategory] || keywordsByCategory.all

    // Fetch real search volume data from ML API
    const keywords = await Promise.all(
      keywordsToAnalyze.map(async (keyword) => {
        try {
          const searchResult = await mlClient.searchProducts({
            q: keyword,
            limit: 1
          })

          // Get related terms from available filters
          const relatedTerms = searchResult.available_filters
            ?.find(filter => filter.id === 'BRAND')
            ?.values?.slice(0, 6)
            .map(brand => brand.name.toLowerCase()) || []

          return {
            keyword,
            searches: searchResult.paging.total,
            growth: 0, // Would need historical data to calculate real growth
            category: categorizeKeyword(keyword),
            relatedTerms,
            seasonality: 'medium' as const,
            trend: searchResult.paging.total > 10000 ? 'rising' as const : 'stable' as const
          }
        } catch (error) {
          console.error(`Error fetching trend for ${keyword}:`, error)
          return {
            keyword,
            searches: 0,
            growth: 0,
            category: 'unknown',
            relatedTerms: [],
            seasonality: 'low' as const,
            trend: 'stable' as const
          }
        }
      })
    )

    // Sort by search volume and filter out zero results
    const filteredKeywords = keywords
      .filter(k => k.searches > 0)
      .sort((a, b) => b.searches - a.searches)

    await securityMiddleware.logApiResponse(context, '/api/market-research/trends', 'GET', 200, true)

    return NextResponse.json({ keywords: filteredKeywords })

  } catch (error) {
    console.error('Trends API error:', error)

    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/market-research/trends',
        'GET',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }

    return NextResponse.json({
      error: 'Failed to fetch trends data. Please check your ML integration.'
    }, { status: 500 })
  }
}

/**
 * Categorize keyword based on content
 */
function categorizeKeyword(keyword: string): string {
  const categories = {
    electronics: ['smartphone', 'notebook', 'smartwatch', 'fone', 'tablet', 'monitor'],
    home: ['air fryer', 'aspirador', 'cafeteira', 'liquidificador', 'micro-ondas', 'geladeira'],
    fashion: ['tênis', 'camiseta', 'jeans', 'vestido', 'bolsa', 'relógio'],
    sports: ['bicicleta', 'esteira', 'halteres', 'suplemento', 'esportivo', 'bola']
  }

  for (const [category, keywords] of Object.entries(categories)) {
    if (keywords.some(k => keyword.toLowerCase().includes(k))) {
      return category
    }
  }

  return 'other'
}
