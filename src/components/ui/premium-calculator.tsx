'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Calculator, TrendingUp, TrendingDown, DollarSign, Settings, Search, Package } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PremiumCalculatorProps {
  title: string
  description: string
  fields: Array<{
    id: string
    label: string
    placeholder: string
    prefix?: string
    suffix?: string
    value: string
    onChange: (value: string) => void
  }>
  results: Array<{
    label: string
    value: string
    type: 'positive' | 'negative' | 'neutral'
    highlight?: boolean
  }>
  onCalculate: () => void
  onSettings?: () => void
  onSkuSearch?: (sku: string) => void
  tips?: Array<{
    category: string
    icon: string
    items: string[]
  }>
}

export function PremiumCalculator({
  title,
  description,
  fields,
  results,
  onCalculate,
  onSettings,
  onSkuSearch,
  tips
}: PremiumCalculatorProps) {
  const [skuSearch, setSkuSearch] = useState('')

  const handleSkuSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (onSkuSearch && skuSearch.trim()) {
      onSkuSearch(skuSearch.trim())
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      {/* Header Stripe-style */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A]">{title}</h1>
          <p className="text-[#475569] text-sm mt-1">{description}</p>
        </div>
        {onSettings && (
          <Button
            variant="outline"
            size="sm"
            onClick={onSettings}
            className="border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
          >
            <Settings className="w-4 h-4 mr-2" />
            Configurações
          </Button>
        )}
      </div>

      {/* Busca por SKU - Stripe style */}
      {onSkuSearch && (
        <Card className="border-[#E2E8F0] bg-white shadow-sm">
          <CardContent className="p-4">
            <form onSubmit={handleSkuSubmit} className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                <Input
                  placeholder="Buscar produto por SKU..."
                  value={skuSearch}
                  onChange={(e) => setSkuSearch(e.target.value)}
                  className="pl-10 border-[#E2E8F0] focus:border-[#5B3BEB] focus:ring-[#5B3BEB]/20 cursor-pointer"
                />
              </div>
              <Button
                type="submit"
                className="bg-[#5B3BEB] hover:bg-[#5B3BEB]/90 text-white cursor-pointer"
              >
                <Package className="w-4 h-4 mr-2" />
                Buscar
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Calculadora Principal - Compacta */}
      <Card className="border-[#E2E8F0] bg-white shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-medium text-[#0F172A] flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#5B3BEB]" />
            Calculadora de Preço
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Inputs em Grid Compacto */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {fields.map((field) => (
              <div key={field.id} className="space-y-2">
                <Label className="text-xs font-medium text-[#475569] uppercase tracking-wide">
                  {field.label}
                </Label>
                <div className="relative">
                  {field.prefix && (
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#94A3B8] text-sm">
                      {field.prefix}
                    </span>
                  )}
                  <Input
                    type="number"
                    placeholder={field.placeholder}
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                    className={cn(
                      "h-10 border-[#E2E8F0] focus:border-[#5B3BEB] focus:ring-[#5B3BEB]/20 cursor-pointer",
                      field.prefix && "pl-8",
                      field.suffix && "pr-8"
                    )}
                  />
                  {field.suffix && (
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#94A3B8] text-sm">
                      {field.suffix}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Resultados - Stripe Dashboard Style */}
          <div className="grid grid-cols-2 gap-6">
            {/* Preço Sugerido */}
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-4 h-4 text-[#5B3BEB]" />
                <span className="text-xs font-medium text-[#475569] uppercase tracking-wide">Preço Sugerido</span>
              </div>
              <div className="text-2xl font-semibold text-[#0F172A]">
                {results.find(r => r.highlight)?.value || 'R$ 0,00'}
              </div>
              <div className="text-xs text-[#10CAB5] font-medium mt-1">
                Margem: {results.find(r => r.label.includes('Margem'))?.value || '0%'}
              </div>
            </div>

            {/* Lucro */}
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-[#10CAB5]" />
                <span className="text-xs font-medium text-[#475569] uppercase tracking-wide">Lucro Líquido</span>
              </div>
              <div className="text-2xl font-semibold text-[#0F172A]">
                {results.find(r => r.label.includes('Lucro'))?.value || 'R$ 0,00'}
              </div>
              <div className="text-xs text-[#94A3B8] mt-1">
                Por unidade vendida
              </div>
            </div>
          </div>

          {/* Breakdown de Custos - Compacto */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-[#0F172A]">Breakdown de Custos</h3>
            <div className="space-y-2">
              {results.filter(r => !r.highlight && r.label !== 'Margem').map((result, index) => (
                <div key={index} className="flex justify-between items-center py-2 px-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
                  <span className="text-sm text-[#475569]">{result.label}</span>
                  <span className={cn(
                    "text-sm font-medium",
                    result.type === 'positive' && "text-[#10B981]",
                    result.type === 'negative' && "text-[#EF4444]",
                    result.type === 'neutral' && "text-[#0F172A]"
                  )}>
                    {result.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Botões de Ação - Stripe Style */}
          <div className="flex gap-3 pt-2">
            <Button
              onClick={onCalculate}
              className="bg-[#5B3BEB] hover:bg-[#5B3BEB]/90 text-white cursor-pointer"
            >
              <Calculator className="w-4 h-4 mr-2" />
              Recalcular
            </Button>
            <Button
              variant="outline"
              className="border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
            >
              Salvar Padrão
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Dicas - Shopify Style */}
      {tips && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tips.map((tip, index) => (
            <Card key={index} className="border-[#E2E8F0] bg-white shadow-sm">
              <CardContent className="p-4">
                <h4 className="font-medium text-[#0F172A] mb-3 flex items-center gap-2">
                  <span className="text-base">{tip.icon}</span>
                  {tip.category}
                </h4>
                <ul className="space-y-2">
                  {tip.items.map((item, itemIndex) => (
                    <li key={itemIndex} className="text-sm text-[#475569] flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-[#10CAB5] rounded-full mt-2 flex-shrink-0"></div>
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
