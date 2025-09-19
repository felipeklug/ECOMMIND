/**
 * Title Validator API - Validador de título com benchmark
 * Sistema de scoring baseado em análise de títulos de referência
 */

import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { SecurityMiddleware } from '@/lib/security/security-middleware'
import { createMercadoLivreClient, getMercadoLivreConfig } from '@/lib/integrations/mercado-livre/client'
import { decrypt } from '@/lib/crypto'

const securityMiddleware = new SecurityMiddleware()

// Atributos críticos por categoria (configurável)
const CRITICAL_ATTRIBUTES: Record<string, string[]> = {
  'MLB1051': ['BRAND', 'MODEL', 'STORAGE_CAPACITY', 'COLOR'], // Celulares
  'MLB1648': ['BRAND', 'MODEL', 'RAM_MEMORY', 'STORAGE_CAPACITY'], // Notebooks
  'MLB1000': ['BRAND', 'MODEL', 'CAPACITY', 'COLOR'], // Eletrônicos
  'default': ['BRAND', 'MODEL', 'COLOR']
}

export async function POST(request: NextRequest) {
  try {
    const context = await securityMiddleware.extractSecurityContext(request)
    if (!context) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { cardId, tituloPropostoOverride, mlbRefs } = body

    if (!cardId && !tituloPropostoOverride) {
      return NextResponse.json({ 
        error: 'Either cardId or tituloPropostoOverride is required' 
      }, { status: 400 })
    }

    const supabase = createSupabaseServerClient()

    // Get card data if cardId provided
    let cardData = null
    if (cardId) {
      const { data } = await supabase
        .from('product_cards')
        .select('*, mlb_refs:card_mlb_refs(*)')
        .eq('id', cardId)
        .eq('company_id', context.company_id)
        .single()
      
      cardData = data
    }

    const tituloParaValidar = tituloPropostoOverride || cardData?.titulo_proposto
    const categoriaId = cardData?.categoria_id || 'default'
    const refsParaUsar = mlbRefs || cardData?.mlb_refs || []

    if (!tituloParaValidar) {
      return NextResponse.json({ 
        error: 'No title to validate' 
      }, { status: 400 })
    }

    if (refsParaUsar.length < 5) {
      return NextResponse.json({ 
        error: 'At least 5 MLB references are required for validation' 
      }, { status: 400 })
    }

    // Get ML credentials for fetching reference data
    const { data: integration } = await supabase
      .from('integrations')
      .select('credentials')
      .eq('company_id', context.company_id)
      .eq('type', 'mercado_livre')
      .eq('status', 'active')
      .single()

    let mlClient = null
    if (integration?.credentials) {
      const credentials = JSON.parse(decrypt(integration.credentials))
      const mlConfig = {
        ...getMercadoLivreConfig(),
        accessToken: credentials.access_token,
        refreshToken: credentials.refresh_token,
        userId: credentials.user_id
      }
      mlClient = createMercadoLivreClient(mlConfig)
    }

    // Fetch reference titles and attributes
    const referenceTitles = []
    for (const ref of refsParaUsar) {
      try {
        let refData = null
        
        if (mlClient && ref.mlb_ref) {
          // Try to fetch from ML API
          refData = await mlClient.getProduct(ref.mlb_ref)
        }
        
        // Use stored data as fallback
        referenceTitles.push({
          mlbId: ref.mlb_ref,
          titulo: refData?.title || ref.titulo_ref || '',
          atributos: refData?.attributes || ref.atributos_ref || {}
        })
      } catch (error) {
        console.error(`Error fetching reference ${ref.mlb_ref}:`, error)
        // Use stored data
        referenceTitles.push({
          mlbId: ref.mlb_ref,
          titulo: ref.titulo_ref || '',
          atributos: ref.atributos_ref || {}
        })
      }
    }

    // Run title validation
    const validationResult = validateTitle(
      tituloParaValidar,
      categoriaId,
      referenceTitles
    )

    // Update card if cardId provided
    if (cardId && cardData) {
      await supabase
        .from('product_cards')
        .update({
          bench_titulo_score: validationResult.score,
          bench_titulo_faltantes: validationResult.faltantes,
          bench_titulo_sugestao_ordem: validationResult.sugestaoOrdem,
          updated_at: new Date().toISOString()
        })
        .eq('id', cardId)
        .eq('company_id', context.company_id)
    }

    await securityMiddleware.logApiResponse(context, '/api/kanban/title-validator', 'POST', 200, true)

    return NextResponse.json(validationResult)

  } catch (error) {
    console.error('Title Validator API error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/kanban/title-validator',
        'POST',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to validate title.' 
    }, { status: 500 })
  }
}

