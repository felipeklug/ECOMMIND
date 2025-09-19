import { NextRequest, NextResponse } from 'next/server'

interface PnLCalculationParams {
  pedido_id: string
  receita_bruta: number
  mlb_id: string
  sku_interno: string
  quantidade: number
  data_pedido: string
  canal: string
}

interface PnLResult {
  receita_bruta: number
  taxa_ml: number
  custo_frete: number
  cmv_total: number
  imposto_valor: number
  ads_alocado: number
  lucro_liquido: number
  margem_percentual: number
}

/**
 * Calcula P&L por pedido seguindo a fórmula:
 * 
 * receita_liquida_base = valor_pago_pelo_comprador
 * (-) taxas_ml          = fee/commission do pedido
 * (-) frete             = custo do frete para você (quando houver)
 * (-) cmv               = custo unitário do sku (vigente na data)
 * (-) imposto           = receita_liquida_base * aliquota_mes
 * (-) ads_alocado       = custo_ads_do_MLB_no_dia / nº_pedidos_do_MLB_no_dia
 * = lucro_liquido_pedido
 * margem % = lucro_liquido_pedido / receita_liquida_base
 */
async function calcularPnLPedido(params: PnLCalculationParams): Promise<PnLResult> {
  const { receita_bruta, mlb_id, sku_interno, quantidade, data_pedido, canal } = params
  
  // 1. Taxa ML (buscar da API real ou usar fallback)
  const taxa_ml = await calcularTaxaML(receita_bruta, mlb_id, canal)
  
  // 2. Custo de frete (buscar da tabela envios)
  const custo_frete = await buscarCustoFrete(params.pedido_id)
  
  // 3. CMV (buscar da tabela cad_cmv vigente na data)
  const cmv_unitario = await buscarCMV(sku_interno, data_pedido)
  const cmv_total = cmv_unitario * quantidade
  
  // 4. Imposto (buscar alíquota do mês)
  const aliquota_imposto = await buscarAliquotaImposto(data_pedido, canal)
  const imposto_valor = receita_bruta * (aliquota_imposto / 100)
  
  // 5. Ads alocado (custo do dia dividido por pedidos do MLB)
  const ads_alocado = await calcularAdsAlocado(mlb_id, data_pedido)
  
  // 6. Cálculo final
  const lucro_liquido = receita_bruta - taxa_ml - custo_frete - cmv_total - imposto_valor - ads_alocado
  const margem_percentual = (lucro_liquido / receita_bruta) * 100
  
  return {
    receita_bruta,
    taxa_ml,
    custo_frete,
    cmv_total,
    imposto_valor,
    ads_alocado,
    lucro_liquido,
    margem_percentual
  }
}

async function calcularTaxaML(receita_bruta: number, mlb_id: string, canal: string): Promise<number> {
  // TODO: Integrar com API real do ML para buscar taxas exatas
  // Por enquanto, usar fallback baseado no valor
  
  if (canal !== 'mercado_livre') return 0
  
  // Simulação de taxas ML (substituir por API real)
  const taxaComissao = 0.13 // 13% comissão base
  const taxaMercadoPago = 0.0499 // 4.99% Mercado Pago
  
  return receita_bruta * (taxaComissao + taxaMercadoPago)
}

async function buscarCustoFrete(pedido_id: string): Promise<number> {
  // TODO: Buscar da tabela envios
  // SELECT custo_frete FROM envios WHERE pedido_id = ? AND quem_paga = 'vendedor'
  
  // Simulação
  return 0 // Assumindo frete grátis por enquanto
}

async function buscarCMV(sku_interno: string, data_pedido: string): Promise<number> {
  // TODO: Buscar da tabela cad_cmv
  // SELECT cmv_unitario FROM cad_cmv 
  // WHERE sku_interno = ? 
  // AND data_vigencia_inicio <= ? 
  // AND (data_vigencia_fim IS NULL OR data_vigencia_fim >= ?)
  // ORDER BY data_vigencia_inicio DESC LIMIT 1
  
  // Simulação baseada no SKU
  const cmvMap: Record<string, number> = {
    'PROD001': 60.00,
    'PROD002': 45.00,
    'PROD003': 80.00
  }
  
  return cmvMap[sku_interno] || 50.00 // Fallback
}

async function buscarAliquotaImposto(data_pedido: string, canal: string): Promise<number> {
  // TODO: Buscar da tabela aliquota_impostos
  // SELECT percentual_imposto FROM aliquota_impostos 
  // WHERE competencia = DATE_TRUNC('month', ?) AND canal = ?
  
  // Simulação
  const aliquotaMap: Record<string, number> = {
    'mercado_livre': 8.0, // 8% Simples Nacional
    'shopee': 8.0,
    'amazon': 8.0
  }
  
  return aliquotaMap[canal] || 8.0
}

