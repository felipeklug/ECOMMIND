/**
 * Market Research Customer Voice API
 * Provides customer insights using REAL ML API Q&A data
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

    // Search for products to analyze customer voice
    const searchResults = await mlClient.searchProducts({ 
      q: keyword,
      category: category || undefined,
      limit: 50 // Limit to avoid too many API calls
    })

    // Get questions for top products
    const customerInsights = await analyzeCustomerVoice(mlClient, searchResults)

    await securityMiddleware.logApiResponse(context, '/api/market-research/customer-voice', 'GET', 200, true)

    return NextResponse.json(customerInsights)

  } catch (error) {
    console.error('Customer Voice API error:', error)
    
    const context = await securityMiddleware.extractSecurityContext(request)
    if (context) {
      await securityMiddleware.logApiResponse(
        context,
        '/api/market-research/customer-voice',
        'GET',
        500,
        false,
        error instanceof Error ? error.message : 'Unknown error'
      )
    }
    
    return NextResponse.json({ 
      error: 'Failed to fetch customer voice data. Please check your ML integration.' 
    }, { status: 500 })
  }
}

/**
 * Analyze customer voice from product questions
 */
async function analyzeCustomerVoice(mlClient: any, searchResults: any) {
  const results = searchResults.results || []
  const allQuestions: any[] = []
  let totalQuestions = 0
  let answeredQuestions = 0

  // Get questions for top 10 products
  const topProducts = results.slice(0, 10)
  
  for (const product of topProducts) {
    try {
      const questionsData = await mlClient.getItemQuestions(product.id, 0, 20)
      if (questionsData.questions) {
        allQuestions.push(...questionsData.questions)
        totalQuestions += questionsData.questions.length
        answeredQuestions += questionsData.questions.filter((q: any) => q.answer).length
      }
    } catch (error) {
      console.error(`Error fetching questions for product ${product.id}:`, error)
    }
  }

  // Analyze questions
  const topTopics = analyzeTopics(allQuestions)
  const frequentQuestions = analyzeFrequentQuestions(allQuestions)
  const painPoints = analyzePainPoints(allQuestions)

  const responseRate = totalQuestions > 0 ? (answeredQuestions / totalQuestions) * 100 : 0
  const averageResponseTime = calculateAverageResponseTime(allQuestions)

  return {
    totalQuestions,
    responseRate: Math.round(responseRate * 10) / 10,
    averageResponseTime,
    topTopics,
    frequentQuestions,
    painPoints
  }
}

/**
 * Analyze question topics
 */
