import { useState, useCallback } from 'react'

// Interfaces
interface MLProduct {
  id: string
  title: string
  price: number
  category_id: string
  listing_type_id: string
  sku?: string
  available_quantity: number
  condition: string
  seller: {
    id: number
    nickname: string
  }
  attributes?: Array<{
    id: string
    name: string
    value_name?: string
  }>
}

interface MLFees {
  total_fees: {
    sale: number
    total: number
  }
  mercado_pago_fee: {
    percentage: number
    amount: number
  }
  sale_fees: Array<{
    type: string
    percentage?: number
    amount: number
  }>
}

interface SearchResult {
  sku: string
  total: number
  results: MLProduct[]
  site_id: string
}

interface UseMLState {
  isLoading: boolean
  isLoadingFees: boolean
  error: string | null
  success: string | null
  currentProduct: MLProduct | null
  currentFees: MLFees | null
  searchResults: MLProduct[]
}

export function useMercadoLivre() {
  const [state, setState] = useState<UseMLState>({
    isLoading: false,
    isLoadingFees: false,
    error: null,
    success: null,
    currentProduct: null,
    currentFees: null,
    searchResults: []
  })

  // Buscar produto por SKU
  const searchBySKU = useCallback(async (sku: string) => {
    if (!sku.trim()) return null

    setState(prev => ({ 
      ...prev, 
      isLoading: true, 
      error: null, 
      success: null 
    }))

    try {
      const response = await fetch(`/api/meli/search?sku=${encodeURIComponent(sku)}`)
      
      if (!response.ok) {
        throw new Error('Erro ao buscar produto')
      }

      const data: SearchResult = await response.json()
      
      if (data.results && data.results.length > 0) {
        const product = data.results[0]
        
        setState(prev => ({
          ...prev,
          currentProduct: product,
          searchResults: data.results,
          success: `Produto encontrado: ${product.title}`,
          error: null
        }))

        return product
      } else {
        setState(prev => ({
          ...prev,
          error: 'Produto não encontrado. Verifique o SKU.',
          currentProduct: null,
          searchResults: []
        }))
        return null
      }
    } catch (error) {
      console.error('Erro ao buscar produto:', error)
      setState(prev => ({
        ...prev,
        error: 'Erro ao buscar produto. Tente novamente.',
        currentProduct: null,
        searchResults: []
      }))
      return null
    } finally {
      setState(prev => ({ ...prev, isLoading: false }))
    }
  }, [])

  // Buscar fees reais
  const fetchFees = useCallback(async (params: {
    itemId?: string
    categoryId?: string
    price: number
    listingType?: string
    siteId?: string
  }) => {
    setState(prev => ({ ...prev, isLoadingFees: true }))

    try {
      const searchParams = new URLSearchParams({
        price: params.price.toString(),
        listingType: params.listingType || 'gold_special',
        siteId: params.siteId || 'MLB'
      })

      if (params.itemId) searchParams.append('itemId', params.itemId)
      if (params.categoryId) searchParams.append('categoryId', params.categoryId)

      const response = await fetch(`/api/meli/fees?${searchParams.toString()}`)
      
      if (!response.ok) {
        throw new Error('Erro ao buscar fees')
      }

      const feesData: MLFees = await response.json()
      
      setState(prev => ({
        ...prev,
        currentFees: feesData,
        error: null
      }))

      return feesData
    } catch (error) {
      console.error('Erro ao buscar fees:', error)
      setState(prev => ({
        ...prev,
        error: 'Erro ao buscar taxas. Usando valores padrão.'
      }))
      return null
    } finally {
      setState(prev => ({ ...prev, isLoadingFees: false }))
    }
  }, [])

  // Buscar produto e fees em sequência
  const searchProductAndFees = useCallback(async (sku: string, estimatedPrice?: number) => {
    const product = await searchBySKU(sku)
    
    if (product && estimatedPrice) {
      await fetchFees({
        itemId: product.id,
        categoryId: product.category_id,
        price: estimatedPrice,
        listingType: product.listing_type_id,
        siteId: 'MLB'
      })
    }

    return product
  }, [searchBySKU, fetchFees])

  // Busca geral de produtos
  const searchProducts = useCallback(async (query: string, options?: {
    category?: string
    limit?: number
    sort?: 'relevance' | 'price_asc' | 'price_desc'
  }) => {
    setState(prev => ({ 
      ...prev, 
      isLoading: true, 
      error: null 
    }))

    try {
      const params = new URLSearchParams({
        q: query,
        limit: (options?.limit || 20).toString(),
        sort: options?.sort || 'relevance'
      })

      if (options?.category) {
        params.append('category', options.category)
      }

      const response = await fetch(`/api/meli/search?${params.toString()}`)
      
      if (!response.ok) {
        throw new Error('Erro na busca')
      }

      const data = await response.json()
      
      setState(prev => ({
        ...prev,
        searchResults: data.results || [],
        success: `${data.total || 0} produtos encontrados`,
        error: null
      }))

      return data
    } catch (error) {
      console.error('Erro na busca:', error)
      setState(prev => ({
        ...prev,
        error: 'Erro na busca. Tente novamente.',
        searchResults: []
      }))
      return null
    } finally {
      setState(prev => ({ ...prev, isLoading: false }))
    }
  }, [])

  // Limpar estado
  const clearState = useCallback(() => {
    setState({
      isLoading: false,
      isLoadingFees: false,
      error: null,
      success: null,
      currentProduct: null,
      currentFees: null,
      searchResults: []
    })
  }, [])

  // Limpar apenas mensagens
  const clearMessages = useCallback(() => {
    setState(prev => ({
      ...prev,
      error: null,
      success: null
    }))
  }, [])

  return {
    // Estado
    ...state,
    
    // Ações
    searchBySKU,
    fetchFees,
    searchProductAndFees,
    searchProducts,
    clearState,
    clearMessages,
    
    // Helpers
    hasRealFees: !!state.currentFees,
    hasProduct: !!state.currentProduct,
    isReady: !state.isLoading && !state.isLoadingFees
  }
}