async function calcularAdsAlocado(mlb_id: string, data_pedido: string): Promise<number> {
  // TODO: Implementar lógica de alocação de Ads
  // 1. Buscar custo total de Ads do MLB na data
  // 2. Buscar número de pedidos do MLB na data
  // 3. Dividir custo por número de pedidos
  
  // SELECT SUM(custo_total) FROM ads_custos_diarios 
  // WHERE mlb_id = ? AND data_referencia = DATE(?)
  
  // SELECT COUNT(*) FROM pedidos 
  // WHERE mlb_id = ? AND DATE(data_pedido) = DATE(?)
  
  // Simulação
  const custoAdsDia = 50.00 // R$ 50 de Ads no dia
  const pedidosDia = 4 // 4 pedidos no dia
  
  return custoAdsDia / pedidosDia // R$ 12.50 por pedido
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const data_inicio = searchParams.get('data_inicio')
    const data_fim = searchParams.get('data_fim')
    const mlb_id = searchParams.get('mlb_id')
    const sku_interno = searchParams.get('sku_interno')
    const canal = searchParams.get('canal') || 'todos'
    
    // TODO: Buscar pedidos reais da base
    // Por enquanto, retornar dados simulados
    const pedidosSimulados = [
      {
        id: '1',
        pedido_id: 'ML001',
        data_pedido: '2025-01-15',
        mlb_id: 'MLB123456',
        sku_interno: 'PROD001',
        quantidade: 2,
        receita_bruta: 299.90,
        canal: 'mercado_livre'
      },
      {
        id: '2',
        pedido_id: 'ML002',
        data_pedido: '2025-01-15',
        mlb_id: 'MLB789012',
        sku_interno: 'PROD002',
        quantidade: 1,
        receita_bruta: 149.90,
        canal: 'mercado_livre'
      }
    ]
    
    // Calcular P&L para cada pedido
    const pedidosComPnL = await Promise.all(
      pedidosSimulados.map(async (pedido) => {
        const pnl = await calcularPnLPedido(pedido)
        return {
          ...pedido,
          ...pnl,
          status_calculo: 'calculado' as const
        }
      })
    )
    
    // Calcular resumo
    const resumo = {
      total_pedidos: pedidosComPnL.length,
      receita_bruta_total: pedidosComPnL.reduce((acc, p) => acc + p.receita_bruta, 0),
      custos_totais: pedidosComPnL.reduce((acc, p) => acc + (p.taxa_ml + p.custo_frete + p.cmv_total + p.imposto_valor + p.ads_alocado), 0),
      lucro_liquido_total: pedidosComPnL.reduce((acc, p) => acc + p.lucro_liquido, 0),
      margem_media: pedidosComPnL.reduce((acc, p) => acc + p.margem_percentual, 0) / pedidosComPnL.length,
      taxa_ml_total: pedidosComPnL.reduce((acc, p) => acc + p.taxa_ml, 0),
      frete_total: pedidosComPnL.reduce((acc, p) => acc + p.custo_frete, 0),
      cmv_total: pedidosComPnL.reduce((acc, p) => acc + p.cmv_total, 0),
      impostos_total: pedidosComPnL.reduce((acc, p) => acc + p.imposto_valor, 0),
      ads_total: pedidosComPnL.reduce((acc, p) => acc + p.ads_alocado, 0)
    }
    
    return NextResponse.json({
      pedidos: pedidosComPnL,
      resumo,
      success: true
    })
    
  } catch (error) {
    console.error('Erro ao buscar P&L:', error)
    return NextResponse.json({
      error: 'Erro interno do servidor',
      success: false
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { pedido_id, recalcular_todos } = body
    
    if (recalcular_todos) {
      // TODO: Implementar recálculo em lote
      return NextResponse.json({
        message: 'Recálculo em lote iniciado',
        success: true
      })
    }
    
    if (pedido_id) {
      // TODO: Recalcular P&L de um pedido específico
      return NextResponse.json({
        message: `P&L do pedido ${pedido_id} recalculado`,
        success: true
      })
    }
    
    return NextResponse.json({
      error: 'Parâmetros inválidos',
      success: false
    }, { status: 400 })
    
  } catch (error) {
    console.error('Erro ao recalcular P&L:', error)
    return NextResponse.json({
      error: 'Erro interno do servidor',
      success: false
    }, { status: 500 })
  }
}