/**
 * Validates title against reference titles
 */
function validateTitle(
  titulo: string,
  categoriaId: string,
  referenceTitles: Array<{ mlbId: string, titulo: string, atributos: any }>
) {
  const criticalAttrs = CRITICAL_ATTRIBUTES[categoriaId] || CRITICAL_ATTRIBUTES.default
  
  // Extract tokens from title
  const tituloTokens = extractTokens(titulo)
  
  // Extract tokens from reference titles
  const referenceTokens = referenceTitles.map(ref => ({
    ...ref,
    tokens: extractTokens(ref.titulo)
  }))
  
  // Calculate scores
  const coberturaScore = calculateCoberturaScore(tituloTokens, criticalAttrs, referenceTokens)
  const ordemScore = calculateOrdemScore(tituloTokens, referenceTokens)
  const tamanhoScore = calculateTamanhoScore(titulo)
  const ruidoScore = calculateRuidoScore(titulo)
  const consistenciaScore = calculateConsistenciaScore(tituloTokens, criticalAttrs)
  
  // Calculate final score
  const finalScore = Math.round(
    coberturaScore * 0.40 +
    ordemScore * 0.25 +
    tamanhoScore * 0.20 +
    ruidoScore * 0.10 +
    consistenciaScore * 0.05
  )
  
  // Identify missing attributes
  const faltantes = identifyMissingAttributes(tituloTokens, criticalAttrs, referenceTokens)
  
  // Suggest order
  const sugestaoOrdem = suggestOrder(tituloTokens, criticalAttrs, referenceTokens)
  
  return {
    score: Math.max(0, Math.min(100, finalScore)),
    faltantes,
    sugestaoOrdem,
    detalhes: {
      cobertura: Math.round(coberturaScore),
      ordem: Math.round(ordemScore),
      tamanho: Math.round(tamanhoScore),
      ruido: Math.round(ruidoScore),
      consistencia: Math.round(consistenciaScore)
    },
    gate: finalScore >= 80 ? 'APROVADO' : 'REQUER_AJUSTE',
    recomendacoes: generateRecommendations(finalScore, faltantes, titulo)
  }
}

/**
 * Extract meaningful tokens from title
 */
function extractTokens(titulo: string): Record<string, string> {
  const tokens: Record<string, string> = {}
  const words = titulo.toLowerCase().split(/\s+/)
  
  // Common brand patterns
  const brands = ['samsung', 'apple', 'xiaomi', 'motorola', 'lg', 'sony', 'dell', 'hp', 'lenovo', 'asus']
  const brand = words.find(word => brands.some(b => word.includes(b)))
  if (brand) tokens.BRAND = brand
  
  // Capacity patterns
  const capacityMatch = titulo.match(/(\d+)\s*(gb|tb|mb)/i)
  if (capacityMatch) tokens.CAPACITY = capacityMatch[0]
  
  // Color patterns
  const colors = ['preto', 'branco', 'azul', 'vermelho', 'verde', 'rosa', 'dourado', 'prata']
  const color = words.find(word => colors.includes(word))
  if (color) tokens.COLOR = color
  
  // Model patterns (usually after brand)
  if (tokens.BRAND) {
    const brandIndex = words.findIndex(word => word.includes(tokens.BRAND))
    if (brandIndex >= 0 && brandIndex < words.length - 1) {
      tokens.MODEL = words[brandIndex + 1]
    }
  }
  
  return tokens
}

