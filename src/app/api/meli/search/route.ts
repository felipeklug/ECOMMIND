import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

// Schema para validação da busca
const SearchRequestSchema = z.object({
  q: z.string().optional(),
  sku: z.string().optional(),
  category: z.string().optional(),
  seller_id: z.string().optional(),
  site_id: z.enum(['MLB', 'MLA', 'MLM', 'MLC', 'MCO', 'MLU']).default('MLB'),
  limit: z.number().min(1).max(50).default(20),
  offset: z.number().min(0).default(0),
  sort: z.enum(['relevance', 'price_asc', 'price_desc']).default('relevance')
}).refine(data => data.q || data.sku, {
  message: 'Query (q) ou SKU é obrigatório',
  path: ['q']
})

// Schema para produto encontrado
const ProductSchema = z.object({
  id: z.string(),
  title: z.string(),
  price: z.number(),
  original_price: z.number().optional(),
  currency_id: z.string(),
  available_quantity: z.number(),
  sold_quantity: z.number(),
  condition: z.string(),
  thumbnail: z.string(),
  permalink: z.string(),
  seller: z.object({
    id: z.number(),
    nickname: z.string(),
    power_seller_status: z.string().optional(),
    reputation: z.object({
      level_id: z.string().optional(),
      power_seller_status: z.string().optional()
    }).optional()
  }),
  category_id: z.string(),
  listing_type_id: z.string(),
  attributes: z.array(z.object({
    id: z.string(),
    name: z.string(),
    value_name: z.string().optional(),
    value_id: z.string().optional()
  })).optional(),
  shipping: z.object({
    free_shipping: z.boolean(),
    mode: z.string(),
    tags: z.array(z.string()).optional()
  }).optional()
})

type SearchRequest = z.infer<typeof SearchRequestSchema>
type Product = z.infer<typeof ProductSchema>

/**
 * GET /api/meli/search
 * Busca produtos no Mercado Livre
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    const params: SearchRequest = {
      q: searchParams.get('q') || undefined,
      sku: searchParams.get('sku') || undefined,
      category: searchParams.get('category') || undefined,
      seller_id: searchParams.get('seller_id') || undefined,
      site_id: (searchParams.get('site_id') as any) || 'MLB',
      limit: parseInt(searchParams.get('limit') || '20'),
      offset: parseInt(searchParams.get('offset') || '0'),
      sort: (searchParams.get('sort') as any) || 'relevance'
    }

    // Validar parâmetros
    const validatedParams = SearchRequestSchema.parse(params)

    // Se temos um SKU específico, buscar por ele
    if (validatedParams.sku) {
      const skuResults = await searchBySKU(validatedParams.sku, validatedParams.site_id)
      return NextResponse.json(skuResults)
    }

    // Busca geral por query
    const searchResults = await searchProducts(validatedParams)
    return NextResponse.json(searchResults)

  } catch (error) {
    console.error('Erro na busca de produtos:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Parâmetros inválidos', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/meli/search
 * Busca em lote por múltiplos SKUs
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const BatchSearchSchema = z.object({
      skus: z.array(z.string()),
      site_id: z.enum(['MLB', 'MLA', 'MLM', 'MLC', 'MCO', 'MLU']).default('MLB')
    })

    const { skus, site_id } = BatchSearchSchema.parse(body)
    
    const results = await Promise.all(
      skus.map(async (sku) => {
        try {
          return await searchBySKU(sku, site_id)
        } catch (error) {
          return {
            sku,
            error: 'Produto não encontrado',
            results: []
          }
        }
      })
    )

    return NextResponse.json({ results })

  } catch (error) {
    console.error('Erro na busca em lote:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

/**
 * Busca produtos por SKU
 */
