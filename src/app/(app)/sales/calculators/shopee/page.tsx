'use client'

import React, { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Badge } from '@/components/ui/Badge'
import { Calculator, TrendingUp, TrendingDown, DollarSign } from 'lucide-react'
import type { CalculatorInput, CalculatorResult } from '@/features/calculators/types'

export default function ShopeeCalculatorPage() {
  const [input, setInput] = useState<CalculatorInput>({
    productPrice: 0,
    productCost: 0,
    category: 'standard'
  })
  
  const [result, setResult] = useState<CalculatorResult | null>(null)

  const calculateShopee = (data: CalculatorInput): CalculatorResult => {
    const { productPrice, productCost } = data
    
    // Shopee fee structure (2024)
    const fees = {
      commission: 0.05, // 5% commission
      transactionFee: 0.0299, // 2.99% transaction fee
      serviceFee: 2.00, // R$ 2.00 service fee per transaction
      shippingSubsidy: 0.12 // 12% shipping subsidy (optional)
    }
    
    const commission = productPrice * fees.commission
    const transactionFee = productPrice * fees.transactionFee
    const serviceFee = fees.serviceFee
    
    // Estimated shipping (varies by location and product)
    const shippingCost = productPrice > 99 ? 0 : 12.90
    
    const totalFees = commission + transactionFee + serviceFee
    const grossRevenue = productPrice
    const netRevenue = grossRevenue - totalFees - shippingCost
    const profitMargin = netRevenue - productCost
    const profitPercentage = productCost > 0 ? (profitMargin / productCost) * 100 : 0

    return {
      grossRevenue,
      totalFees,
      shippingCost,
      netRevenue,
      profitMargin,
      profitPercentage,
      breakdownFees: {
        'Comissão Shopee': commission,
        'Taxa de Transação': transactionFee,
        'Taxa de Serviço': serviceFee,
        'Frete': shippingCost
      }
    }
  }

  useEffect(() => {
    if (input.productPrice > 0) {
      const calculatedResult = calculateShopee(input)
      setResult(calculatedResult)
    }
  }, [input])

  const handleInputChange = (field: keyof CalculatorInput, value: any) => {
    setInput(prev => ({ ...prev, [field]: value }))
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
          <Calculator className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-neutral-text">Calculadora Shopee</h1>
          <p className="text-neutral-text-secondary">Calcule suas margens e taxas na Shopee</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Dados do Produto</h2>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="price">Preço de Venda</Label>
              <Input
                id="price"
                type="number"
                placeholder="R$ 0,00"
                value={input.productPrice || ''}
                onChange={(e) => handleInputChange('productPrice', parseFloat(e.target.value) || 0)}
              />
            </div>

            <div>
              <Label htmlFor="cost">Custo do Produto</Label>
              <Input
                id="cost"
                type="number"
                placeholder="R$ 0,00"
                value={input.productCost || ''}
                onChange={(e) => handleInputChange('productCost', parseFloat(e.target.value) || 0)}
              />
            </div>

            <div className="pt-4 border-t border-neutral-border">
              <h3 className="font-medium mb-2">Informações das Taxas</h3>
              <div className="text-sm text-neutral-text-secondary space-y-1">
                <p>• Comissão: 5% sobre o valor do produto</p>
                <p>• Taxa de transação: 2,99%</p>
                <p>• Taxa de serviço: R$ 2,00 por transação</p>
                <p>• Frete grátis: pedidos acima de R$ 99</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Results */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Resultado da Simulação</h2>
          
          {result ? (
            <div className="space-y-4">
              {/* Summary Cards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-neutral-bg p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <DollarSign className="w-4 h-4 text-semantic-success" />
                    <span className="text-xs text-neutral-text-secondary">Receita Líquida</span>
                  </div>
                  <p className="font-semibold text-lg">{formatCurrency(result.netRevenue)}</p>
                </div>
                
                <div className="bg-neutral-bg p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    {result.profitMargin >= 0 ? (
                      <TrendingUp className="w-4 h-4 text-semantic-success" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-semantic-danger" />
                    )}
                    <span className="text-xs text-neutral-text-secondary">Lucro</span>
                  </div>
                  <p className={`font-semibold text-lg ${result.profitMargin >= 0 ? 'text-semantic-success' : 'text-semantic-danger'}`}>
                    {formatCurrency(result.profitMargin)}
                  </p>
                </div>
              </div>

              {/* Margin Badge */}
              <div className="flex justify-center">
                <Badge 
                  variant={result.profitPercentage >= 20 ? 'success' : result.profitPercentage >= 10 ? 'warning' : 'danger'}
                  className="text-sm px-3 py-1"
                >
                  Margem: {formatPercentage(result.profitPercentage)}
                </Badge>
              </div>

              {/* Breakdown */}
              <div className="space-y-3">
                <h3 className="font-medium">Detalhamento</h3>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Receita Bruta</span>
                    <span className="font-medium">{formatCurrency(result.grossRevenue)}</span>
                  </div>
                  
                  {Object.entries(result.breakdownFees).map(([fee, amount]) => (
                    <div key={fee} className="flex justify-between text-neutral-text-secondary">
                      <span>- {fee}</span>
                      <span>-{formatCurrency(amount)}</span>
                    </div>
                  ))}
                  
                  <div className="flex justify-between border-t border-neutral-border pt-2 font-medium">
                    <span>Receita Líquida</span>
                    <span>{formatCurrency(result.netRevenue)}</span>
                  </div>
                  
                  <div className="flex justify-between text-neutral-text-secondary">
                    <span>- Custo do Produto</span>
                    <span>-{formatCurrency(input.productCost)}</span>
                  </div>
                  
                  <div className={`flex justify-between border-t border-neutral-border pt-2 font-semibold ${result.profitMargin >= 0 ? 'text-semantic-success' : 'text-semantic-danger'}`}>
                    <span>Lucro Final</span>
                    <span>{formatCurrency(result.profitMargin)}</span>
                  </div>
                </div>
              </div>

              {/* Tips */}
              <div className="bg-semantic-info-bg p-3 rounded-lg">
                <h4 className="font-medium text-semantic-info mb-1">💡 Dicas para Shopee</h4>
                <ul className="text-xs text-semantic-info space-y-1">
                  <li>• Aproveite campanhas de frete grátis</li>
                  <li>• Produtos acima de R$ 99 têm frete grátis</li>
                  <li>• Margem recomendada: mínimo 25% (taxas menores)</li>
                  <li>• Use cupons de desconto para aumentar conversão</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="text-center text-neutral-text-secondary py-8">
              <Calculator className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Preencha os dados do produto para ver os resultados</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
