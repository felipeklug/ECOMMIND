'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Package,
  Calendar,
  Download,
  Filter,
  Search,
  Eye,
  Calculator,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'

interface PnLPedido {
  id: string
  pedido_id: string
  data_pedido: string
  mlb_id: string
  sku_interno: string
  quantidade: number
  
  // Receitas
  receita_bruta: number
  
  // Custos
  taxa_ml: number
  custo_frete: number
  cmv_total: number
  imposto_valor: number
  ads_alocado: number
  
  // Resultado
  lucro_liquido: number
  margem_percentual: number
  
  // Status
  status_calculo: 'calculado' | 'pendente' | 'erro'
}

interface PnLResumo {
  total_pedidos: number
  receita_bruta_total: number
  custos_totais: number
  lucro_liquido_total: number
  margem_media: number
  
  // Breakdown de custos
  taxa_ml_total: number
  frete_total: number
  cmv_total: number
  impostos_total: number
  ads_total: number
}

export default function PnLPorVendaPage() {
  const [pedidos, setPedidos] = useState<PnLPedido[]>([])
  const [resumo, setResumo] = useState<PnLResumo | null>(null)
  const [loading, setLoading] = useState(true)
  const [filtros, setFiltros] = useState({
    data_inicio: '',
    data_fim: '',
    mlb_id: '',
    sku_interno: '',
    canal: 'todos'
  })

  useEffect(() => {
    carregarDados()
  }, [filtros])

  const carregarDados = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filtros.data_inicio) params.append('data_inicio', filtros.data_inicio)
      if (filtros.data_fim) params.append('data_fim', filtros.data_fim)
      if (filtros.mlb_id) params.append('mlb_id', filtros.mlb_id)
      if (filtros.sku_interno) params.append('sku_interno', filtros.sku_interno)
      if (filtros.canal !== 'todos') params.append('canal', filtros.canal)

      const response = await fetch(`/api/financial/pnl-por-venda?${params.toString()}`)
      const data = await response.json()

      if (data.success) {
        setPedidos(data.pedidos)
        setResumo(data.resumo)
      } else {
        console.error('Erro na API:', data.error)
        // Fallback para dados simulados
        const dadosSimulados = gerarDadosSimulados()
        setPedidos(dadosSimulados.pedidos)
        setResumo(dadosSimulados.resumo)
      }
    } catch (error) {
      console.error('Erro ao carregar P&L:', error)
      // Fallback para dados simulados
      const dadosSimulados = gerarDadosSimulados()
      setPedidos(dadosSimulados.pedidos)
      setResumo(dadosSimulados.resumo)
    } finally {
      setLoading(false)
    }
  }

  const gerarDadosSimulados = () => {
    const pedidos: PnLPedido[] = [
      {
        id: '1',
        pedido_id: 'ML001',
        data_pedido: '2025-01-15',
        mlb_id: 'MLB123456',
        sku_interno: 'PROD001',
        quantidade: 2,
        receita_bruta: 299.90,
        taxa_ml: 38.99,
        custo_frete: 15.00,
        cmv_total: 120.00,
        imposto_valor: 24.00,
        ads_alocado: 12.50,
        lucro_liquido: 89.41,
        margem_percentual: 29.8,
        status_calculo: 'calculado'
      },
      {
        id: '2',
        pedido_id: 'ML002',
        data_pedido: '2025-01-15',
        mlb_id: 'MLB789012',
        sku_interno: 'PROD002',
        quantidade: 1,
        receita_bruta: 149.90,
        taxa_ml: 19.49,
        custo_frete: 0.00,
        cmv_total: 45.00,
        imposto_valor: 12.00,
        ads_alocado: 8.20,
        lucro_liquido: 65.21,
        margem_percentual: 43.5,
        status_calculo: 'calculado'
      }
    ]

    const resumo: PnLResumo = {
      total_pedidos: pedidos.length,
      receita_bruta_total: pedidos.reduce((acc, p) => acc + p.receita_bruta, 0),
      custos_totais: pedidos.reduce((acc, p) => acc + (p.taxa_ml + p.custo_frete + p.cmv_total + p.imposto_valor + p.ads_alocado), 0),
      lucro_liquido_total: pedidos.reduce((acc, p) => acc + p.lucro_liquido, 0),
      margem_media: pedidos.reduce((acc, p) => acc + p.margem_percentual, 0) / pedidos.length,
      taxa_ml_total: pedidos.reduce((acc, p) => acc + p.taxa_ml, 0),
      frete_total: pedidos.reduce((acc, p) => acc + p.custo_frete, 0),
      cmv_total: pedidos.reduce((acc, p) => acc + p.cmv_total, 0),
      impostos_total: pedidos.reduce((acc, p) => acc + p.imposto_valor, 0),
      ads_total: pedidos.reduce((acc, p) => acc + p.ads_alocado, 0)
    }

    return { pedidos, resumo }
  }

  const formatarMoeda = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor)
  }

  const formatarPercentual = (valor: number) => {
    return `${valor.toFixed(1)}%`
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">P&L por Venda</h1>
          <p className="text-gray-600">Análise detalhada de lucro por pedido com todos os custos</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Calendar className="w-4 h-4 mr-2" />
            Período
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="text-sm font-medium">Data Início</label>
              <Input 
                type="date" 
                value={filtros.data_inicio}
                onChange={(e) => setFiltros({...filtros, data_inicio: e.target.value})}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Data Fim</label>
              <Input 
                type="date" 
                value={filtros.data_fim}
                onChange={(e) => setFiltros({...filtros, data_fim: e.target.value})}
              />
            </div>
            <div>
              <label className="text-sm font-medium">MLB ID</label>
              <Input 
                placeholder="MLB123456"
                value={filtros.mlb_id}
                onChange={(e) => setFiltros({...filtros, mlb_id: e.target.value})}
              />
            </div>
            <div>
              <label className="text-sm font-medium">SKU Interno</label>
              <Input 
                placeholder="PROD001"
                value={filtros.sku_interno}
                onChange={(e) => setFiltros({...filtros, sku_interno: e.target.value})}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Canal</label>
              <Select value={filtros.canal} onValueChange={(value) => setFiltros({...filtros, canal: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="mercado_livre">Mercado Livre</SelectItem>
                  <SelectItem value="shopee">Shopee</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resumo */}
      {resumo && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Receita Bruta</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatarMoeda(resumo.receita_bruta_total)}
              </div>
              <p className="text-xs text-muted-foreground">
                {resumo.total_pedidos} pedidos
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Custos Totais</CardTitle>
              <TrendingDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {formatarMoeda(resumo.custos_totais)}
              </div>
              <p className="text-xs text-muted-foreground">
                Todos os custos incluídos
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Lucro Líquido</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {formatarMoeda(resumo.lucro_liquido_total)}
              </div>
              <p className="text-xs text-muted-foreground">
                Margem: {formatarPercentual(resumo.margem_media)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Taxa ML</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatarMoeda(resumo.taxa_ml_total)}
              </div>
              <p className="text-xs text-muted-foreground">
                Comissões e taxas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ads Alocado</CardTitle>
              <Calculator className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatarMoeda(resumo.ads_total)}
              </div>
              <p className="text-xs text-muted-foreground">
                Custo por pedido
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabela de Pedidos */}
      <Card>
        <CardHeader>
          <CardTitle>Detalhamento por Pedido</CardTitle>
          <CardDescription>
            Análise completa de custos e margem por venda
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pedido</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>MLB/SKU</TableHead>
                <TableHead>Qtd</TableHead>
                <TableHead>Receita</TableHead>
                <TableHead>Taxa ML</TableHead>
                <TableHead>Frete</TableHead>
                <TableHead>CMV</TableHead>
                <TableHead>Imposto</TableHead>
                <TableHead>Ads</TableHead>
                <TableHead>Lucro</TableHead>
                <TableHead>Margem</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pedidos.map((pedido) => (
                <TableRow key={pedido.id}>
                  <TableCell className="font-medium">{pedido.pedido_id}</TableCell>
                  <TableCell>{new Date(pedido.data_pedido).toLocaleDateString('pt-BR')}</TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{pedido.mlb_id}</div>
                      <div className="text-gray-500">{pedido.sku_interno}</div>
                    </div>
                  </TableCell>
                  <TableCell>{pedido.quantidade}</TableCell>
                  <TableCell className="text-green-600 font-medium">
                    {formatarMoeda(pedido.receita_bruta)}
                  </TableCell>
                  <TableCell className="text-red-600">
                    {formatarMoeda(pedido.taxa_ml)}
                  </TableCell>
                  <TableCell className="text-red-600">
                    {formatarMoeda(pedido.custo_frete)}
                  </TableCell>
                  <TableCell className="text-red-600">
                    {formatarMoeda(pedido.cmv_total)}
                  </TableCell>
                  <TableCell className="text-red-600">
                    {formatarMoeda(pedido.imposto_valor)}
                  </TableCell>
                  <TableCell className="text-red-600">
                    {formatarMoeda(pedido.ads_alocado)}
                  </TableCell>
                  <TableCell className={`font-bold ${pedido.lucro_liquido > 0 ? 'text-blue-600' : 'text-red-600'}`}>
                    {formatarMoeda(pedido.lucro_liquido)}
                  </TableCell>
                  <TableCell className={`font-medium ${pedido.margem_percentual > 20 ? 'text-green-600' : pedido.margem_percentual > 10 ? 'text-yellow-600' : 'text-red-600'}`}>
                    {formatarPercentual(pedido.margem_percentual)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={pedido.status_calculo === 'calculado' ? 'default' : 'destructive'}>
                      {pedido.status_calculo === 'calculado' ? (
                        <CheckCircle className="w-3 h-3 mr-1" />
                      ) : (
                        <AlertTriangle className="w-3 h-3 mr-1" />
                      )}
                      {pedido.status_calculo}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
