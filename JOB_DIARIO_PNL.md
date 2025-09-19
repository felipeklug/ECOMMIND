# JOB DIÁRIO P&L - PSEUDOCÓDIGO COMPLETO

## 📋 VISÃO GERAL

Job automático que roda diariamente para:
1. Importar pedidos/ads/envios/visitas do Mercado Livre
2. Calcular P&L por pedido
3. Atualizar DRE mensal
4. Gerar alertas de margem

## 🔄 FLUXO PRINCIPAL

```typescript
// Job principal - executa diariamente às 06:00
async function jobDiarioPnL() {
  const dataOntem = new Date()
  dataOntem.setDate(dataOntem.getDate() - 1)
  
  try {
    console.log(`[${new Date().toISOString()}] Iniciando job diário P&L para ${dataOntem.toDateString()}`)
    
    // 1. Importar dados do Mercado Livre
    await importarPedidosML(dataOntem)
    await importarEnviosML(dataOntem)
    await importarAdsML(dataOntem)
    await importarVisitasML(dataOntem)
    
    // 2. Calcular P&L por pedido
    await calcularPnLPedidos(dataOntem)
    
    // 3. Atualizar DRE mensal
    await atualizarDREMensal(dataOntem)
    
    // 4. Gerar alertas
    await gerarAlertas(dataOntem)
    
    console.log(`[${new Date().toISOString()}] Job diário P&L concluído com sucesso`)
    
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Erro no job diário P&L:`, error)
    await enviarAlertaErro(error)
  }
}
```

## 📥 IMPORTAÇÃO DE DADOS

### 1. Importar Pedidos do ML

```typescript
async function importarPedidosML(data: Date) {
  const dataStr = data.toISOString().split('T')[0]
  
  try {
    // Buscar pedidos da API do ML
    const response = await fetch(`https://api.mercadolibre.com/orders/search?seller=${USER_ID}&order.date_created.from=${dataStr}T00:00:00.000Z&order.date_created.to=${dataStr}T23:59:59.999Z`, {
      headers: {
        'Authorization': `Bearer ${ML_ACCESS_TOKEN}`
      }
    })
    
    const ordersData = await response.json()
    
    for (const order of ordersData.results) {
      for (const item of order.order_items) {
        // Inserir/atualizar pedido na base
        await upsertPedido({
          pedido_id: order.id.toString(),
          data_pedido: new Date(order.date_created),
          data_pagamento: order.payments?.[0]?.date_created ? new Date(order.payments[0].date_created) : null,
          status: order.status,
          mlb_id: item.item.id,
          sku_interno: await buscarSkuPorMLB(item.item.id),
          quantidade: item.quantity,
          preco_unitario: item.unit_price,
          valor_total: item.full_unit_price * item.quantity,
          valor_pago: order.total_amount,
          comprador_id: order.buyer.id.toString(),
          comprador_nickname: order.buyer.nickname,
          canal: 'mercado_livre'
        })
      }
    }
    
    console.log(`Importados ${ordersData.results.length} pedidos do ML para ${dataStr}`)
    
  } catch (error) {
    console.error('Erro ao importar pedidos ML:', error)
    throw error
  }
}
```

### 2. Importar Envios/Frete

```typescript
async function importarEnviosML(data: Date) {
  const dataStr = data.toISOString().split('T')[0]
  
  try {
    // Buscar envios da API do ML
    const response = await fetch(`https://api.mercadolibre.com/shipments/search?seller_id=${USER_ID}&date_created.from=${dataStr}T00:00:00.000Z&date_created.to=${dataStr}T23:59:59.999Z`, {
      headers: {
        'Authorization': `Bearer ${ML_ACCESS_TOKEN}`
      }
    })
    
    const shipmentsData = await response.json()
    
    for (const shipment of shipmentsData.results) {
      await upsertEnvio({
        pedido_id: shipment.order_id.toString(),
        envio_id: shipment.id.toString(),
        tipo_envio: shipment.mode,
        custo_frete: shipment.cost || 0,
        quem_paga: shipment.cost > 0 ? 'vendedor' : 'comprador',
        status_envio: shipment.status,
        data_envio: shipment.date_created ? new Date(shipment.date_created) : null,
        data_entrega: shipment.date_delivered ? new Date(shipment.date_delivered) : null
      })
    }
    
    console.log(`Importados ${shipmentsData.results.length} envios do ML para ${dataStr}`)
    
  } catch (error) {
    console.error('Erro ao importar envios ML:', error)
    throw error
  }
}
```

### 3. Importar Custos de Ads

```typescript
async function importarAdsML(data: Date) {
  const dataStr = data.toISOString().split('T')[0]
  
  try {
    // Buscar campanhas ativas
    const campaignsResponse = await fetch(`https://api.mercadolibre.com/advertising/campaigns?status=active`, {
      headers: {
        'Authorization': `Bearer ${ML_ACCESS_TOKEN}`
      }
    })
    
    const campaigns = await campaignsResponse.json()
    
    for (const campaign of campaigns.results) {
      // Buscar relatório de custos por campanha
      const reportResponse = await fetch(`https://api.mercadolibre.com/advertising/reports?campaign_id=${campaign.id}&date_from=${dataStr}&date_to=${dataStr}`, {
        headers: {
          'Authorization': `Bearer ${ML_ACCESS_TOKEN}`
        }
      })
      
      const reportData = await reportResponse.json()
      
      for (const item of reportData.results) {
        await upsertAdsCusto({
          data_referencia: new Date(dataStr),
          mlb_id: item.item_id,
          campanha_id: campaign.id,
          custo_total: item.cost || 0,
          cliques: item.clicks || 0,
          impressoes: item.impressions || 0,
          conversoes: item.conversions || 0,
          canal: 'mercado_livre'
        })
      }
    }
    
    console.log(`Importados custos de Ads do ML para ${dataStr}`)
    
  } catch (error) {
    console.error('Erro ao importar Ads ML:', error)
    // Não falhar o job por erro de Ads
    console.warn('Continuando sem dados de Ads')
  }
}
```

### 4. Importar Visitas

```typescript
async function importarVisitasML(data: Date) {
  const dataStr = data.toISOString().split('T')[0]
  
  try {
    // Buscar todos os MLBs ativos
    const mlbsAtivos = await buscarMLBsAtivos()
    
    for (const mlb of mlbsAtivos) {
      try {
        const response = await fetch(`https://api.mercadolibre.com/items/${mlb.mlb_id}/visits?date_from=${dataStr}&date_to=${dataStr}`, {
          headers: {
            'Authorization': `Bearer ${ML_ACCESS_TOKEN}`
          }
        })
        
        const visitsData = await response.json()
        
        await upsertVisitas({
          data_referencia: new Date(dataStr),
          mlb_id: mlb.mlb_id,
          total_visitas: visitsData.total_visits || 0,
          visitas_unicas: visitsData.unique_visits || 0,
          origem: 'api'
        })
        
      } catch (error) {
        // Visitas podem não estar disponíveis para todos os itens
        console.warn(`Visitas não disponíveis para ${mlb.mlb_id}`)
      }
    }
    
    console.log(`Importadas visitas do ML para ${dataStr}`)
    
  } catch (error) {
    console.error('Erro ao importar visitas ML:', error)
    // Não falhar o job por erro de visitas
    console.warn('Continuando sem dados de visitas')
  }
}
```

## 🧮 CÁLCULO P&L POR PEDIDO

```typescript
async function calcularPnLPedidos(data: Date) {
  const dataStr = data.toISOString().split('T')[0]
  
  try {
    // Buscar pedidos do dia que ainda não foram calculados
    const pedidosPendentes = await buscarPedidosPendentesCalculo(dataStr)
    
    for (const pedido of pedidosPendentes) {
      try {
        const pnl = await calcularPnLPedido({
          pedido_id: pedido.pedido_id,
          receita_bruta: pedido.valor_pago,
          mlb_id: pedido.mlb_id,
          sku_interno: pedido.sku_interno,
          quantidade: pedido.quantidade,
          data_pedido: pedido.data_pedido,
          canal: pedido.canal
        })
        
        // Salvar P&L calculado
        await upsertPnLPedido({
          pedido_id: pedido.pedido_id,
          data_calculo: new Date(dataStr),
          ...pnl,
          mlb_id: pedido.mlb_id,
          sku_interno: pedido.sku_interno,
          quantidade: pedido.quantidade,
          canal: pedido.canal
        })
        
      } catch (error) {
        console.error(`Erro ao calcular P&L do pedido ${pedido.pedido_id}:`, error)
        // Marcar como erro para retry
        await marcarPedidoErroCalculo(pedido.pedido_id, error.message)
      }
    }
    
    console.log(`Calculado P&L para ${pedidosPendentes.length} pedidos de ${dataStr}`)
    
  } catch (error) {
    console.error('Erro ao calcular P&L dos pedidos:', error)
    throw error
  }
}
```

## 📊 ATUALIZAÇÃO DRE MENSAL

```typescript
async function atualizarDREMensal(data: Date) {
  const competencia = new Date(data.getFullYear(), data.getMonth(), 1)
  
  try {
    // Buscar todos os canais ativos
    const canais = ['mercado_livre', 'shopee', 'amazon']
    
    for (const canal of canais) {
      // Agregar dados do mês até a data atual
      const dadosAgregados = await agregarDadosMes(competencia, canal)
      
      await upsertDREMensal({
        competencia,
        canal,
        receita_bruta: dadosAgregados.receita_bruta,
        devolucoes: dadosAgregados.devolucoes,
        receita_liquida: dadosAgregados.receita_bruta - dadosAgregados.devolucoes,
        impostos: dadosAgregados.impostos,
        comissao_ml: dadosAgregados.comissao_ml,
        frete: dadosAgregados.frete,
        cmv: dadosAgregados.cmv,
        ads: dadosAgregados.ads,
        resultado_operacional: dadosAgregados.resultado_operacional,
        margem_operacional: (dadosAgregados.resultado_operacional / dadosAgregados.receita_liquida) * 100,
        total_pedidos: dadosAgregados.total_pedidos,
        total_itens: dadosAgregados.total_itens
      })
    }
    
    console.log(`DRE mensal atualizada para ${competencia.toISOString().substring(0, 7)}`)
    
  } catch (error) {
    console.error('Erro ao atualizar DRE mensal:', error)
    throw error
  }
}
```

## 🚨 GERAÇÃO DE ALERTAS

```typescript
async function gerarAlertas(data: Date) {
  try {
    // 1. Alertas de margem baixa
    const pedidosMargemBaixa = await buscarPedidosMargemBaixa(data, 10) // < 10%
    
    if (pedidosMargemBaixa.length > 0) {
      await enviarAlerta({
        tipo: 'margem_baixa',
        titulo: `${pedidosMargemBaixa.length} pedidos com margem baixa`,
        descricao: `Pedidos com margem abaixo de 10% detectados em ${data.toDateString()}`,
        dados: pedidosMargemBaixa
      })
    }
    
    // 2. Alertas de produtos sem CMV cadastrado
    const produtosSemCMV = await buscarProdutosSemCMV(data)
    
    if (produtosSemCMV.length > 0) {
      await enviarAlerta({
        tipo: 'cmv_faltante',
        titulo: `${produtosSemCMV.length} produtos sem CMV`,
        descricao: 'Produtos vendidos sem CMV cadastrado - P&L pode estar incorreto',
        dados: produtosSemCMV
      })
    }
    
    // 3. Alertas de performance vs meta
    const performanceMes = await calcularPerformanceMes(data)
    
    if (performanceMes.margem_atual < performanceMes.meta_margem * 0.9) {
      await enviarAlerta({
        tipo: 'performance_baixa',
        titulo: 'Margem abaixo da meta',
        descricao: `Margem atual: ${performanceMes.margem_atual.toFixed(1)}% | Meta: ${performanceMes.meta_margem}%`,
        dados: performanceMes
      })
    }
    
    console.log('Alertas gerados com sucesso')
    
  } catch (error) {
    console.error('Erro ao gerar alertas:', error)
    // Não falhar o job por erro de alertas
  }
}
```

## ⚙️ CONFIGURAÇÃO DO CRON JOB

```typescript
// Usando node-cron para agendar o job
import cron from 'node-cron'

