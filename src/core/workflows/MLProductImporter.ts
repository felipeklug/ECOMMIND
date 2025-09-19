/**
 * Mercado Livre Product Importer
 * Handles automated import of products from ML to internal system
 */

import { MeliAdapter } from '@/core/adapters/meli/MeliAdapter'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { logSecure } from '@/lib/logger'

export interface ImportOptions {
  companyId: string
  filters?: {
    status?: string
    category_id?: string
    listing_type?: string
    limit?: number
  }
  dryRun?: boolean
  overwriteExisting?: boolean
}

export interface ImportResult {
  success: boolean
  processed: number
  imported: number
  updated: number
  skipped: number
  errors: Array<{
    meli_id: string
    error: string
  }>
  summary: {
    total_time_ms: number
    items_per_second: number
  }
}

export class MLProductImporter {
  private adapter: MeliAdapter
  private supabase: any

  constructor(adapter: MeliAdapter) {
    this.adapter = adapter
    this.supabase = createSupabaseServerClient()
  }

  async importProducts(options: ImportOptions): Promise<ImportResult> {
    const startTime = Date.now()
    const result: ImportResult = {
      success: false,
      processed: 0,
      imported: 0,
      updated: 0,
      skipped: 0,
      errors: [],
      summary: {
        total_time_ms: 0,
        items_per_second: 0
      }
    }

    try {
      logSecure.info('Starting ML product import', { 
        companyId: options.companyId,
        filters: options.filters,
        dryRun: options.dryRun 
      })

      // Get user's listings from ML
      const listings = await this.fetchAllListings(options.filters)
      
      if (!listings || listings.length === 0) {
        logSecure.info('No listings found to import')
        result.success = true
        return result
      }

      // Process each listing
      for (const listing of listings) {
        try {
          result.processed++
          
          // Get detailed item information
          const itemDetail = await this.adapter.getItem(listing.id)
          
          if (!itemDetail) {
            result.errors.push({
              meli_id: listing.id,
              error: 'Failed to fetch item details'
            })
            continue
          }

          // Check if product already exists
          const existingProduct = await this.findExistingProduct(options.companyId, itemDetail)
          
          if (existingProduct && !options.overwriteExisting) {
            result.skipped++
            continue
          }

          // Map ML item to our product schema
          const mappedProduct = await this.mapMeliItemToProduct(itemDetail, options.companyId)
          
          if (options.dryRun) {
            logSecure.info('Dry run - would import product', { 
              meli_id: itemDetail.id,
              title: itemDetail.title,
              sku: mappedProduct.sku 
            })
            result.imported++
            continue
          }

          // Import the product
          if (existingProduct) {
            await this.updateProduct(mappedProduct, existingProduct.sku)
            result.updated++
          } else {
            await this.createProduct(mappedProduct)
            result.imported++
          }

          // Create/update listing mapping
          await this.createListingMapping(options.companyId, itemDetail, mappedProduct.sku)

          // Import current costs
          await this.importProductCosts(itemDetail, mappedProduct.sku, options.companyId)

          // Rate limiting
          await this.delay(100)

        } catch (error) {
          logSecure.error('Error importing product', { 
            meli_id: listing.id,
            error: error instanceof Error ? error.message : 'Unknown error'
          })
          
          result.errors.push({
            meli_id: listing.id,
            error: error instanceof Error ? error.message : 'Unknown error'
          })
        }
      }

      const endTime = Date.now()
      result.summary.total_time_ms = endTime - startTime
      result.summary.items_per_second = result.processed / (result.summary.total_time_ms / 1000)
      result.success = true

      logSecure.info('ML product import completed', result)

    } catch (error) {
      logSecure.error('ML product import failed', { error })
      result.errors.push({
        meli_id: 'GENERAL',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }

    return result
  }

  private async fetchAllListings(filters?: ImportOptions['filters']) {
    const allListings = []
    let offset = 0
    const limit = filters?.limit || 50
    let hasMore = true

    while (hasMore) {
      const response = await this.adapter.getUserItems({
        offset,
        limit,
        status: filters?.status || 'active',
        category_id: filters?.category_id,
        listing_type: filters?.listing_type
      })

      if (!response.results || response.results.length === 0) {
        hasMore = false
        break
      }

      allListings.push(...response.results)
      offset += limit
      hasMore = response.results.length === limit

      // Rate limiting
      await this.delay(100)
    }

    return allListings
  }

  private async findExistingProduct(companyId: string, itemDetail: any) {
    // Try to find by ML ID first
    const { data: byMeliId } = await this.supabase
      .from('products')
      .select('sku')
      .eq('company_id', companyId)
      .eq('attributes->meli_id', itemDetail.id)
      .single()

    if (byMeliId) return byMeliId

    // Try to find by seller SKU
    if (itemDetail.seller_custom_field) {
      const { data: bySku } = await this.supabase
        .from('products')
        .select('sku')
        .eq('company_id', companyId)
        .eq('sku', itemDetail.seller_custom_field)
        .single()

      if (bySku) return bySku
    }

    return null
  }

  private async mapMeliItemToProduct(itemDetail: any, companyId: string) {
    return {
      company_id: companyId,
      sku: itemDetail.seller_custom_field || `ML_${itemDetail.id}`,
      title: itemDetail.title,
      description: itemDetail.plain_text_description || itemDetail.description,
      product_type: 'listing',
      brand: itemDetail.attributes?.find((attr: any) => attr.id === 'BRAND')?.value_name || null,
      category: itemDetail.category_id,
      weight_kg: itemDetail.shipping?.dimensions ? 
        (itemDetail.shipping.dimensions.weight / 1000) : null,
      dimensions: itemDetail.shipping?.dimensions ? {
        length: itemDetail.shipping.dimensions.length,
        width: itemDetail.shipping.dimensions.width,
        height: itemDetail.shipping.dimensions.height
      } : null,
      attributes: {
        meli_id: itemDetail.id,
        meli_category_id: itemDetail.category_id,
        meli_listing_type: itemDetail.listing_type_id,
        meli_condition: itemDetail.condition,
        meli_permalink: itemDetail.permalink,
        meli_thumbnail: itemDetail.thumbnail,
        meli_pictures: itemDetail.pictures?.map((pic: any) => pic.secure_url) || [],
        meli_attributes: itemDetail.attributes || [],
        meli_variations: itemDetail.variations || [],
        meli_shipping_modes: itemDetail.shipping?.modes || [],
        meli_tags: itemDetail.tags || [],
        meli_status: itemDetail.status,
        meli_health: itemDetail.health || null,
        meli_catalog_product_id: itemDetail.catalog_product_id || null,
        meli_available_quantity: itemDetail.available_quantity || 0,
        meli_sold_quantity: itemDetail.sold_quantity || 0,
        meli_price: itemDetail.price || 0,
        imported_at: new Date().toISOString()
      },
      active: itemDetail.status === 'active',
      created_dt: new Date(itemDetail.date_created).toISOString().split('T')[0],
      updated_at: new Date()
    }
  }

  private async createProduct(product: any) {
    const { error } = await this.supabase
      .from('products')
      .insert(product)

    if (error) {
      throw new Error(`Failed to create product: ${error.message}`)
    }
  }

  private async updateProduct(product: any, sku: string) {
    const { error } = await this.supabase
      .from('products')
      .update(product)
      .eq('company_id', product.company_id)
      .eq('sku', sku)

    if (error) {
      throw new Error(`Failed to update product: ${error.message}`)
    }
  }

  private async createListingMapping(companyId: string, itemDetail: any, sku: string) {
    const mapping = {
      company_id: companyId,
      meli_id: itemDetail.id,
      internal_sku: sku,
      listing_type: itemDetail.listing_type_id,
      status: itemDetail.status,
      sync_enabled: true,
      last_synced_at: new Date(),
      updated_at: new Date()
    }

    const { error } = await this.supabase
      .from('meli_listing_mapping')
      .upsert(mapping, {
        onConflict: 'company_id,meli_id'
      })

    if (error) {
      throw new Error(`Failed to create listing mapping: ${error.message}`)
    }
  }

  private async importProductCosts(itemDetail: any, sku: string, companyId: string) {
    if (!itemDetail.price) return

    const cost = {
      company_id: companyId,
      sku: sku,
      cost_date: new Date().toISOString().split('T')[0],
      cost_type: 'sale_price',
      unit_cost: itemDetail.price,
      currency: itemDetail.currency_id || 'BRL',
      source: 'meli_import',
      metadata: {
        meli_id: itemDetail.id,
        original_price: itemDetail.original_price || itemDetail.price,
        available_quantity: itemDetail.available_quantity
      }
    }

    const { error } = await this.supabase
      .from('costs')
      .upsert(cost, {
        onConflict: 'company_id,sku,cost_date,cost_type'
      })

    if (error) {
      logSecure.error('Failed to import product cost', { error, sku })
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}