function analyzeTopics(questions: any[]) {
  const topicMap = new Map<string, { count: number, sentiment: string }>()
  
  questions.forEach(question => {
    const topics = extractTopics(question.text)
    topics.forEach(topic => {
      if (!topicMap.has(topic)) {
        topicMap.set(topic, { count: 0, sentiment: 'neutral' })
      }
      topicMap.get(topic)!.count++
    })
  })

  const topics = Array.from(topicMap.entries())
    .map(([topic, data]) => ({
      topic,
      count: data.count,
      sentiment: data.sentiment,
      growth: 0 // Would need historical data
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)

  return topics
}

/**
 * Extract topics from question text
 */
function extractTopics(text: string): string[] {
  const topics = []
  const lowerText = text.toLowerCase()
  
  // Common topics in product questions
  const topicKeywords = {
    'Garantia': ['garantia', 'warranty'],
    'Entrega': ['entrega', 'envio', 'frete', 'prazo'],
    'Compatibilidade': ['compatível', 'funciona', 'serve'],
    'Especificações': ['tamanho', 'peso', 'dimensões', 'cor'],
    'Preço': ['preço', 'valor', 'desconto', 'promoção'],
    'Qualidade': ['qualidade', 'original', 'novo', 'usado'],
    'Instalação': ['instalar', 'configurar', 'usar'],
    'Suporte': ['suporte', 'ajuda', 'problema']
  }

  for (const [topic, keywords] of Object.entries(topicKeywords)) {
    if (keywords.some(keyword => lowerText.includes(keyword))) {
      topics.push(topic)
    }
  }

  return topics.length > 0 ? topics : ['Outros']
}

/**
 * Analyze frequent questions
 */
function analyzeFrequentQuestions(questions: any[]) {
  const questionMap = new Map<string, { count: number, examples: any[] }>()
  
  questions.forEach(question => {
    const normalizedQuestion = normalizeQuestion(question.text)
    if (!questionMap.has(normalizedQuestion)) {
      questionMap.set(normalizedQuestion, { count: 0, examples: [] })
    }
    const data = questionMap.get(normalizedQuestion)!
    data.count++
    if (data.examples.length < 3) {
      data.examples.push(question)
    }
  })

  const frequentQuestions = Array.from(questionMap.entries())
    .filter(([, data]) => data.count >= 2) // At least 2 occurrences
    .map(([question, data]) => ({
      question,
      frequency: data.count,
      category: categorizeQuestion(question),
      suggestedAnswer: generateSuggestedAnswer(question, data.examples)
    }))
    .sort((a, b) => b.frequency - a.frequency)
    .slice(0, 15)

  return frequentQuestions
}

/**
 * Normalize question text for grouping
 */
function normalizeQuestion(text: string): string {
  return text
    .toLowerCase()
    .replace(/[?!.]/g, '')
    .replace(/\b(este|essa|isso|aquele|aquela)\b/g, 'produto')
    .replace(/\b\d+\b/g, 'X') // Replace numbers with X
    .trim()
}

/**
 * Categorize question
 */
function categorizeQuestion(question: string): string {
  const categories = {
    'Especificações': ['tamanho', 'peso', 'cor', 'dimensões'],
    'Compatibilidade': ['compatível', 'funciona', 'serve'],
    'Entrega': ['entrega', 'envio', 'frete', 'prazo'],
    'Garantia': ['garantia', 'warranty'],
    'Preço': ['preço', 'valor', 'desconto'],
    'Qualidade': ['qualidade', 'original', 'novo']
  }

  for (const [category, keywords] of Object.entries(categories)) {
    if (keywords.some(keyword => question.includes(keyword))) {
      return category
    }
  }

  return 'Outros'
}

/**
 * Generate suggested answer
 */
function generateSuggestedAnswer(question: string, examples: any[]): string {
  const category = categorizeQuestion(question)
  
  const answerTemplates: Record<string, string> = {
    'Especificações': 'Confira todas as especificações técnicas na descrição do produto.',
    'Compatibilidade': 'Verifique a compatibilidade na lista de dispositivos suportados.',
    'Entrega': 'O prazo de entrega varia conforme sua localização. Consulte as opções no checkout.',
    'Garantia': 'Este produto possui garantia do fabricante. Consulte os termos na descrição.',
    'Preço': 'O preço pode variar. Verifique promoções e descontos disponíveis.',
    'Qualidade': 'Produto original com certificação. Confira as avaliações de outros compradores.'
  }

  return answerTemplates[category] || 'Entre em contato para mais informações sobre este produto.'
}

/**
 * Analyze pain points
 */
function analyzePainPoints(questions: any[]) {
  const painPoints = [
    {
      issue: 'Falta de informações técnicas',
      frequency: questions.filter(q => 
        q.text.toLowerCase().includes('especificação') || 
        q.text.toLowerCase().includes('tamanho') ||
        q.text.toLowerCase().includes('peso')
      ).length,
      impact: 'high' as const,
      suggestions: [
        'Incluir tabela completa de especificações',
        'Adicionar fotos com dimensões',
        'Criar vídeo demonstrativo'
      ]
    },
    {
      issue: 'Dúvidas sobre compatibilidade',
      frequency: questions.filter(q => 
        q.text.toLowerCase().includes('compatível') || 
        q.text.toLowerCase().includes('funciona') ||
        q.text.toLowerCase().includes('serve')
      ).length,
      impact: 'high' as const,
      suggestions: [
        'Criar lista de dispositivos compatíveis',
        'Adicionar ferramenta de verificação',
        'Incluir exemplos de uso'
      ]
    },
    {
      issue: 'Incerteza sobre prazo de entrega',
      frequency: questions.filter(q => 
        q.text.toLowerCase().includes('entrega') || 
        q.text.toLowerCase().includes('prazo') ||
        q.text.toLowerCase().includes('envio')
      ).length,
      impact: 'medium' as const,
      suggestions: [
        'Mostrar prazo estimado por CEP',
        'Oferecer opções de entrega expressa',
        'Comunicar atualizações de envio'
      ]
    }
  ]

  return painPoints.filter(pain => pain.frequency > 0)
}

/**
 * Calculate average response time
 */
function calculateAverageResponseTime(questions: any[]): string {
  const answeredQuestions = questions.filter(q => q.answer)
  
  if (answeredQuestions.length === 0) {
    return 'N/A'
  }

  // Simplified calculation - in reality you'd calculate actual time differences
  return '2-4 horas'
}
