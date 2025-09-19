'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PremiumCalculator } from '@/components/ui/premium-calculator'
import { ArrowLeft, Calculator, TrendingUp, Search, Settings, Package, AlertCircle, CheckCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import Link from 'next/link'

// Interfaces para tipagem
interface MLProduct {
  id: string
  title: string
  price: number
  category_id: string
  listing_type_id: string
  sku?: string
  available_quantity: number
  condition: string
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

// Configurações padrão (fallback quando API não responde)
const defaultSettings = {
  mlCommission: 13.0, // 13% - fallback
  mercadoPagoFee: 4.99, // 4.99% - fallback
  defaultMargin: 25.0, // 25%
  defaultAdCost: 5.0 // 5%
}

export default function MercadoLivreCalculatorPage() {
  const [selectedSku, setSelectedSku] = useState('')
  const [values, setValues] = useState({
    sku: '',
    productName: '',
    productCost: '',
    weight: '',
    shippingCost: '',
    targetMargin: defaultSettings.defaultMargin.toString(),
    adCost: defaultSettings.defaultAdCost.toString(),
    categoryId: '',
    listingType: 'gold_special',
    itemId: ''
  })

  const [results, setResults] = useState({
    mlFee: 0,
    mercadoPagoFee: 0,
    totalCosts: 0,
    suggestedPrice: 0,
    finalMargin: 0,
    profit: 0
  })

  const [showSettings, setShowSettings] = useState(false)
  const [isLoadingProduct, setIsLoadingProduct] = useState(false)
  const [isLoadingFees, setIsLoadingFees] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const [apiSuccess, setApiSuccess] = useState<string | null>(null)
  const [currentFees, setCurrentFees] = useState<MLFees | null>(null)

  // Buscar produto por SKU usando API real
  const handleSkuSearch = async (sku: string) => {
    if (!sku.trim()) return

    setIsLoadingProduct(true)
    setApiError(null)
    setApiSuccess(null)

    try {
      const response = await fetch(`/api/meli/search?sku=${encodeURIComponent(sku)}`)

      if (!response.ok) {
        throw new Error('Erro ao buscar produto')
      }

      const data = await response.json()

      if (data.results && data.results.length > 0) {
        const product = data.results[0] // Pegar o primeiro resultado

        setValues({
          ...values,
          sku: sku,
          productName: product.title,
          categoryId: product.category_id,
          listingType: product.listing_type_id || 'gold_special',
          itemId: product.id
        })

        setApiSuccess(`Produto encontrado: ${product.title}`)

        // Buscar fees reais do produto
        await fetchRealFees(product.id, product.category_id, product.listing_type_id)

      } else {
        setApiError('Produto não encontrado. Verifique o SKU.')
      }
    } catch (error) {
      console.error('Erro ao buscar produto:', error)
      setApiError('Erro ao buscar produto. Tente novamente.')
    } finally {
      setIsLoadingProduct(false)
    }
  }

  // Buscar fees reais da API do ML
  const fetchRealFees = async (itemId?: string, categoryId?: string, listingType?: string) => {
    setIsLoadingFees(true)

    try {
      const cost = parseFloat(values.productCost) || 0
      const shipping = parseFloat(values.shippingCost) || 0
      const targetMargin = parseFloat(values.targetMargin) || 0

      // Calcular preço estimado para buscar fees
      const estimatedPrice = (cost + shipping) / (1 - (targetMargin / 100) - 0.18) // 18% estimativa inicial

      const params = new URLSearchParams({
        price: estimatedPrice.toString(),
        listingType: listingType || values.listingType || 'gold_special',
        siteId: 'MLB'
      })

      if (itemId) params.append('itemId', itemId)
      if (categoryId) params.append('categoryId', categoryId)

      const response = await fetch(`/api/meli/fees?${params.toString()}`)

      if (!response.ok) {
        throw new Error('Erro ao buscar fees')
      }

      const feesData: MLFees = await response.json()
      setCurrentFees(feesData)

      // Recalcular com fees reais
      calculatePriceWithRealFees(feesData)

    } catch (error) {
      console.error('Erro ao buscar fees:', error)
      // Fallback para cálculo com taxas padrão
      calculatePriceWithDefaultFees()
    } finally {
      setIsLoadingFees(false)
    }
  }

  // Calcular preço com fees reais da API
  const calculatePriceWithRealFees = (fees: MLFees) => {
    const cost = parseFloat(values.productCost) || 0
    const shipping = parseFloat(values.shippingCost) || 0
    const targetMargin = parseFloat(values.targetMargin) || 0
    const adCost = parseFloat(values.adCost) || 0

    // Usar fees reais da API
    const mlCommissionFee = fees.sale_fees.find(fee => fee.type === 'commission')
    const mlFeeRate = mlCommissionFee ? (mlCommissionFee.percentage || 0) / 100 : defaultSettings.mlCommission / 100
    const mercadoPagoFeeRate = fees.mercado_pago_fee.percentage / 100

    // Cálculo reverso para encontrar o preço que resulta na margem desejada
    const totalDirectCosts = cost + shipping
    const suggestedPrice = totalDirectCosts / (1 - (targetMargin / 100) - mlFeeRate - mercadoPagoFeeRate - (adCost / 100))

    const mlFee = suggestedPrice * mlFeeRate
    const mercadoPagoFee = suggestedPrice * mercadoPagoFeeRate
    const adCostValue = suggestedPrice * (adCost / 100)
    const totalCosts = totalDirectCosts + mlFee + mercadoPagoFee + adCostValue
    const profit = suggestedPrice - totalCosts
    const finalMargin = (profit / suggestedPrice) * 100

    setResults({
      mlFee,
      mercadoPagoFee,
      totalCosts,
      suggestedPrice,
      finalMargin,
      profit
    })
  }

  // Calcular preço com taxas padrão (fallback)
  const calculatePriceWithDefaultFees = () => {
    const cost = parseFloat(values.productCost) || 0
    const shipping = parseFloat(values.shippingCost) || 0
    const targetMargin = parseFloat(values.targetMargin) || 0
    const adCost = parseFloat(values.adCost) || 0

    // Usar taxas padrão
    const mlFeeRate = defaultSettings.mlCommission / 100
    const mercadoPagoFeeRate = defaultSettings.mercadoPagoFee / 100

    const totalDirectCosts = cost + shipping
    const suggestedPrice = totalDirectCosts / (1 - (targetMargin / 100) - mlFeeRate - mercadoPagoFeeRate - (adCost / 100))

    const mlFee = suggestedPrice * mlFeeRate
    const mercadoPagoFee = suggestedPrice * mercadoPagoFeeRate
    const adCostValue = suggestedPrice * (adCost / 100)
    const totalCosts = totalDirectCosts + mlFee + mercadoPagoFee + adCostValue
    const profit = suggestedPrice - totalCosts
    const finalMargin = (profit / suggestedPrice) * 100

    setResults({
      mlFee,
      mercadoPagoFee,
      totalCosts,
      suggestedPrice,
      finalMargin,
      profit
    })
  }

  // Auto-calcular quando valores mudarem
  useEffect(() => {
    if (values.productCost && values.targetMargin) {
      if (currentFees) {
        calculatePriceWithRealFees(currentFees)
      } else {
        calculatePriceWithDefaultFees()
      }
    }
  }, [values.productCost, values.shippingCost, values.targetMargin, values.adCost])

  // Buscar fees quando categoria ou tipo de anúncio mudar
  useEffect(() => {
    if (values.categoryId && values.productCost) {
      fetchRealFees(values.itemId, values.categoryId, values.listingType)
    }
  }, [values.categoryId, values.listingType])

  // Preparar dados para o componente premium
  const calculatorFields = [
    {
      id: 'cost',
      label: 'Custo (CMV)',
      placeholder: '0,00',
      prefix: 'R$',
      value: values.productCost,
      onChange: (value: string) => setValues({...values, productCost: value})
    },
    {
      id: 'shipping',
      label: 'Frete',
      placeholder: '0,00',
      prefix: 'R$',
      value: values.shippingCost,
      onChange: (value: string) => setValues({...values, shippingCost: value})
    },
    {
      id: 'margin',
      label: 'Margem',
      placeholder: '25',
      suffix: '%',
      value: values.targetMargin,
      onChange: (value: string) => setValues({...values, targetMargin: value})
    },
    {
      id: 'ads',
      label: 'Anúncios',
      placeholder: '5',
      suffix: '%',
      value: values.adCost,
      onChange: (value: string) => setValues({...values, adCost: value})
    }
  ]

  const calculatorResults = [
    {
      label: 'Preço Sugerido',
      value: `R$ ${results.suggestedPrice.toFixed(2)}`,
      type: 'primary' as const
    },
    {
      label: currentFees ? 'Taxa ML (Real)' : 'Taxa ML (Estimada)',
      value: `R$ ${results.mlFee.toFixed(2)}`,
      type: 'negative' as const,
      subtitle: currentFees ? 'Via API ML' : 'Valor padrão'
    },
    {
      label: currentFees ? 'Taxa Mercado Pago (Real)' : 'Taxa Mercado Pago (Estimada)',
      value: `R$ ${results.mercadoPagoFee.toFixed(2)}`,
      type: 'negative' as const,
      subtitle: currentFees ? 'Via API ML' : 'Valor padrão'
    },
    {
      label: 'Lucro Líquido',
      value: `R$ ${results.profit.toFixed(2)}`,
      type: 'positive' as const
    },
    {
      label: 'Margem',
      value: `${results.finalMargin.toFixed(1)}%`,
      type: 'neutral' as const
    }
  ]

  const calculatorTips = [
    {
      category: 'API Integrada',
      icon: '🔗',
      items: [
        currentFees ? 'Taxas reais via API ML' : 'Busque por SKU para taxas reais',
        'Dados atualizados automaticamente',
        'Cálculos precisos por categoria'
      ]
    },
    {
      category: 'Estratégias',
      icon: '🎯',
      items: [
        'Frete grátis acima de R$ 79',
        'Vendedores Premium têm taxas menores',
        'Use fotos de alta qualidade'
      ]
    },
    {
      category: 'Otimização',
      icon: '📈',
      items: [
        'Responda perguntas rapidamente',
        'Mantenha estoque disponível',
        'Use palavras-chave relevantes'
      ]
    }
  ]

  return (
    <div className="space-y-4">
      {/* Alertas de status da API */}
      {apiError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{apiError}</AlertDescription>
        </Alert>
      )}

      {apiSuccess && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>{apiSuccess}</AlertDescription>
        </Alert>
      )}

      {isLoadingFees && (
        <Alert>
          <Package className="h-4 w-4 animate-spin" />
          <AlertDescription>Buscando taxas reais do Mercado Livre...</AlertDescription>
        </Alert>
      )}

      <PremiumCalculator
        title="Calculadora Mercado Livre"
        description={currentFees ? "Calculadora com taxas reais da API ML" : "Calcule preços e margens para o Mercado Livre"}
        fields={calculatorFields}
        results={calculatorResults}
        onCalculate={() => currentFees ? calculatePriceWithRealFees(currentFees) : calculatePriceWithDefaultFees()}
        onSettings={() => setShowSettings(!showSettings)}
        onSkuSearch={handleSkuSearch}
        tips={calculatorTips}
        isLoading={isLoadingProduct || isLoadingFees}
      />
    </div>
  )
}
