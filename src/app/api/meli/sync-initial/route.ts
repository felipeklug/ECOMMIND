/**
 * Sincronização Inicial ML - Últimos 12 meses
 * Puxa todos os dados históricos quando uma nova integração é criada
 */

import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { createMercadoLivreClient, getMercadoLivreConfig } from '@/lib/integrations/mercado-livre/client'
import { decrypt } from '@/lib/crypto'

export async function POST(request: NextRequest) {
  try {
    const { companyId, accessToken, refreshToken, userId } = await request.json()

    if (!companyId || !accessToken) {
      return NextResponse.json({ error: 'Required parameters missing' }, { status: 400 })
    }

    // Criar cliente ML
    const mlConfig = {
      ...getMercadoLivreConfig(),
      accessToken,
      refreshToken,
      userId
    }
    const mlClient = createMercadoLivreClient(mlConfig)

    // Calcular período dos últimos 12 meses
    const endDate = new Date()
    const startDate = new Date()
    startDate.setMonth(startDate.getMonth() - 12)

    const dateFrom = startDate.toISOString().split('T')[0]
    const dateTo = endDate.toISOString().split('T')[0]

    console.log(`🔄 Iniciando sincronização inicial para ${companyId} - Período: ${dateFrom} a ${dateTo}`)

    // Iniciar sincronização em background (simulada por enquanto)
    syncHistoricalDataMock(companyId, mlClient, dateFrom, dateTo)
      .catch(error => {
        console.error('Erro na sincronização em background:', error)
      })

    return NextResponse.json({
      success: true,
      message: 'Sincronização inicial iniciada',
      period: { from: dateFrom, to: dateTo }
    })

  } catch (error) {
    console.error('Erro na sincronização inicial:', error)
    return NextResponse.json({ 
      error: 'Failed to start initial sync' 
    }, { status: 500 })
  }
}

/**
 * Função de sincronização em background (simulada)
 */
async function syncHistoricalDataMock(
  companyId: string,
  mlClient: any,
  dateFrom: string,
  dateTo: string
) {
  try {
    console.log(`📊 Sincronizando dados históricos para ${companyId}...`)

    // 1. Testar conexão com ML API
    const userInfo = await mlClient.getUserInfo()
    console.log(`✅ Conectado como: ${userInfo.nickname}`)

    // 2. Buscar alguns produtos para teste
    const items = await mlClient.getSellerItems(0, 10)
    console.log(`✅ Encontrados ${items.results?.length || 0} produtos`)

    // 3. Buscar alguns pedidos para teste
    const orders = await mlClient.getSellerOrdersDetailed({
      dateFrom,
      dateTo,
      offset: 0,
      limit: 10
    })
    console.log(`✅ Encontrados ${orders.results?.length || 0} pedidos`)

    // Simular tempo de processamento
    await new Promise(resolve => setTimeout(resolve, 2000))

    console.log(`✅ Sincronização inicial completa para ${companyId}`)

  } catch (error) {
    console.error(`❌ Erro na sincronização para ${companyId}:`, error)
  }
}

// Funções de sincronização removidas temporariamente
// Serão implementadas quando o banco de dados estiver configurado
