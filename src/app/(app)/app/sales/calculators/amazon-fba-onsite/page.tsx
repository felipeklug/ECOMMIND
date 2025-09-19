'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PremiumCalculator } from '@/components/ui/premium-calculator'
import { ArrowLeft, Calculator, TrendingUp, Truck, Search, Settings } from 'lucide-react'
import Link from 'next/link'

// Mock data - em produção viria do Bling/API
const mockProducts = [
  { sku: 'PHONE001', name: 'Smartphone XYZ', cost: 450.00, weight: 0.3 },
  { sku: 'HEADSET001', name: 'Fone Bluetooth', cost: 89.90, weight: 0.15 },
  { sku: 'MOUSE001', name: 'Mouse Wireless', cost: 35.50, weight: 0.1 }
]

const defaultSettings = {
  defaultMargin: 25.0, // 25%
  defaultAdCost: 10.0, // 10%
  defaultShipping: 15.0 // $15
}

export default function AmazonFBAOnsitePage() {
  const [selectedSku, setSelectedSku] = useState('')
  const [values, setValues] = useState({
    sku: '',
    productName: '',
    productCost: '',
    targetMargin: defaultSettings.defaultMargin.toString(),
    category: 'electronics',
    weight: '',
    shippingCost: defaultSettings.defaultShipping.toString(),
    adCost: defaultSettings.defaultAdCost.toString()
  })

  const [results, setResults] = useState({
    referralFee: 0,
    shippingFee: 0,
    adCostValue: 0,
    totalFees: 0,
    netProfit: 0,
    profitMargin: 0,
    roi: 0,
    suggestedPrice: 0
  })

  const [showSettings, setShowSettings] = useState(false)

  const categoryFees = {
    electronics: 0.08, // 8%
    books: 0.15, // 15%
    clothing: 0.17, // 17%
    home: 0.15, // 15%
    toys: 0.15, // 15%
    sports: 0.15, // 15%
    beauty: 0.15, // 15%
    automotive: 0.12 // 12%
  }

  // Buscar produto por SKU
  const handleSkuSearch = (sku: string) => {
    const product = mockProducts.find(p => p.sku === sku)
    if (product) {
      setValues({
        ...values,
        sku: product.sku,
        productName: product.name,
        productCost: product.cost.toString(),
        weight: product.weight.toString()
      })
    }
  }

  const calculatePrice = () => {
    const cost = parseFloat(values.productCost) || 0
    const shipping = parseFloat(values.shippingCost) || 0
    const targetMargin = parseFloat(values.targetMargin) || 0
    const adCost = parseFloat(values.adCost) || 0

    // Referral Fee (varia por categoria)
    const referralFeeRate = categoryFees[values.category as keyof typeof categoryFees] || 0.15

    // Cálculo reverso para encontrar o preço que resulta na margem desejada
    const totalDirectCosts = cost + shipping
    const suggestedPrice = totalDirectCosts / (1 - (targetMargin / 100) - referralFeeRate - (adCost / 100))

    const referralFee = suggestedPrice * referralFeeRate
    const shippingFee = shipping
    const adCostValue = suggestedPrice * (adCost / 100)
    const totalFees = referralFee + shippingFee + adCostValue
    const netProfit = suggestedPrice - cost - totalFees
    const profitMargin = suggestedPrice > 0 ? (netProfit / suggestedPrice) * 100 : 0
    const roi = cost > 0 ? (netProfit / cost) * 100 : 0

    setResults({
      referralFee,
      shippingFee,
      adCostValue,
      totalFees,
      netProfit,
      profitMargin,
      roi,
      suggestedPrice
    })
  }

  // Auto-calcular quando valores mudarem
  useEffect(() => {
    if (values.productCost && values.targetMargin) {
      calculatePrice()
    }
  }, [values.productCost, values.shippingCost, values.targetMargin, values.adCost, values.category])

  // Preparar dados para o componente premium
  const calculatorFields = [
    {
      id: 'cost',
      label: 'Custo (USD)',
      placeholder: '0,00',
      prefix: '$',
      value: values.productCost,
      onChange: (value: string) => setValues({...values, productCost: value})
    },
    {
      id: 'shipping',
      label: 'Frete (USD)',
      placeholder: '15,00',
      prefix: '$',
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
      placeholder: '10',
      suffix: '%',
      value: values.adCost,
      onChange: (value: string) => setValues({...values, adCost: value})
    }
  ]

  const calculatorResults = [
    {
      label: 'Preço Sugerido',
      value: `$${results.suggestedPrice.toFixed(2)}`,
      type: 'primary' as const
    },
    {
      label: 'Taxa Referral',
      value: `$${results.referralFee.toFixed(2)}`,
      type: 'negative' as const
    },
    {
      label: 'Custo Frete',
      value: `$${results.shippingFee.toFixed(2)}`,
      type: 'negative' as const
    },
    {
      label: 'Lucro Líquido',
      value: `$${results.netProfit.toFixed(2)}`,
      type: 'positive' as const
    },
    {
      label: 'ROI',
      value: `${results.roi.toFixed(1)}%`,
      type: 'neutral' as const
    }
  ]

  const calculatorTips = [
    {
      category: 'Estratégias',
      icon: '🎯',
      items: [
        'Negocie fretes com transportadoras',
        'Considere fulfillment próprio',
        'Monitore custos de envio'
      ]
    },
    {
      category: 'Otimização',
      icon: '📈',
      items: [
        'Use embalagens otimizadas',
        'Calcule break-even por região',
        'Considere Prime shipping'
      ]
    }
  ]

  return (
    <PremiumCalculator
      title="Calculadora Amazon FBA Onsite"
      description="Calcule preços e margens para produtos FBA Onsite"
      fields={calculatorFields}
      results={calculatorResults}
      onCalculate={calculatePrice}
      onSettings={() => setShowSettings(!showSettings)}
      onSkuSearch={handleSkuSearch}
      tips={calculatorTips}
    />
  )
}
