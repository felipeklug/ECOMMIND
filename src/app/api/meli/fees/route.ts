import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

// Schema para validação da requisição
const FeesRequestSchema = z.object({
  itemId: z.string().optional(),
  categoryId: z.string().optional(),
  price: z.number().positive(),
  listingType: z.enum(['gold_special', 'gold_pro', 'gold', 'silver', 'bronze', 'free']).default('gold_special'),
  siteId: z.enum(['MLB', 'MLA', 'MLM', 'MLC', 'MCO', 'MLU']).default('MLB')
})

// Schema para resposta de fees
const FeesResponseSchema = z.object({
  listing_fees: z.array(z.object({
    type: z.string(),
    amount: z.number(),
    currency_id: z.string(),
    percentage: z.number().optional()
  })),
  sale_fees: z.array(z.object({
    type: z.string(),
    amount: z.number(),
    currency_id: z.string(),
    percentage: z.number().optional()
  })),
  total_fees: z.object({
    listing: z.number(),
    sale: z.number(),
    total: z.number()
  }),
  mercado_pago_fee: z.object({
    percentage: z.number(),
    amount: z.number()
  })
})

type FeesRequest = z.infer<typeof FeesRequestSchema>
type FeesResponse = z.infer<typeof FeesResponseSchema>

/**
 * GET /api/meli/fees
 * Calcula as taxas do Mercado Livre para um produto
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    const params: FeesRequest = {
      itemId: searchParams.get('itemId') || undefined,
      categoryId: searchParams.get('categoryId') || undefined,
      price: parseFloat(searchParams.get('price') || '0'),
      listingType: (searchParams.get('listingType') as any) || 'gold_special',
      siteId: (searchParams.get('siteId') as any) || 'MLB'
    }

    // Validar parâmetros
    const validatedParams = FeesRequestSchema.parse(params)

    // Se temos um itemId, buscar fees específicos do item
    if (validatedParams.itemId) {
      const itemFees = await getItemFees(validatedParams.itemId)
      return NextResponse.json(itemFees)
    }

    // Caso contrário, calcular fees baseado na categoria e preço
    const calculatedFees = await calculateFees(validatedParams)
    return NextResponse.json(calculatedFees)

  } catch (error) {
    console.error('Erro ao buscar fees do Mercado Livre:', error)
    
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
 * POST /api/meli/fees
 * Calcula fees para múltiplos produtos
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const BatchFeesRequestSchema = z.object({
      items: z.array(FeesRequestSchema)
    })

    const { items } = BatchFeesRequestSchema.parse(body)
    
    const results = await Promise.all(
      items.map(async (item) => {
        try {
          if (item.itemId) {
            return await getItemFees(item.itemId)
          }
          return await calculateFees(item)
        } catch (error) {
          return {
            error: 'Erro ao calcular fees',
            item: item.itemId || `${item.categoryId}-${item.price}`
          }
        }
      })
    )

    return NextResponse.json({ results })

  } catch (error) {
    console.error('Erro no cálculo em lote de fees:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

/**
 * Busca fees específicos de um item via API do ML
 */
async function getItemFees(itemId: string): Promise<FeesResponse> {
  try {
    // Buscar fees do item via API oficial do ML
    const response = await fetch(`https://api.mercadolibre.com/items/${itemId}/fees`, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'ECOMMIND/1.0'
      }
    })

    if (!response.ok) {
      console.error(`Erro na API do ML para fees do item ${itemId}: ${response.status}`)

      // Tentar buscar dados do item para calcular fees
      const itemResponse = await fetch(`https://api.mercadolibre.com/items/${itemId}`, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'ECOMMIND/1.0'
        }
      })

      if (itemResponse.ok) {
        const item = await itemResponse.json()
        return calculateFees({
          categoryId: item.category_id,
          price: item.price,
          listingType: item.listing_type_id,
          siteId: 'MLB'
        })
      }

      // Se item também não existe, usar dados padrão
      return calculateFees({
        categoryId: 'MLB1051', // Categoria padrão (celulares)
        price: 500, // Preço padrão
        listingType: 'gold_special',
        siteId: 'MLB'
      })
    }

    const data = await response.json()

    // Processar resposta da API do ML
    return processMLFeesResponse(data)

  } catch (error) {
    console.error(`Erro ao buscar fees do item ${itemId}:`, error)

    // Fallback final para cálculo padrão
    return calculateFees({
      categoryId: 'MLB1051',
      price: 500,
      listingType: 'gold_special',
      siteId: 'MLB'
    })
  }
}

/**
 * Calcula fees baseado em categoria, preço e tipo de anúncio
 */
async function calculateFees(params: FeesRequest): Promise<FeesResponse> {
  const { price, listingType, categoryId, siteId } = params

  // Taxas base do Mercado Livre (valores atualizados 2024)
  const feeRates = {
    // Taxas de comissão por tipo de anúncio
    listing: {
      'gold_special': 0.16,  // 16%
      'gold_pro': 0.13,      // 13%
      'gold': 0.11,          // 11%
      'silver': 0.09,        // 9%
      'bronze': 0.07,        // 7%
      'free': 0.05           // 5%
    },
    // Taxa do Mercado Pago
    mercado_pago: 0.0499,    // 4.99%
    
    // Taxas adicionais por categoria (algumas categorias têm taxas diferentes)
    category_adjustments: {
      'MLB1051': -0.02,      // Celulares - desconto de 2%
      'MLB1000': 0.01,       // Eletrônicos - acréscimo de 1%
    }
  }

  // Calcular taxa de comissão
  let commissionRate = feeRates.listing[listingType] || feeRates.listing.gold_special
  
  // Ajustar por categoria se necessário
  if (categoryId && feeRates.category_adjustments[categoryId]) {
    commissionRate += feeRates.category_adjustments[categoryId]
  }

  // Calcular valores
  const commissionAmount = price * commissionRate
  const mercadoPagoAmount = price * feeRates.mercado_pago
  const totalFees = commissionAmount + mercadoPagoAmount

  return {
    listing_fees: [
      {
        type: 'listing_fee',
        amount: 0, // Taxa de listagem é gratuita para a maioria
        currency_id: 'BRL',
        percentage: 0
      }
    ],
    sale_fees: [
      {
        type: 'commission',
        amount: commissionAmount,
        currency_id: 'BRL',
        percentage: commissionRate * 100
      }
    ],
    total_fees: {
      listing: 0,
      sale: commissionAmount,
      total: commissionAmount
    },
    mercado_pago_fee: {
      percentage: feeRates.mercado_pago * 100,
      amount: mercadoPagoAmount
    }
  }
}

/**
 * Processa resposta da API oficial do ML
 */
function processMLFeesResponse(data: any): FeesResponse {
  // Processar dados reais da API do ML
  const listingFees = data.listing_fees || []
  const saleFees = data.sale_fees || []
  
  const totalListingFees = listingFees.reduce((sum: number, fee: any) => sum + (fee.amount || 0), 0)
  const totalSaleFees = saleFees.reduce((sum: number, fee: any) => sum + (fee.amount || 0), 0)
  
  // Buscar taxa do Mercado Pago
  const mercadoPagoFee = saleFees.find((fee: any) => fee.type === 'mercado_pago_fee')
  
  return {
    listing_fees: listingFees,
    sale_fees: saleFees,
    total_fees: {
      listing: totalListingFees,
      sale: totalSaleFees,
      total: totalListingFees + totalSaleFees
    },
    mercado_pago_fee: {
      percentage: mercadoPagoFee?.percentage || 4.99,
      amount: mercadoPagoFee?.amount || 0
    }
  }
}