async function searchBySKU(sku: string, siteId: string = 'MLB') {
  try {
    // Primeiro, tentar buscar por SKU exato
    const skuQuery = `sku:${sku}`
    let searchUrl = `https://api.mercadolibre.com/sites/${siteId}/search?q=${encodeURIComponent(skuQuery)}&limit=50`

    let response = await fetch(searchUrl, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'ECOMMIND/1.0'
      }
    })

    if (!response.ok) {
      console.error(`Erro na API do ML para SKU ${sku}: ${response.status}`)

      return {
        sku,
        total: 0,
        results: [],
        site_id: siteId,
        error: `Produto com SKU "${sku}" não encontrado no Mercado Livre`
      }
    }

    let data = await response.json()

    // Se não encontrou por SKU exato, tentar busca mais ampla
    if (!data.results || data.results.length === 0) {
      searchUrl = `https://api.mercadolibre.com/sites/${siteId}/search?q=${encodeURIComponent(sku)}&limit=20`
      response = await fetch(searchUrl, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'ECOMMIND/1.0'
        }
      })

      if (response.ok) {
        data = await response.json()
      } else {
        return {
          sku,
          total: 0,
          results: [],
          site_id: siteId,
          error: `Produto com SKU "${sku}" não encontrado`
        }
      }
    }

    // Processar resultados (limitado para evitar muitas chamadas)
    const products = (data.results || []).slice(0, 5).map(processProduct)

    return {
      sku,
      total: data.paging?.total || 0,
      results: products.filter(Boolean),
      site_id: siteId
    }

  } catch (error) {
    console.error(`Erro ao buscar SKU ${sku}:`, error)

    return {
      sku,
      total: 0,
      results: [],
      site_id: siteId,
      error: 'Erro interno ao buscar produto'
    }
  }
}

/**
 * Busca geral de produtos
 */
async function searchProducts(params: SearchRequest) {
  try {
    const { q, category, seller_id, site_id, limit, offset, sort } = params

    // Construir URL de busca
    const searchParams = new URLSearchParams({
      q,
      limit: limit.toString(),
      offset: offset.toString()
    })

    if (category) searchParams.append('category', category)
    if (seller_id) searchParams.append('seller_id', seller_id)

    // Mapear sort para formato do ML
    const sortMap = {
      'relevance': 'relevance',
      'price_asc': 'price_asc',
      'price_desc': 'price_desc'
    }
    searchParams.append('sort', sortMap[sort])

    const searchUrl = `https://api.mercadolibre.com/sites/${site_id}/search?${searchParams.toString()}`

    const response = await fetch(searchUrl, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'ECOMMIND/1.0'
      }
    })

    if (!response.ok) {
      console.error(`Erro na API do ML: ${response.status} - ${response.statusText}`)

      return {
        query: q,
        total: 0,
        offset: 0,
        limit: limit,
        results: [],
        site_id,
        filters: [],
        sort_options: [],
        error: 'Erro ao buscar produtos no Mercado Livre'
      }
    }

    const data = await response.json()

    // Processar resultados
    const products = (data.results || []).map(processProduct)

    return {
      query: q,
      total: data.paging?.total || 0,
      offset: data.paging?.offset || 0,
      limit: data.paging?.limit || 0,
      results: products,
      site_id,
      filters: data.available_filters || [],
      sort_options: data.available_sorts || []
    }

  } catch (error) {
    console.error('Erro na busca geral:', error)

    return {
      query: params.q,
      total: 0,
      offset: 0,
      limit: params.limit,
      results: [],
      site_id: params.site_id,
      filters: [],
      sort_options: [],
      error: 'Erro interno ao buscar produtos'
    }
  }
}

/**
 * Processa dados do produto da API do ML
 */
function processProduct(item: any): Product {
  // Extrair SKU dos atributos se disponível
  const skuAttribute = item.attributes?.find((attr: any) =>
    attr.id === 'SELLER_SKU' || attr.id === 'SKU' || attr.name?.toLowerCase().includes('sku')
  )

  return {
    id: item.id,
    title: item.title,
    price: item.price || 0,
    original_price: item.original_price,
    currency_id: item.currency_id || 'BRL',
    available_quantity: item.available_quantity || 0,
    sold_quantity: item.sold_quantity || 0,
    condition: item.condition || 'new',
    thumbnail: item.thumbnail || '',
    permalink: item.permalink || '',
    seller: {
      id: item.seller?.id || 0,
      nickname: item.seller?.nickname || '',
      power_seller_status: item.seller?.power_seller_status,
      reputation: item.seller?.seller_reputation
    },
    category_id: item.category_id || '',
    listing_type_id: item.listing_type_id || '',
    attributes: item.attributes || [],
    shipping: {
      free_shipping: item.shipping?.free_shipping || false,
      mode: item.shipping?.mode || '',
      tags: item.shipping?.tags || []
    },
    // Campos adicionais úteis para a calculadora
    sku: skuAttribute?.value_name || skuAttribute?.value_id,
    fees_calculated: false // Indica se as fees já foram calculadas
  }
}

// Funções mock removidas - agora usando apenas dados reais da API do Mercado Livre