// Hook para cálculos com fees do ML
export function useMLCalculator() {
  const ml = useMercadoLivre()

  const calculateWithMLFees = useCallback((params: {
    cost: number
    shipping: number
    targetMargin: number
    adCost: number
    fees?: MLFees
  }) => {
    const { cost, shipping, targetMargin, adCost, fees } = params

    // Determinar taxas (reais ou padrão)
    let mlFeeRate = 0.13 // 13% padrão
    let mercadoPagoFeeRate = 0.0499 // 4.99% padrão

    if (fees) {
      const commissionFee = fees.sale_fees.find(fee => fee.type === 'commission')
      mlFeeRate = commissionFee ? (commissionFee.percentage || 0) / 100 : mlFeeRate
      mercadoPagoFeeRate = fees.mercado_pago_fee.percentage / 100
    }

    // Cálculo reverso
    const totalDirectCosts = cost + shipping
    const suggestedPrice = totalDirectCosts / (1 - (targetMargin / 100) - mlFeeRate - mercadoPagoFeeRate - (adCost / 100))

    const mlFee = suggestedPrice * mlFeeRate
    const mercadoPagoFee = suggestedPrice * mercadoPagoFeeRate
    const adCostValue = suggestedPrice * (adCost / 100)
    const totalCosts = totalDirectCosts + mlFee + mercadoPagoFee + adCostValue
    const profit = suggestedPrice - totalCosts
    const finalMargin = (profit / suggestedPrice) * 100

    return {
      suggestedPrice,
      mlFee,
      mercadoPagoFee,
      adCostValue,
      totalCosts,
      profit,
      finalMargin,
      mlFeeRate: mlFeeRate * 100,
      mercadoPagoFeeRate: mercadoPagoFeeRate * 100,
      usingRealFees: !!fees
    }
  }, [])

  return {
    ...ml,
    calculateWithMLFees
  }
}
