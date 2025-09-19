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
    const status = searchParams.get('status')
    const listingType = searchParams.get('listing_type')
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

    // Build query for ML products
    let query = supabase
      .from('products')
      .select(`
        sku,
        title,
        description,
        category,
        active,
        attributes,
        created_dt,
        updated_at
      `)
      .eq('company_id', profile.company_id)
      .not('attributes->meli_id', 'is', null) // Only products with Meli ID
    
    // Apply filters
    if (status) {
      if (status === 'active') {
        query = query.eq('active', true)
        query = query.eq('attributes->meli_status', 'active')
      } else if (status === 'paused') {
        query = query.eq('attributes->meli_status', 'paused')
      } else if (status === 'closed') {
        query = query.eq('attributes->meli_status', 'closed')
      } else if (status === 'under_review') {
        query = query.eq('attributes->meli_status', 'under_review')
      }
    }
    
    if (listingType) {
      query = query.eq('attributes->meli_listing_type', listingType)
    }
    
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
      console.error('Error fetching ML products:', error)
      return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 })
    }
    
    // Transform data for frontend
    const transformedProducts = products?.map(product => {
      const attributes = product.attributes || {}
      
      // Get current price from costs table or attributes
      const price = attributes.meli_price || 0
      
      // Calculate fees percentage (mock for now)
      const totalFeePercentage = calculateFeePercentage(attributes.meli_listing_type, attributes.meli_category_id)
      
      return {
        id: product.sku,
        meli_id: attributes.meli_id,
        title: product.title,
        sku: product.sku,
        category_name: attributes.meli_category_name || product.category,
        price: price,
        available_quantity: attributes.meli_available_quantity || 0,
        sold_quantity: attributes.meli_sold_quantity || 0,
        listing_type: attributes.meli_listing_type || 'gold_special',
        status: attributes.meli_status || (product.active ? 'active' : 'paused'),
        health: attributes.meli_health || 85,
        last_updated: product.updated_at,
        permalink: attributes.meli_permalink || '',
        thumbnail: attributes.meli_thumbnail || (attributes.meli_pictures?.[0] || ''),
        fees: {
          listing_fee: 0,
          sale_fee: price * (totalFeePercentage / 100),
          total_fee_percentage: totalFeePercentage
        }
      }
    }) || []
    
    return NextResponse.json({
      data: transformedProducts,
      pagination: {
        page,
        pageSize,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / pageSize)
      }
    })
    
  } catch (error) {
    console.error('Error in ML products API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Helper function to calculate fee percentage based on listing type and category
function calculateFeePercentage(listingType: string, categoryId: string): number {
  // This is a simplified calculation - in reality you'd use the fees cache table
  const baseFees: Record<string, number> = {
    'gold_special': 13,
    'gold_pro': 15,
    'free': 11
  }
  
  const categoryMultipliers: Record<string, number> = {
    'MLB1051': 1.2, // Phones
    'MLB1000': 1.0, // Electronics
    'MLB1276': 0.8, // Sports
  }
  
  const baseFee = baseFees[listingType] || 13
  const multiplier = categoryMultipliers[categoryId] || 1.0
  
  return Math.round(baseFee * multiplier * 100) / 100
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
    
    // Handle bulk actions
    const { action, productIds, data: actionData } = body
    
    switch (action) {
      case 'pause':
        // TODO: Implement pause products in ML
        return NextResponse.json({ success: true, message: 'Products paused' })
        
      case 'activate':
        // TODO: Implement activate products in ML
        return NextResponse.json({ success: true, message: 'Products activated' })
        
      case 'update_stock':
        // TODO: Implement bulk stock update
        return NextResponse.json({ success: true, message: 'Stock updated' })
        
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }
    
  } catch (error) {
    console.error('Error in ML products POST:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
