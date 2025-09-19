import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function POST() {
  try {
    const cookieStore = await cookies()
    const blingToken = cookieStore.get('bling_access_token')?.value

    if (!blingToken) {
      return NextResponse.json({
        success: false,
        error: 'Token de acesso não encontrado'
      })
    }

    console.log('🔄 Iniciando sincronização inicial do Bling...')

    // Sincronização inicial completa dos últimos 12 meses
    const endDate = new Date()
    const startDate = new Date()
    startDate.setMonth(startDate.getMonth() - 12)

    const syncResults = {
      products: 0,
      orders: 0,
      customers: 0,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      errors: []
    }

    try {
      // 1. Sincronizar todos os produtos
      console.log('📦 Sincronizando produtos...')
      let page = 1
      let hasMoreProducts = true

      while (hasMoreProducts) {
        const productsResponse = await fetch(
          `https://www.bling.com.br/Api/v3/produtos?limite=100&pagina=${page}`,
          {
            headers: {
              'Authorization': `Bearer ${blingToken}`,
              'Content-Type': 'application/json'
            }
          }
        )

        if (productsResponse.ok) {
          const productsData = await productsResponse.json()
          const products = productsData.data || []
          
          syncResults.products += products.length
          
          // TODO: Salvar produtos no banco de dados
          console.log(`📦 Página ${page}: ${products.length} produtos`)
          
          hasMoreProducts = products.length === 100
          page++
          
          // Rate limiting
          await new Promise(resolve => setTimeout(resolve, 500))
        } else {
          syncResults.errors.push(`Erro ao sincronizar produtos (página ${page})`)
          hasMoreProducts = false
        }
      }

    } catch (error) {
      syncResults.errors.push('Erro na sincronização de produtos')
      console.error('Erro produtos:', error)
    }

    try {
      // 2. Sincronizar pedidos dos últimos 12 meses
      console.log('🛒 Sincronizando pedidos dos últimos 12 meses...')
      let page = 1
      let hasMoreOrders = true

      const dateFilter = `dataInicial=${startDate.toISOString().split('T')[0]}&dataFinal=${endDate.toISOString().split('T')[0]}`

      while (hasMoreOrders) {
        const ordersResponse = await fetch(
          `https://www.bling.com.br/Api/v3/pedidos/vendas?limite=100&pagina=${page}&${dateFilter}`,
          {
            headers: {
              'Authorization': `Bearer ${blingToken}`,
              'Content-Type': 'application/json'
            }
          }
        )

        if (ordersResponse.ok) {
          const ordersData = await ordersResponse.json()
          const orders = ordersData.data || []
          
          syncResults.orders += orders.length
          
          // TODO: Salvar pedidos no banco de dados
          console.log(`🛒 Página ${page}: ${orders.length} pedidos`)
          
          hasMoreOrders = orders.length === 100
          page++
          
          // Rate limiting
          await new Promise(resolve => setTimeout(resolve, 500))
        } else {
          syncResults.errors.push(`Erro ao sincronizar pedidos (página ${page})`)
          hasMoreOrders = false
        }
      }

    } catch (error) {
      syncResults.errors.push('Erro na sincronização de pedidos')
      console.error('Erro pedidos:', error)
    }

    try {
      // 3. Sincronizar clientes
      console.log('👥 Sincronizando clientes...')
      let page = 1
      let hasMoreCustomers = true

      while (hasMoreCustomers) {
        const customersResponse = await fetch(
          `https://www.bling.com.br/Api/v3/contatos?limite=100&pagina=${page}`,
          {
            headers: {
              'Authorization': `Bearer ${blingToken}`,
              'Content-Type': 'application/json'
            }
          }
        )

        if (customersResponse.ok) {
          const customersData = await customersResponse.json()
          const customers = customersData.data || []
          
          syncResults.customers += customers.length
          
          // TODO: Salvar clientes no banco de dados
          console.log(`👥 Página ${page}: ${customers.length} clientes`)
          
          hasMoreCustomers = customers.length === 100
          page++
          
          // Rate limiting
          await new Promise(resolve => setTimeout(resolve, 500))
        } else {
          syncResults.errors.push(`Erro ao sincronizar clientes (página ${page})`)
          hasMoreCustomers = false
        }
      }

    } catch (error) {
      syncResults.errors.push('Erro na sincronização de clientes')
      console.error('Erro clientes:', error)
    }

    console.log('✅ Sincronização inicial concluída:', syncResults)

    return NextResponse.json({
      success: true,
      message: 'Sincronização inicial concluída',
      results: syncResults
    })

  } catch (error) {
    console.error('Erro na sincronização inicial Bling:', error)
    return NextResponse.json({
      success: false,
      error: 'Erro interno do servidor'
    })
  }
}
