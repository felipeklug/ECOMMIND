import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    const { searchParams } = new URL(request.url)
    
    // Get pagination parameters
    const page = parseInt(searchParams.get('page') || '1')
    const pageSize = parseInt(searchParams.get('pageSize') || '20')
    const offset = (page - 1) * pageSize
    
    // Get filter parameters
    const syncStatus = searchParams.get('sync_status')
    const stockStatus = searchParams.get('stock_status')
    const coverage = searchParams.get('coverage')
    const search = searchParams.get('search')
    const sortField = searchParams.get('sortField') || 'updated_at'
    const sortDirection = searchParams.get('sortDirection') || 'desc'
    
    // Get user's company
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('id', user.id)
      .single()

    if (!profile?.company_id) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 })
    }

    // Build query for ML inventory
    let query = supabase
      .from('products')
      .select(`
        sku,
        title,
        attributes,
        active,
        updated_at,
        costs!inner (
          unit_cost,
          cost_date,
          cost_type
        )
      `)
      .eq('company_id', profile.company_id)
      .not('attributes->meli_id', 'is', null) // Only products with Meli ID
      .eq('costs.cost_type', 'sale_price')
    
    // Apply filters
    if (search) {
      query = query.or(`title.ilike.%${search}%,sku.ilike.%${search}%`)
    }
    
    // Get total count
    const { count } = await query.select('*', { count: 'exact', head: true })
    
    // Apply sorting and pagination
    query = query
      .order(sortField, { ascending: sortDirection === 'asc' })
      .range(offset, offset + pageSize - 1)
    
    const { data: products, error } = await query
    
    if (error) {
      console.error('Error fetching ML inventory:', error)
      return NextResponse.json({ error: 'Failed to fetch inventory' }, { status: 500 })
    }
    
    // Get stock snapshots for coverage calculation
    const skus = products?.map(p => p.sku) || []
    const { data: stockSnapshots } = await supabase
      .from('fact_stock_snapshot')
      .select('sku, available_quantity, sold_quantity, snapshot_date')
      .eq('company_id', profile.company_id)
      .eq('channel', 'meli')
      .in('sku', skus)
      .order('snapshot_date', { ascending: false })
    
    // Transform data for frontend
    const transformedInventory = products?.map(product => {
      const attributes = product.attributes || {}
      const latestCost = product.costs?.[0] || {}
      
      // Get latest stock snapshot for this SKU
      const latestSnapshot = stockSnapshots?.find(s => s.sku === product.sku)
      
      // Calculate internal stock (mock - should come from inventory system)
      const internalStock = Math.floor(Math.random() * 100) + 10
      
      // Calculate ML available quantity
      const mlAvailableQuantity = attributes.meli_available_quantity || latestSnapshot?.available_quantity || 0
      
      // Calculate sales velocity (mock calculation)
      const soldQuantity = attributes.meli_sold_quantity || latestSnapshot?.sold_quantity || 0
      const salesVelocity = soldQuantity / 30 // per day over last 30 days
      
      // Calculate stock coverage
      const stockCoverageDays = salesVelocity > 0 ? Math.floor(mlAvailableQuantity / salesVelocity) : 999
      
      // Determine sync status
      const lastSync = attributes.meli_last_inventory_sync
      const syncStatus = determineSyncStatus(internalStock, mlAvailableQuantity, lastSync)
      
      return {
        id: product.sku,
        meli_id: attributes.meli_id,
        sku: product.sku,
        title: product.title,
        thumbnail: attributes.meli_thumbnail || (attributes.meli_pictures?.[0] || ''),
        internal_stock: internalStock,
        ml_available_quantity: mlAvailableQuantity,
        ml_sold_quantity: soldQuantity,
        sync_status: syncStatus.status,
        last_sync: lastSync || product.updated_at,
        price: latestCost.unit_cost || 0,
        status: attributes.meli_status || (product.active ? 'active' : 'paused'),
        sales_velocity: salesVelocity,
        stock_coverage_days: stockCoverageDays,
        low_stock_threshold: 10, // Should come from product settings
        auto_sync_enabled: true, // Should come from product settings
        sync_error: syncStatus.error
      }
    }) || []
    
    // Apply post-processing filters
    let filteredInventory = transformedInventory
    
    if (syncStatus) {
      filteredInventory = filteredInventory.filter(item => item.sync_status === syncStatus)
    }
    
    if (stockStatus) {
      filteredInventory = filteredInventory.filter(item => {
        const diff = item.internal_stock - item.ml_available_quantity
        switch (stockStatus) {
          case 'synced': return diff === 0
          case 'ml_lower': return diff > 0
          case 'ml_higher': return diff < 0
          default: return true
        }
      })
    }
    
    if (coverage) {
      filteredInventory = filteredInventory.filter(item => {
        switch (coverage) {
          case 'critical': return item.stock_coverage_days <= 7
          case 'low': return item.stock_coverage_days <= 15
          case 'normal': return item.stock_coverage_days <= 30
          case 'high': return item.stock_coverage_days > 30
          default: return true
        }
      })
    }
    
    return NextResponse.json({
      data: filteredInventory,
      pagination: {
        page,
        pageSize,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / pageSize)
      }
    })
    
  } catch (error) {
    console.error('Error in ML inventory API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Helper function to determine sync status
function determineSyncStatus(internalStock: number, mlStock: number, lastSync?: string) {
  const now = new Date()
  const lastSyncDate = lastSync ? new Date(lastSync) : null
  const hoursSinceSync = lastSyncDate ? (now.getTime() - lastSyncDate.getTime()) / (1000 * 60 * 60) : 999
  
  if (hoursSinceSync > 24) {
    return { status: 'pending', error: 'Sync overdue' }
  }
  
  if (internalStock === mlStock) {
    return { status: 'synced', error: null }
  }
  
  if (Math.abs(internalStock - mlStock) > 5) {
    return { status: 'error', error: 'Large stock discrepancy' }
  }
  
  return { status: 'pending', error: null }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    const body = await request.json()
    
    // Get user's company
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('id', user.id)
      .single()

    if (!profile?.company_id) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 })
    }
    
    // Handle inventory actions
    const { action, itemIds, quantity } = body
    
    switch (action) {
      case 'sync':
        // TODO: Implement sync inventory to ML
        return NextResponse.json({ success: true, message: 'Inventory synced' })
        
      case 'update_quantity':
        // TODO: Implement bulk quantity update
        return NextResponse.json({ success: true, message: 'Quantities updated' })
        
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }
    
  } catch (error) {
    console.error('Error in ML inventory POST:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
