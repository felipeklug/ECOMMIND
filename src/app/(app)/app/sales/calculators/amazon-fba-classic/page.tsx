'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PremiumCalculator } from '@/components/ui/premium-calculator'
import { ArrowLeft, Calculator, TrendingUp, Package, Search, Settings } from 'lucide-react'
import Link from 'next/link'

// Mock data - em produção viria do Bling/API
const mockProducts = [
  { sku: 'PHONE001', name: 'Smartphone XYZ', cost: 450.00, weight: 0.3 },
  { sku: 'HEADSET001', name: 'Fone Bluetooth', cost: 89.90, weight: 0.15 },
  { sku: 'MOUSE001', name: 'Mouse Wireless', cost: 35.50, weight: 0.1 }
]

const defaultSettings = {
  defaultMargin: 25.0, // 25%
  defaultAdCost: 10.0 // 10%
}

export default function AmazonFBAClassicCalculatorPage() {
  const [selectedSku, setSelectedSku] = useState('')
  const [values, setValues] = useState({
    sku: '',
    productName: '',
    productCost: '',
    targetMargin: defaultSettings.defaultMargin.toString(),
    weight: '',
    adCost: defaultSettings.defaultAdCost.toString(),
    category: 'electronics',
    dimensions: {
      length: '',
      width: '',
      height: ''
    },
    isOversized: false
  })

  const [results, setResults] = useState({
    referralFee: 0,
    fbaFee: 0,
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
    const weight = parseFloat(values.weight) || 0
    const targetMargin = parseFloat(values.targetMargin) || 0
    const adCost = parseFloat(values.adCost) || 0

    // Referral Fee (varia por categoria)
    const referralFeeRate = categoryFees[values.category as keyof typeof categoryFees] || 0.15

    // FBA Fee (baseado no peso e tamanho)
    let fbaFee = 0
    if (weight <= 0.5) {
      fbaFee = 3.50 // Pequeno e leve
    } else if (weight <= 1) {
      fbaFee = 4.20
    } else if (weight <= 2) {
      fbaFee = 5.80
    } else if (weight <= 5) {
      fbaFee = 8.50
    } else {
      fbaFee = 12.00 + (weight - 5) * 0.85 // Taxa adicional por kg extra
    }

    // Se for oversized, adicionar taxa extra
    if (values.isOversized) {
      fbaFee += 15.00
    }

    // Cálculo reverso para encontrar o preço que resulta na margem desejada
    const suggestedPrice = cost / (1 - (targetMargin / 100) - referralFeeRate - (adCost / 100) - (fbaFee / cost))

    const referralFee = suggestedPrice * referralFeeRate
    const adCostValue = suggestedPrice * (adCost / 100)
    const totalFees = referralFee + fbaFee + adCostValue
    const netProfit = suggestedPrice - cost - totalFees
    const profitMargin = suggestedPrice > 0 ? (netProfit / suggestedPrice) * 100 : 0
    const roi = cost > 0 ? (netProfit / cost) * 100 : 0

    setResults({
      referralFee,
      fbaFee,
      totalFees,
      netProfit,
      profitMargin,
      roi,
      suggestedPrice
    })
  }

  // Auto-calcular quando valores mudarem
  useEffect(() => {
    if (values.productCost && values.targetMargin && values.weight) {
      calculatePrice()
    }
  }, [values.productCost, values.targetMargin, values.weight, values.adCost, values.category, values.isOversized])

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
      id: 'weight',
      label: 'Peso (lbs)',
      placeholder: '0,5',
      suffix: 'lbs',
      value: values.weight,
      onChange: (value: string) => setValues({...values, weight: value})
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
      label: 'Taxa FBA',
      value: `$${results.fbaFee.toFixed(2)}`,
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
        'Produtos leves têm taxas FBA menores',
        'Categorias premium têm taxas reduzidas',
        'Evite produtos oversized'
      ]
    },
    {
      category: 'Otimização',
      icon: '📈',
      items: [
        'Mantenha IPI baixo',
        'Use FBA para Prime eligibility',
        'Monitore storage fees'
      ]
    }
  ]

  return (
    <PremiumCalculator
      title="Calculadora Amazon FBA Classic"
      description="Calcule preços e margens para produtos FBA na Amazon"
      fields={calculatorFields}
      results={calculatorResults}
      onCalculate={calculatePrice}
      onSettings={() => setShowSettings(!showSettings)}
      onSkuSearch={handleSkuSearch}
      tips={calculatorTips}
    />
  )
}
