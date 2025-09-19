/**
 * Mercado Livre Inventory Manager
 * Handles automated inventory synchronization between internal system and ML
 */

import { MeliAdapter } from '@/core/adapters/meli/MeliAdapter'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { logSecure } from '@/lib/logger'

export interface SyncOptions {
  companyId: string
  skus?: string[] // Specific SKUs to sync, if empty syncs all
  direction?: 'to_ml' | 'from_ml' | 'bidirectional'
  dryRun?: boolean
  threshold?: number // Minimum difference to trigger sync
}

export interface SyncResult {
  success: boolean
  processed: number
  synced: number
  skipped: number
  errors: Array<{
    sku: string
    meli_id?: string
    error: string
  }>
  summary: {
    total_time_ms: number
    items_per_second: number
  }
}

export interface InventoryItem {
  sku: string
  meli_id: string
  internal_quantity: number
  ml_quantity: number
  difference: number
  last_sync: Date | null
  sync_enabled: boolean
}

export class MLInventoryManager {
  private adapter: MeliAdapter
  private supabase: any

  constructor(adapter: MeliAdapter) {
    this.adapter = adapter
    this.supabase = createSupabaseServerClient()
  }

  async syncInventory(options: SyncOptions): Promise<SyncResult> {
    const startTime = Date.now()
    const result: SyncResult = {
      success: false,
      processed: 0,
      synced: 0,
      skipped: 0,
      errors: [],
      summary: {
        total_time_ms: 0,
        items_per_second: 0
      }
    }

    try {
      logSecure.info('Starting inventory sync', options)

      // Get inventory items to sync
      const inventoryItems = await this.getInventoryItems(options)
      
      if (!inventoryItems || inventoryItems.length === 0) {
        logSecure.info('No inventory items found to sync')
        result.success = true
        return result
      }

      // Process each item
      for (const item of inventoryItems) {
        try {
          result.processed++
          
          // Check if sync is needed
          if (!this.shouldSync(item, options.threshold || 0)) {
            result.skipped++
            continue
          }

          if (options.dryRun) {
            logSecure.info('Dry run - would sync inventory', {
              sku: item.sku,
              meli_id: item.meli_id,
              internal: item.internal_quantity,
              ml: item.ml_quantity,
              difference: item.difference
            })
            result.synced++
            continue
          }

          // Perform sync based on direction
          await this.performSync(item, options.direction || 'bidirectional')
          result.synced++

          // Update sync timestamp
          await this.updateSyncTimestamp(options.companyId, item.meli_id)

          // Rate limiting
          await this.delay(200)

        } catch (error) {
          logSecure.error('Error syncing inventory item', {
            sku: item.sku,
            meli_id: item.meli_id,
            error: error instanceof Error ? error.message : 'Unknown error'
          })
          
          result.errors.push({
            sku: item.sku,
            meli_id: item.meli_id,
            error: error instanceof Error ? error.message : 'Unknown error'
          })
        }
      }

      const endTime = Date.now()
      result.summary.total_time_ms = endTime - startTime
      result.summary.items_per_second = result.processed / (result.summary.total_time_ms / 1000)
      result.success = true

      logSecure.info('Inventory sync completed', result)

    } catch (error) {
      logSecure.error('Inventory sync failed', { error })
      result.errors.push({
        sku: 'GENERAL',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }

    return result
  }

  async getInventoryDiscrepancies(companyId: string, threshold: number = 0): Promise<InventoryItem[]> {
    const items = await this.getInventoryItems({ companyId })
    return items.filter(item => Math.abs(item.difference) > threshold)
  }

  async scheduleAutoSync(companyId: string, intervalHours: number = 6) {
    // This would integrate with a job queue system like Bull/BullMQ
    logSecure.info('Scheduling auto sync', { companyId, intervalHours })
    
    // TODO: Implement with job queue
    // Example: await this.jobQueue.add('inventory-sync', { companyId }, {
    //   repeat: { every: intervalHours * 60 * 60 * 1000 }
    // })
  }

  private async getInventoryItems(options: SyncOptions): Promise<InventoryItem[]> {
    // Build query for listings with sync enabled
    let query = this.supabase
      .from('meli_listing_mapping')
      .select(`
        meli_id,
        internal_sku,
        last_synced_at,
        sync_enabled,
        products!inner (
          sku,
          attributes
        )
      `)
      .eq('company_id', options.companyId)
      .eq('sync_enabled', true)

    if (options.skus && options.skus.length > 0) {
      query = query.in('internal_sku', options.skus)
    }

    const { data: listings, error } = await query

    if (error) {
      throw new Error(`Failed to fetch listings: ${error.message}`)
    }

    if (!listings || listings.length === 0) {
      return []
    }

    // Get current ML quantities for all items
    const inventoryItems: InventoryItem[] = []

    for (const listing of listings) {
      try {
        // Get current ML item details
        const mlItem = await this.adapter.getItem(listing.meli_id)
        
        if (!mlItem) continue

        // Get internal quantity (mock - should come from inventory system)
        const internalQuantity = await this.getInternalQuantity(listing.internal_sku, options.companyId)
        
        const item: InventoryItem = {
          sku: listing.internal_sku,
          meli_id: listing.meli_id,
          internal_quantity: internalQuantity,
          ml_quantity: mlItem.available_quantity || 0,
          difference: internalQuantity - (mlItem.available_quantity || 0),
          last_sync: listing.last_synced_at ? new Date(listing.last_synced_at) : null,
          sync_enabled: listing.sync_enabled
        }

        inventoryItems.push(item)

        // Rate limiting
        await this.delay(100)

      } catch (error) {
        logSecure.error('Error fetching ML item for inventory', {
          meli_id: listing.meli_id,
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    return inventoryItems
  }

  private async getInternalQuantity(sku: string, companyId: string): Promise<number> {
    // This is a mock implementation
    // In reality, this would query your inventory management system
    
    // Try to get from latest stock snapshot
    const { data: snapshot } = await this.supabase
      .from('fact_stock_snapshot')
      .select('available_quantity')
      .eq('company_id', companyId)
      .eq('sku', sku)
      .eq('channel', 'internal')
      .order('snapshot_date', { ascending: false })
      .limit(1)
      .single()

    if (snapshot) {
      return snapshot.available_quantity || 0
    }

    // Fallback to random quantity for demo
    return Math.floor(Math.random() * 100) + 10
  }

  private shouldSync(item: InventoryItem, threshold: number): boolean {
    // Don't sync if disabled
    if (!item.sync_enabled) return false

    // Check if difference exceeds threshold
    if (Math.abs(item.difference) <= threshold) return false

    // Check if recently synced (avoid too frequent syncs)
    if (item.last_sync) {
      const hoursSinceSync = (Date.now() - item.last_sync.getTime()) / (1000 * 60 * 60)
      if (hoursSinceSync < 1) return false // Don't sync more than once per hour
    }

    return true
  }

  private async performSync(item: InventoryItem, direction: string) {
    switch (direction) {
      case 'to_ml':
        await this.syncToML(item)
        break
        
      case 'from_ml':
        await this.syncFromML(item)
        break
        
      case 'bidirectional':
        // Use the most recent update as source of truth
        // For now, default to syncing internal to ML
        await this.syncToML(item)
        break
        
      default:
        throw new Error(`Invalid sync direction: ${direction}`)
    }
  }

  private async syncToML(item: InventoryItem) {
    // Update ML quantity to match internal quantity
    await this.adapter.updateItemStock(item.meli_id, item.internal_quantity)
    
    logSecure.info('Synced inventory to ML', {
      sku: item.sku,
      meli_id: item.meli_id,
      quantity: item.internal_quantity
    })
  }

  private async syncFromML(item: InventoryItem) {
    // Update internal quantity to match ML quantity
    // This would typically update your inventory management system
    
    // For now, just log the action
    logSecure.info('Would sync inventory from ML', {
      sku: item.sku,
      meli_id: item.meli_id,
      ml_quantity: item.ml_quantity
    })
    
    // TODO: Implement actual internal inventory update
    // await this.inventorySystem.updateQuantity(item.sku, item.ml_quantity)
  }

  private async updateSyncTimestamp(companyId: string, meliId: string) {
    const { error } = await this.supabase
      .from('meli_listing_mapping')
      .update({
        last_synced_at: new Date(),
        updated_at: new Date()
      })
      .eq('company_id', companyId)
      .eq('meli_id', meliId)

    if (error) {
      logSecure.error('Failed to update sync timestamp', { error, meliId })
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}
