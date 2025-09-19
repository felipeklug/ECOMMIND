'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Save, Plus, Trash2 } from 'lucide-react'

interface FeeConfig {
  id: string
  name: string
  percentage: number
  fixedValue?: number
  description: string
}

interface ShippingConfig {
  id: string
  region: string
  weightRanges: {
    min: number
    max: number
    cost: number
  }[]
}

interface TaxConfig {
  id: string
  name: string
  percentage: number
  description: string
  applicable: boolean
}

interface ConfigurationPanelProps {
  marketplace: 'mercado-livre' | 'shopee' | 'amazon-fba' | 'shein'
  onConfigSave: (config: any) => void
}

export function ConfigurationPanel({ marketplace, onConfigSave }: ConfigurationPanelProps) {
  const [fees, setFees] = useState<FeeConfig[]>([
    {
      id: '1',
      name: 'Taxa da Plataforma',
      percentage: getDefaultPlatformFee(marketplace),
      description: 'Taxa cobrada pela plataforma por venda'
    },
    {
      id: '2', 
      name: 'Taxa de Pagamento',
      percentage: 4.99,
      description: 'Taxa do processador de pagamento'
    }
  ])

  const [shipping, setShipping] = useState<ShippingConfig[]>([
    {
      id: '1',
      region: 'Sudeste',
      weightRanges: [
        { min: 0, max: 1, cost: 15.90 },
        { min: 1, max: 5, cost: 25.90 },
        { min: 5, max: 10, cost: 35.90 }
      ]
    }
  ])

  const [taxes, setTaxes] = useState<TaxConfig[]>([
    {
      id: '1',
      name: 'ICMS',
      percentage: 18,
      description: 'Imposto sobre Circulação de Mercadorias',
      applicable: true
    },
    {
      id: '2',
      name: 'PIS/COFINS',
      percentage: 9.25,
      description: 'Contribuições sociais',
      applicable: true
    },
    {
      id: '3',
      name: 'Simples Nacional',
      percentage: 6,
      description: 'Regime tributário simplificado',
      applicable: false
    }
  ])

  function getDefaultPlatformFee(marketplace: string): number {
    switch (marketplace) {
      case 'mercado-livre': return 11.8
      case 'shopee': return 8.5
      case 'amazon-fba': return 15
      case 'shein': return 12
      default: return 10
    }
  }

  const addFee = () => {
    const newFee: FeeConfig = {
      id: Date.now().toString(),
      name: 'Nova Taxa',
      percentage: 0,
      description: 'Descrição da taxa'
    }
    setFees([...fees, newFee])
  }

  const updateFee = (id: string, field: keyof FeeConfig, value: any) => {
    setFees(fees.map(fee => 
      fee.id === id ? { ...fee, [field]: value } : fee
    ))
  }

  const removeFee = (id: string) => {
    setFees(fees.filter(fee => fee.id !== id))
  }

  const addShippingRegion = () => {
    const newRegion: ShippingConfig = {
      id: Date.now().toString(),
      region: 'Nova Região',
      weightRanges: [
        { min: 0, max: 1, cost: 15.90 }
      ]
    }
    setShipping([...shipping, newRegion])
  }

  const updateTax = (id: string, field: keyof TaxConfig, value: any) => {
    setTaxes(taxes.map(tax => 
      tax.id === id ? { ...tax, [field]: value } : tax
    ))
  }

  const saveConfiguration = () => {
    const config = {
      marketplace,
      fees,
      shipping,
      taxes,
      updatedAt: new Date().toISOString()
    }
    onConfigSave(config)
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Configurações - {marketplace.toUpperCase()}
          <Badge variant="outline">
            {marketplace === 'mercado-livre' ? 'Mercado Livre' : 
             marketplace === 'shopee' ? 'Shopee' :
             marketplace === 'amazon-fba' ? 'Amazon FBA' : 'Shein'}
          </Badge>
        </CardTitle>
        <CardDescription>
          Configure taxas, frete e impostos específicos para este marketplace
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <Tabs defaultValue="fees" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="fees">Comissões</TabsTrigger>
            <TabsTrigger value="shipping">Frete</TabsTrigger>
            <TabsTrigger value="taxes">Impostos</TabsTrigger>
          </TabsList>

          {/* Aba de Comissões */}
          <TabsContent value="fees" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Taxas e Comissões</h3>
              <Button onClick={addFee} size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Taxa
              </Button>
            </div>

            <div className="space-y-3">
              {fees.map((fee) => (
                <Card key={fee.id} className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div>
                      <Label htmlFor={`fee-name-${fee.id}`}>Nome da Taxa</Label>
                      <Input
                        id={`fee-name-${fee.id}`}
                        value={fee.name}
                        onChange={(e) => updateFee(fee.id, 'name', e.target.value)}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor={`fee-percentage-${fee.id}`}>Percentual (%)</Label>
                      <Input
                        id={`fee-percentage-${fee.id}`}
                        type="number"
                        step="0.01"
                        value={fee.percentage}
                        onChange={(e) => updateFee(fee.id, 'percentage', parseFloat(e.target.value))}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor={`fee-fixed-${fee.id}`}>Valor Fixo (R$)</Label>
                      <Input
                        id={`fee-fixed-${fee.id}`}
                        type="number"
                        step="0.01"
                        value={fee.fixedValue || ''}
                        onChange={(e) => updateFee(fee.id, 'fixedValue', parseFloat(e.target.value) || undefined)}
                        placeholder="Opcional"
                      />
                    </div>
                    
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => removeFee(fee.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="mt-3">
                    <Label htmlFor={`fee-description-${fee.id}`}>Descrição</Label>
                    <Input
                      id={`fee-description-${fee.id}`}
                      value={fee.description}
                      onChange={(e) => updateFee(fee.id, 'description', e.target.value)}
                      placeholder="Descrição da taxa"
                    />
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Aba de Frete */}
          <TabsContent value="shipping" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Tabela de Frete</h3>
              <Button onClick={addShippingRegion} size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Região
              </Button>
            </div>

            <div className="space-y-4">
              {shipping.map((region) => (
                <Card key={region.id} className="p-4">
                  <div className="mb-4">
                    <Label>Região</Label>
                    <Input
                      value={region.region}
                      onChange={(e) => {
                        setShipping(shipping.map(s => 
                          s.id === region.id ? { ...s, region: e.target.value } : s
                        ))
                      }}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Faixas de Peso</Label>
                    {region.weightRanges.map((range, index) => (
                      <div key={index} className="grid grid-cols-4 gap-2 items-center">
                        <div>
                          <Input
                            type="number"
                            placeholder="Min (kg)"
                            value={range.min}
                            onChange={(e) => {
                              const newRanges = [...region.weightRanges]
                              newRanges[index].min = parseFloat(e.target.value)
                              setShipping(shipping.map(s => 
                                s.id === region.id ? { ...s, weightRanges: newRanges } : s
                              ))
                            }}
                          />
                        </div>
                        <div>
                          <Input
                            type="number"
                            placeholder="Max (kg)"
                            value={range.max}
                            onChange={(e) => {
                              const newRanges = [...region.weightRanges]
                              newRanges[index].max = parseFloat(e.target.value)
                              setShipping(shipping.map(s => 
                                s.id === region.id ? { ...s, weightRanges: newRanges } : s
                              ))
                            }}
                          />
                        </div>
                        <div>
                          <Input
                            type="number"
                            placeholder="Custo (R$)"
                            value={range.cost}
                            onChange={(e) => {
                              const newRanges = [...region.weightRanges]
                              newRanges[index].cost = parseFloat(e.target.value)
                              setShipping(shipping.map(s => 
                                s.id === region.id ? { ...s, weightRanges: newRanges } : s
                              ))
                            }}
                          />
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            const newRanges = region.weightRanges.filter((_, i) => i !== index)
                            setShipping(shipping.map(s => 
                              s.id === region.id ? { ...s, weightRanges: newRanges } : s
                            ))
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        const newRange = { min: 0, max: 1, cost: 15.90 }
                        setShipping(shipping.map(s => 
                          s.id === region.id ? { 
                            ...s, 
                            weightRanges: [...s.weightRanges, newRange] 
                          } : s
                        ))
                      }}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Adicionar Faixa
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Aba de Impostos */}
          <TabsContent value="taxes" className="space-y-4">
            <h3 className="text-lg font-semibold">Configuração de Impostos</h3>
            
            <div className="space-y-3">
              {taxes.map((tax) => (
                <Card key={tax.id} className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                    <div>
                      <Label>Nome do Imposto</Label>
                      <Input
                        value={tax.name}
                        onChange={(e) => updateTax(tax.id, 'name', e.target.value)}
                      />
                    </div>
                    
                    <div>
                      <Label>Alíquota (%)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={tax.percentage}
                        onChange={(e) => updateTax(tax.id, 'percentage', parseFloat(e.target.value))}
                      />
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`tax-applicable-${tax.id}`}
                        checked={tax.applicable}
                        onChange={(e) => updateTax(tax.id, 'applicable', e.target.checked)}
                      />
                      <Label htmlFor={`tax-applicable-${tax.id}`}>Aplicável</Label>
                    </div>
                  </div>
                  
                  <div className="mt-3">
                    <Label>Descrição</Label>
                    <Input
                      value={tax.description}
                      onChange={(e) => updateTax(tax.id, 'description', e.target.value)}
                    />
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <Separator className="my-6" />
        
        <div className="flex justify-end">
          <Button onClick={saveConfiguration}>
            <Save className="w-4 h-4 mr-2" />
            Salvar Configurações
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
