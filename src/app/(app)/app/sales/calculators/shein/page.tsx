'use client'

import { useState, useEffect } from 'react'
import { PremiumCalculator } from '@/components/ui/premium-calculator'

// Mock data - em produção viria do Bling/API
const mockProducts = [
  { sku: 'PHONE001', name: 'Smartphone XYZ', cost: 450.00, weight: 0.3 },
  { sku: 'HEADSET001', name: 'Fone Bluetooth', cost: 89.90, weight: 0.15 },
  { sku: 'MOUSE001', name: 'Mouse Wireless', cost: 35.50, weight: 0.1 }
]

const defaultSettings = {
  sheinCommission: 20.0, // 20%
  sheinLogisticsFee: 8.0, // 8%
  defaultMargin: 25.0, // 25%
  defaultAdCost: 5.0 // 5%
}

export default function SheinCalculatorPage() {
  const [selectedSku, setSelectedSku] = useState('')
  const [values, setValues] = useState({
    sku: '',
    productName: '',
    productCost: '',
    targetMargin: defaultSettings.defaultMargin.toString(),
    adCost: defaultSettings.defaultAdCost.toString(),
    weight: ''
  })

  const [results, setResults] = useState({
    sheinFee: 0,
    logisticsFee: 0,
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
    const targetMargin = parseFloat(values.targetMargin) || 0
    const adCost = parseFloat(values.adCost) || 0

    // Shein fees
    const sheinFeeRate = defaultSettings.sheinCommission / 100 // 20%
    const logisticsFeeRate = defaultSettings.sheinLogisticsFee / 100 // 8%

    // Cálculo reverso para encontrar o preço que resulta na margem desejada
    const suggestedPrice = cost / (1 - (targetMargin / 100) - sheinFeeRate - logisticsFeeRate - (adCost / 100))

    const sheinFee = suggestedPrice * sheinFeeRate
    const logisticsFee = suggestedPrice * logisticsFeeRate
    const adCostValue = suggestedPrice * (adCost / 100)
    const totalCosts = cost + sheinFee + logisticsFee + adCostValue
    const profit = suggestedPrice - totalCosts
    const finalMargin = (profit / suggestedPrice) * 100

    setResults({
      sheinFee,
      logisticsFee,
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
  }, [values.productCost, values.targetMargin, values.adCost])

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
      id: 'weight',
      label: 'Peso (kg)',
      placeholder: '0,5',
      suffix: 'kg',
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
      label: 'Taxa Shein',
      value: `R$ ${results.sheinFee.toFixed(2)}`,
      type: 'negative' as const
    },
    {
      label: 'Taxa Logística',
      value: `R$ ${results.logisticsFee.toFixed(2)}`,
      type: 'negative' as const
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
      category: 'Estratégias',
      icon: '🎯',
      items: [
        'Produtos leves têm vantagem',
        'Foque em tendências de moda',
        'Preços competitivos são essenciais'
      ]
    },
    {
      category: 'Otimização',
      icon: '📈',
      items: [
        'Use fotos profissionais',
        'Descrições detalhadas',
        'Monitore reviews constantemente'
      ]
    }
  ]

  return (
    <PremiumCalculator
      title="Calculadora Shein"
      description="Calcule preços e margens para o Shein"
      fields={calculatorFields}
      results={calculatorResults}
      onCalculate={calculatePrice}
      onSettings={() => setShowSettings(!showSettings)}
      onSkuSearch={handleSkuSearch}
      tips={calculatorTips}
    />
  )
}
