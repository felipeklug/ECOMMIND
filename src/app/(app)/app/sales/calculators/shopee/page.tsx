'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PremiumCalculator } from '@/components/ui/premium-calculator'
import { ArrowLeft, Calculator, TrendingUp, Search, Settings, Package } from 'lucide-react'
import Link from 'next/link'

// Mock data - em produção viria do Bling/API
const mockProducts = [
  { sku: 'PHONE001', name: 'Smartphone XYZ', cost: 450.00, weight: 0.3 },
  { sku: 'HEADSET001', name: 'Fone Bluetooth', cost: 89.90, weight: 0.15 },
  { sku: 'MOUSE001', name: 'Mouse Wireless', cost: 35.50, weight: 0.1 }
]

const defaultSettings = {
  shopeeCommission: 5.0, // 5%
  shopeePaymentFee: 2.9, // 2.9%
  defaultMargin: 25.0, // 25%
  defaultAdCost: 3.0 // 3%
}

export default function ShopeeCalculatorPage() {
  const [selectedSku, setSelectedSku] = useState('')
  const [values, setValues] = useState({
    sku: '',
    productName: '',
    productCost: '',
    weight: '',
    shippingCost: '',
    targetMargin: defaultSettings.defaultMargin.toString(),
    adCost: defaultSettings.defaultAdCost.toString()
  })

  const [results, setResults] = useState({
    shopeeFee: 0,
    paymentFee: 0,
    totalCosts: 0,
    suggestedPrice: 0,
    finalMargin: 0,
    profit: 0
  })

  const [showSettings, setShowSettings] = useState(false)

  // Buscar produto por SKU
  const handleSkuSearch = (sku: string) => {
    const product = mockProducts.find(p => p.sku === sku)
    if (product) {
      setValues(prev => ({
        ...prev,
        sku: product.sku,
        productName: product.name,
        productCost: product.cost.toString(),
        weight: product.weight.toString(),
        shippingCost: calculateShipping(product.weight).toString()
      }))
      // Auto-calcular quando encontrar produto
      setTimeout(calculatePrice, 100)
    }
  }

  // Calcular frete baseado no peso
  const calculateShipping = (weight: number) => {
    if (weight <= 0.1) return 8.50
    if (weight <= 0.3) return 12.90
    if (weight <= 0.5) return 16.50
    return 20.00
  }

  const calculatePrice = () => {
    const cost = parseFloat(values.productCost) || 0
    const shipping = parseFloat(values.shippingCost) || 0
    const targetMargin = parseFloat(values.targetMargin) || 0
    const adCost = parseFloat(values.adCost) || 0

    // Taxas da Shopee (configuráveis)
    const shopeeFeeRate = defaultSettings.shopeeCommission / 100
    const paymentFeeRate = defaultSettings.shopeePaymentFee / 100

    // Cálculo reverso para encontrar o preço que resulta na margem desejada
    const totalDirectCosts = cost + shipping
    const totalFeeRate = shopeeFeeRate + paymentFeeRate + (adCost / 100)
    const suggestedPrice = totalDirectCosts / (1 - (targetMargin / 100) - totalFeeRate)

    const shopeeFee = suggestedPrice * shopeeFeeRate
    const paymentFee = suggestedPrice * paymentFeeRate
    const adCostValue = suggestedPrice * (adCost / 100)
    const totalCosts = totalDirectCosts + shopeeFee + paymentFee + adCostValue
    const profit = suggestedPrice - totalCosts
    const finalMargin = (profit / suggestedPrice) * 100

    setResults({
      shopeeFee,
      paymentFee,
      totalCosts,
      suggestedPrice,
      finalMargin,
      profit
    })
  }

  // Auto-calcular quando valores mudarem
  useEffect(() => {
    if (values.productCost && values.targetMargin) {
      calculatePrice()
    }
  }, [values.productCost, values.shippingCost, values.targetMargin, values.adCost])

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
      placeholder: '3',
      suffix: '%',
      value: values.adCost,
      onChange: (value: string) => setValues({...values, adCost: value})
    }
  ]

  const calculatorResults = [
    {
      label: 'Preço Sugerido',
      value: `R$ ${results.suggestedPrice.toFixed(2)}`,
      type: 'neutral' as const,
      highlight: true
    },
    {
      label: 'Taxa Shopee (5%)',
      value: `-R$ ${results.shopeeFee.toFixed(2)}`,
      type: 'negative' as const
    },
    {
      label: 'Taxa Pagamento (2.9%)',
      value: `-R$ ${results.paymentFee.toFixed(2)}`,
      type: 'negative' as const
    },
    {
      label: 'Custo Anúncios',
      value: `-R$ ${(results.suggestedPrice * (parseFloat(values.adCost) || 0) / 100).toFixed(2)}`,
      type: 'negative' as const
    },
    {
      label: 'Total Custos',
      value: `-R$ ${results.totalCosts.toFixed(2)}`,
      type: 'negative' as const
    },
    {
      label: 'Lucro',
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
      category: 'Estratégias',
      icon: '🎯',
      items: [
        'Preços terminados em 9',
        'Frete grátis acima de R$ 79',
        'Campanhas sazonais'
      ]
    },
    {
      category: 'Otimização',
      icon: '📈',
      items: [
        'Estoque sempre disponível',
        'Resposta rápida (12h)',
        'Fotos de alta qualidade'
      ]
    }
  ]

  return (
    <PremiumCalculator
      title="Calculadora Shopee"
      description="Calcule preços e margens para o Shopee"
      fields={calculatorFields}
      results={calculatorResults}
      onCalculate={calculatePrice}
      onSettings={() => setShowSettings(!showSettings)}
      onSkuSearch={handleSkuSearch}
      tips={calculatorTips}
    />
  )
}