// Executar diariamente às 06:00
cron.schedule('0 6 * * *', async () => {
  await jobDiarioPnL()
}, {
  timezone: 'America/Sao_Paulo'
})

// Executar recálculo mensal no dia 1 às 07:00
cron.schedule('0 7 1 * *', async () => {
  await recalcularMesCompleto()
}, {
  timezone: 'America/Sao_Paulo'
})
```

## 🔄 RETRY E RECUPERAÇÃO

```typescript
async function executarComRetry<T>(
  operacao: () => Promise<T>,
  maxTentativas: number = 3,
  delayMs: number = 1000
): Promise<T> {
  for (let tentativa = 1; tentativa <= maxTentativas; tentativa++) {
    try {
      return await operacao()
    } catch (error) {
      if (tentativa === maxTentativas) {
        throw error
      }
      
      console.warn(`Tentativa ${tentativa} falhou, tentando novamente em ${delayMs}ms...`)
      await new Promise(resolve => setTimeout(resolve, delayMs))
      delayMs *= 2 // Backoff exponencial
    }
  }
  
  throw new Error('Todas as tentativas falharam')
}
```

## 📝 LOGS E MONITORAMENTO

```typescript
interface LogEntry {
  timestamp: Date
  level: 'info' | 'warn' | 'error'
  message: string
  data?: any
}

async function log(entry: LogEntry) {
  // Salvar no banco para auditoria
  await salvarLog(entry)
  
  // Enviar para serviço de monitoramento (ex: Sentry)
  if (entry.level === 'error') {
    await enviarParaMonitoramento(entry)
  }
}
```

Este job garante que todos os dados financeiros sejam processados automaticamente, mantendo o P&L sempre atualizado e gerando alertas proativos para problemas de margem.