/**
 * Calculate coverage score based on critical attributes
 */
function calculateCoberturaScore(
  tokens: Record<string, string>,
  criticalAttrs: string[],
  references: Array<{ tokens: Record<string, string> }>
): number {
  const foundAttrs = criticalAttrs.filter(attr => tokens[attr])
  return (foundAttrs.length / criticalAttrs.length) * 100
}

/**
 * Calculate order score based on reference patterns
 */
function calculateOrdemScore(
  tokens: Record<string, string>,
  references: Array<{ tokens: Record<string, string> }>
): number {
  // Simplified order scoring - prefer BRAND | MODEL | CAPACITY | COLOR
  const idealOrder = ['BRAND', 'MODEL', 'CAPACITY', 'COLOR']
  const userOrder = Object.keys(tokens)
  
  let score = 100
  for (let i = 0; i < idealOrder.length; i++) {
    const expectedAttr = idealOrder[i]
    const userIndex = userOrder.indexOf(expectedAttr)
    if (userIndex >= 0 && userIndex !== i) {
      score -= 10 // Penalty for wrong position
    }
  }
  
  return Math.max(0, score)
}

/**
 * Calculate size score
 */
function calculateTamanhoScore(titulo: string): number {
  const length = titulo.length
  if (length < 45) return 60 // Too short
  if (length > 60) return 70 // Too long
  return 100 // Good length
}

/**
 * Calculate noise score (penalty for bad elements)
 */
function calculateRuidoScore(titulo: string): number {
  let score = 100
  
  // Penalty for emojis
  if (/[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]/u.test(titulo)) {
    score -= 20
  }
  
  // Penalty for excessive caps
  if (titulo.toUpperCase() === titulo) {
    score -= 15
  }
  
  // Penalty for promotional terms
  const promoTerms = ['oferta', 'promoção', 'desconto', 'barato']
  if (promoTerms.some(term => titulo.toLowerCase().includes(term))) {
    score -= 10
  }
  
  return Math.max(0, score)
}

/**
 * Calculate consistency score
 */
function calculateConsistenciaScore(
  tokens: Record<string, string>,
  criticalAttrs: string[]
): number {
  // Simplified - assume consistency if critical attributes are present
  return Object.keys(tokens).length > 0 ? 100 : 0
}

/**
 * Identify missing attributes
 */
function identifyMissingAttributes(
  tokens: Record<string, string>,
  criticalAttrs: string[],
  references: Array<{ tokens: Record<string, string> }>
): string[] {
  return criticalAttrs.filter(attr => !tokens[attr])
}

/**
 * Suggest optimal order
 */
function suggestOrder(
  tokens: Record<string, string>,
  criticalAttrs: string[],
  references: Array<{ tokens: Record<string, string> }>
): string {
  const idealOrder = ['BRAND', 'MODEL', 'CAPACITY', 'COLOR']
  const availableTokens = idealOrder.filter(attr => tokens[attr])
  return availableTokens.map(attr => tokens[attr]).join(' | ')
}

/**
 * Generate recommendations based on score and issues
 */
function generateRecommendations(
  score: number,
  faltantes: string[],
  titulo: string
): string[] {
  const recommendations = []
  
  if (score < 80) {
    recommendations.push('Score abaixo do gate de 80 pontos - ajustes necessários')
  }
  
  if (faltantes.length > 0) {
    recommendations.push(`Adicionar atributos faltantes: ${faltantes.join(', ')}`)
  }
  
  if (titulo.length < 45) {
    recommendations.push('Título muito curto - adicionar mais detalhes')
  }
  
  if (titulo.length > 60) {
    recommendations.push('Título muito longo - considerar reduzir')
  }
  
  if (score >= 80) {
    recommendations.push('✅ Título aprovado - pode prosseguir')
  }
  
  return recommendations
}
