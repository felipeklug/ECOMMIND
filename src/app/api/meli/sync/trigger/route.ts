/**
 * Mercado Livre Sync Trigger API
 * POST /api/meli/sync/trigger
 */

import { NextRequest, NextResponse } from 'next/server';
import { validateApiAccess } from '@/app/api/_helpers/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { MeliSyncTriggerSchema } from '@/core/validation/meli.schemas';
import { MeliAdapter } from '@/core/adapters/meli/MeliAdapter';
import { decryptToken } from '@/lib/crypto';
import { logSecure } from '@/lib/logger';

export async function POST(request: NextRequest) {
  try {
    // Validate authentication and get context
    const { context, error } = await validateApiAccess();
    if (error) return error;

    // Parse and validate request body
    const body = await request.json();
    const { data: syncRequest, error: validationError } = MeliSyncTriggerSchema.safeParse(body);
    
    if (validationError) {
      return NextResponse.json({
        error: 'Invalid sync request',
        details: validationError.errors,
      }, { status: 400 });
    }

    const supabase = createSupabaseServerClient();

    // Get Meli integration
    const { data: integration, error: integrationError } = await supabase
      .from('integrations_meli')
      .select('*')
      .eq('company_id', context.companyId)
      .single();

    if (integrationError || !integration) {
      return NextResponse.json({
        error: 'Integration not found',
        message: 'Mercado Livre integration not configured for this company',
      }, { status: 404 });
    }

    if (!integration.sync_enabled) {
      return NextResponse.json({
        error: 'Sync disabled',
        message: 'Mercado Livre sync is disabled for this company',
      }, { status: 400 });
    }

    // Decrypt tokens and initialize adapter
    const accessToken = decryptToken(integration.token_ciphertext);
    const refreshToken = decryptToken(integration.refresh_ciphertext);

    const adapter = new MeliAdapter({
      baseUrl: 'https://api.mercadolibre.com',
      clientId: process.env.MELI_CLIENT_ID!,
      clientSecret: process.env.MELI_CLIENT_SECRET!,
      redirectUri: process.env.MELI_REDIRECT_URI!,
      siteId: integration.site_id,
    });

    adapter.setTokens(
      accessToken,
      refreshToken,
      parseInt(integration.user_id),
      new Date(Date.now() + 3600000) // 1 hour from now
    );

    // Create ETL run record
    const { data: etlRun, error: etlError } = await supabase
      .from('etl_runs')
      .insert({
        company_id: context.companyId,
        source: 'meli',
        resource: syncRequest.resource,
        status: 'running',
        started_at: new Date().toISOString(),
        triggered_by: context.userId,
        config: {
          force: syncRequest.force,
          filters: syncRequest.filters || {},
          siteId: integration.site_id,
          userId: integration.user_id,
        },
      })
      .select()
      .single();

    if (etlError) {
      logSecure('Failed to create ETL run', {
        companyId: context.companyId,
        resource: syncRequest.resource,
        error: etlError.message,
      });

      return NextResponse.json({
        error: 'Database error',
        message: 'Failed to create sync job',
      }, { status: 500 });
    }

    // Trigger sync based on resource type
    const syncResults = [];

    try {
      if (syncRequest.resource === 'orders' || syncRequest.resource === 'all') {
        const result = await syncOrders(adapter, supabase, context.companyId, syncRequest.filters);
        syncResults.push({ resource: 'orders', ...result });
      }

      if (syncRequest.resource === 'listings' || syncRequest.resource === 'all') {
        const result = await syncListings(adapter, supabase, context.companyId, syncRequest.filters);
        syncResults.push({ resource: 'listings', ...result });
      }

      if (syncRequest.resource === 'inventory' || syncRequest.resource === 'all') {
        const result = await syncInventory(adapter, supabase, context.companyId, syncRequest.filters);
        syncResults.push({ resource: 'inventory', ...result });
      }

      if (syncRequest.resource === 'fees' || syncRequest.resource === 'all') {
        const result = await syncFees(adapter, supabase, context.companyId, syncRequest.filters);
        syncResults.push({ resource: 'fees', ...result });
      }

      // Update ETL run as completed
      await supabase
        .from('etl_runs')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
          records_processed: syncResults.reduce((sum, r) => sum + (r.processed || 0), 0),
          records_inserted: syncResults.reduce((sum, r) => sum + (r.inserted || 0), 0),
          records_updated: syncResults.reduce((sum, r) => sum + (r.updated || 0), 0),
          summary: {
            results: syncResults,
            totalDuration: Date.now() - new Date(etlRun.started_at).getTime(),
          },
        })
        .eq('id', etlRun.id);

      // Update integration sync timestamps
      const updateData: any = { updated_at: new Date().toISOString() };
      
      if (syncRequest.resource === 'orders' || syncRequest.resource === 'all') {
        updateData.last_sync_orders = new Date().toISOString();
      }
      if (syncRequest.resource === 'listings' || syncRequest.resource === 'all') {
        updateData.last_sync_listings = new Date().toISOString();
      }
      if (syncRequest.resource === 'inventory' || syncRequest.resource === 'all') {
        updateData.last_sync_inventory = new Date().toISOString();
      }
      if (syncRequest.resource === 'fees' || syncRequest.resource === 'all') {
        updateData.last_sync_fees = new Date().toISOString();
      }

      await supabase
        .from('integrations_meli')
        .update(updateData)
        .eq('company_id', context.companyId);

      logSecure('Meli sync completed successfully', {
        companyId: context.companyId,
        resource: syncRequest.resource,
        etlRunId: etlRun.id,
        results: syncResults,
      });

      return NextResponse.json({
        success: true,
        message: 'Sync triggered successfully',
        etlRunId: etlRun.id,
        results: syncResults,
      });

    } catch (syncError) {
      // Update ETL run as failed
      await supabase
        .from('etl_runs')
        .update({
          status: 'failed',
          completed_at: new Date().toISOString(),
          error_message: syncError instanceof Error ? syncError.message : 'Unknown sync error',
          summary: {
            results: syncResults,
            error: syncError instanceof Error ? syncError.message : 'Unknown sync error',
          },
        })
        .eq('id', etlRun.id);

      // Update integration error count
      await supabase
        .from('integrations_meli')
        .update({
          error_count: integration.error_count + 1,
          last_error: syncError instanceof Error ? syncError.message : 'Unknown sync error',
          last_error_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('company_id', context.companyId);

      logSecure('Meli sync failed', {
        companyId: context.companyId,
        resource: syncRequest.resource,
        etlRunId: etlRun.id,
        error: syncError instanceof Error ? syncError.message : 'Unknown error',
      });

      return NextResponse.json({
        error: 'Sync failed',
        message: syncError instanceof Error ? syncError.message : 'Unknown sync error',
        etlRunId: etlRun.id,
        partialResults: syncResults,
      }, { status: 500 });
    }

  } catch (error) {
    logSecure('Meli sync trigger API error', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    return NextResponse.json({
      error: 'Internal server error',
      message: 'Failed to trigger Mercado Livre sync',
    }, { status: 500 });
  }
}

// Helper functions for sync operations
async function syncOrders(adapter: MeliAdapter, supabase: any, companyId: string, filters?: any) {
  let processed = 0, inserted = 0, updated = 0;

  try {
    // Get orders from Meli API with pagination
    let offset = 0;
    const limit = 50;
    let hasMore = true;

    while (hasMore) {
      const ordersResponse = await adapter.searchOrders({
        seller: adapter.getUserId(),
        offset,
        limit,
        sort: 'date_desc',
        ...filters
      });

      if (!ordersResponse.results || ordersResponse.results.length === 0) {
        hasMore = false;
        break;
      }

      // Process each order
      for (const orderSummary of ordersResponse.results) {
        try {
          // Get detailed order information
          const orderDetail = await adapter.getOrder(orderSummary.id);

          // Map to our schema
          const mappedOrder = {
            company_id: companyId,
            order_id: `meli_${orderDetail.id}`,
            channel: 'meli',
            order_dt: new Date(orderDetail.date_created),
            buyer_id: orderDetail.buyer.id.toString(),
            buyer_name: orderDetail.buyer.nickname,
            buyer_email: orderDetail.buyer.email || null,
            status: mapMeliOrderStatus(orderDetail.status),
            payment_method: orderDetail.payments?.[0]?.payment_method_id || null,
            shipping_method: orderDetail.shipping?.shipping_option?.name || null,
            total_amount: orderDetail.total_amount,
            shipping_cost: orderDetail.shipping?.cost || 0,
            discount: orderDetail.coupon?.amount || 0,
            external_id: orderDetail.id.toString(),
            metadata: {
              meli_order: orderDetail,
              fees: orderDetail.fees_summary || {},
              shipping: orderDetail.shipping || {}
            }
          };

          // Upsert order
          const { data: existingOrder } = await supabase
            .from('orders')
            .select('order_id')
            .eq('company_id', companyId)
            .eq('order_id', mappedOrder.order_id)
            .single();

          if (existingOrder) {
            await supabase
              .from('orders')
              .update(mappedOrder)
              .eq('company_id', companyId)
              .eq('order_id', mappedOrder.order_id);
            updated++;
          } else {
            await supabase
              .from('orders')
              .insert(mappedOrder);
            inserted++;
          }

          // Process order items
          for (const item of orderDetail.order_items) {
            const mappedItem = {
              company_id: companyId,
              order_id: mappedOrder.order_id,
              item_id: `${mappedOrder.order_id}_${item.item.id}`,
              sku: item.item.seller_sku || item.item.id,
              product_name: item.item.title,
              quantity: item.quantity,
              unit_price: item.unit_price,
              total_price: item.full_unit_price * item.quantity,
              external_product_id: item.item.id,
              metadata: {
                meli_item: item,
                variation_id: item.item.variation_id || null
              }
            };

            await supabase
              .from('order_items')
              .upsert(mappedItem, {
                onConflict: 'company_id,item_id'
              });
          }

          processed++;

        } catch (itemError) {
          console.error(`Error processing order ${orderSummary.id}:`, itemError);
        }
      }

      offset += limit;
      hasMore = ordersResponse.results.length === limit;

      // Rate limiting - wait between requests
      await new Promise(resolve => setTimeout(resolve, 100));
    }

  } catch (error) {
    console.error('Error in syncOrders:', error);
    throw error;
  }

  return { processed, inserted, updated };
}

// Helper function to map Meli order status to our status
function mapMeliOrderStatus(meliStatus: string): string {
  const statusMap: Record<string, string> = {
    'confirmed': 'confirmed',
    'payment_required': 'pending',
    'payment_in_process': 'pending',
    'paid': 'confirmed',
    'shipped': 'shipped',
    'delivered': 'delivered',
    'cancelled': 'cancelled',
    'invalid': 'cancelled'
  };

  return statusMap[meliStatus] || 'pending';
}

async function syncListings(adapter: MeliAdapter, supabase: any, companyId: string, filters?: any) {
  let processed = 0, inserted = 0, updated = 0;

  try {
    // Get user's listings from Meli API
    let offset = 0;
    const limit = 50;
    let hasMore = true;

    while (hasMore) {
      const listingsResponse = await adapter.getUserItems({
        offset,
        limit,
        status: filters?.status || 'active',
        ...filters
      });

      if (!listingsResponse.results || listingsResponse.results.length === 0) {
        hasMore = false;
        break;
      }

      // Process each listing
      for (const listingSummary of listingsResponse.results) {
        try {
          // Get detailed item information
          const itemDetail = await adapter.getItem(listingSummary.id);

          // Map to our products schema
          const mappedProduct = {
            company_id: companyId,
            sku: itemDetail.seller_custom_field || itemDetail.id,
            title: itemDetail.title,
            description: itemDetail.plain_text_description || itemDetail.description,
            product_type: 'listing',
            brand: itemDetail.attributes?.find(attr => attr.id === 'BRAND')?.value_name || null,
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
              meli_pictures: itemDetail.pictures?.map(pic => pic.secure_url) || [],
              meli_attributes: itemDetail.attributes || [],
              meli_variations: itemDetail.variations || [],
              meli_shipping_modes: itemDetail.shipping?.modes || [],
              meli_tags: itemDetail.tags || [],
              meli_status: itemDetail.status,
              meli_health: itemDetail.health || null,
              meli_catalog_product_id: itemDetail.catalog_product_id || null
            },
            active: itemDetail.status === 'active',
            created_dt: new Date(itemDetail.date_created).toISOString().split('T')[0],
            updated_at: new Date()
          };

          // Check if product exists
          const { data: existingProduct } = await supabase
            .from('products')
            .select('sku')
            .eq('company_id', companyId)
            .eq('sku', mappedProduct.sku)
            .single();

          if (existingProduct) {
            await supabase
              .from('products')
              .update(mappedProduct)
              .eq('company_id', companyId)
              .eq('sku', mappedProduct.sku);
            updated++;
          } else {
            await supabase
              .from('products')
              .insert(mappedProduct);
            inserted++;
          }

          // Update/create listing mapping
          await supabase
            .from('meli_listing_mapping')
            .upsert({
              company_id: companyId,
              meli_id: itemDetail.id,
              internal_sku: mappedProduct.sku,
              listing_type: itemDetail.listing_type_id,
              status: itemDetail.status,
              sync_enabled: true,
              last_synced_at: new Date(),
              updated_at: new Date()
            }, {
              onConflict: 'company_id,meli_id'
            });

          // Sync current costs if available
          if (itemDetail.price) {
            await supabase
              .from('costs')
              .upsert({
                company_id: companyId,
                sku: mappedProduct.sku,
                cost_date: new Date().toISOString().split('T')[0],
                cost_type: 'sale_price',
                unit_cost: itemDetail.price,
                currency: itemDetail.currency_id || 'BRL',
                source: 'meli_sync',
                metadata: {
                  meli_id: itemDetail.id,
                  original_price: itemDetail.original_price || itemDetail.price,
                  available_quantity: itemDetail.available_quantity
                }
              }, {
                onConflict: 'company_id,sku,cost_date,cost_type'
              });
          }

          processed++;

        } catch (itemError) {
          console.error(`Error processing listing ${listingSummary.id}:`, itemError);
        }
      }

      offset += limit;
      hasMore = listingsResponse.results.length === limit;

      // Rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
    }

  } catch (error) {
    console.error('Error in syncListings:', error);
    throw error;
  }

  return { processed, inserted, updated };
}

async function syncInventory(adapter: MeliAdapter, supabase: any, companyId: string, filters?: any) {
  let processed = 0, inserted = 0, updated = 0;

  try {
    // Get all active listings for this company
    const { data: listings } = await supabase
      .from('meli_listing_mapping')
      .select('meli_id, internal_sku')
      .eq('company_id', companyId)
      .eq('sync_enabled', true);

    if (!listings || listings.length === 0) {
      return { processed: 0, inserted: 0, updated: 0 };
    }

    const today = new Date().toISOString().split('T')[0];

    // Process each listing's inventory
    for (const listing of listings) {
      try {
        // Get current item details for inventory
        const itemDetail = await adapter.getItem(listing.meli_id);

        if (!itemDetail) continue;

        // Create stock snapshot record
        const stockSnapshot = {
          company_id: companyId,
          sku: listing.internal_sku,
          snapshot_date: today,
          channel: 'meli',
          available_quantity: itemDetail.available_quantity || 0,
          reserved_quantity: itemDetail.reserved_quantity || 0,
          sold_quantity: itemDetail.sold_quantity || 0,
          metadata: {
            meli_id: listing.meli_id,
            meli_status: itemDetail.status,
            meli_health: itemDetail.health || null,
            last_updated: itemDetail.last_updated,
            listing_type: itemDetail.listing_type_id,
            price: itemDetail.price,
            currency: itemDetail.currency_id
          },
          created_at: new Date(),
          updated_at: new Date()
        };

        // Upsert stock snapshot
        await supabase
          .from('fact_stock_snapshot')
          .upsert(stockSnapshot, {
            onConflict: 'company_id,sku,snapshot_date,channel'
          });

        // Also update the current inventory in products table if needed
        await supabase
          .from('products')
          .update({
            attributes: supabase.raw(`
              attributes || jsonb_build_object(
                'meli_available_quantity', ${itemDetail.available_quantity || 0},
                'meli_sold_quantity', ${itemDetail.sold_quantity || 0},
                'meli_last_inventory_sync', '${new Date().toISOString()}'
              )
            `),
            updated_at: new Date()
          })
          .eq('company_id', companyId)
          .eq('sku', listing.internal_sku);

        processed++;

        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, 50));

      } catch (itemError) {
        console.error(`Error processing inventory for ${listing.meli_id}:`, itemError);
      }
    }

    // Update sync timestamp
    await supabase
      .from('integrations_meli')
      .update({
        last_sync_inventory: new Date(),
        updated_at: new Date()
      })
      .eq('company_id', companyId);

    inserted = processed; // All are inserts/upserts for stock snapshots

  } catch (error) {
    console.error('Error in syncInventory:', error);
    throw error;
  }

  return { processed, inserted, updated };
}

async function syncFees(adapter: MeliAdapter, supabase: any, companyId: string, filters?: any) {
  let processed = 0, inserted = 0, updated = 0;

  try {
    // Get all active listings for this company
    const { data: listings } = await supabase
      .from('meli_listing_mapping')
      .select('meli_id, internal_sku')
      .eq('company_id', companyId)
      .eq('sync_enabled', true);

    if (!listings || listings.length === 0) {
      return { processed: 0, inserted: 0, updated: 0 };
    }

    // Process each listing's fees
    for (const listing of listings) {
      try {
        // Get current item details
        const itemDetail = await adapter.getItem(listing.meli_id);

        if (!itemDetail || !itemDetail.price) continue;

        // Calculate fees for this item
        const feesResponse = await adapter.getItemFees(listing.meli_id, itemDetail.price);

        if (!feesResponse) continue;

        // Cache the fees calculation
        const feesCache = {
          company_id: companyId,
          meli_id: listing.meli_id,
          listing_type: itemDetail.listing_type_id,
          category_id: itemDetail.category_id,
          price: itemDetail.price,
          sale_fee_amount: feesResponse.sale_fee_amount || 0,
          listing_fee_amount: feesResponse.listing_fee_amount || 0,
          shipping_fee_amount: feesResponse.shipping_fee_amount || 0,
          total_fee_amount: feesResponse.total_fee_amount || 0,
          fee_percentage: feesResponse.fee_percentage || 0,
          calculated_at: new Date(),
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
        };

        // Upsert fees cache
        await supabase
          .from('meli_fees_cache')
          .upsert(feesCache, {
            onConflict: 'company_id,meli_id,price'
          });

        // Create fact_fees record for historical tracking
        const factFees = {
          company_id: companyId,
          sku: listing.internal_sku,
          fee_date: new Date().toISOString().split('T')[0],
          channel: 'meli',
          fee_type: 'marketplace_fees',
          fee_amount: feesResponse.total_fee_amount || 0,
          fee_percentage: feesResponse.fee_percentage || 0,
          base_amount: itemDetail.price,
          currency: itemDetail.currency_id || 'BRL',
          metadata: {
            meli_id: listing.meli_id,
            breakdown: {
              sale_fee: feesResponse.sale_fee_amount || 0,
              listing_fee: feesResponse.listing_fee_amount || 0,
              shipping_fee: feesResponse.shipping_fee_amount || 0
            },
            listing_type: itemDetail.listing_type_id,
            category_id: itemDetail.category_id
          },
          created_at: new Date(),
          updated_at: new Date()
        };

        // Upsert fact_fees
        await supabase
          .from('fact_fees')
          .upsert(factFees, {
            onConflict: 'company_id,sku,fee_date,channel,fee_type'
          });

        processed++;

        // Rate limiting - fees API has stricter limits
        await new Promise(resolve => setTimeout(resolve, 200));

      } catch (itemError) {
        console.error(`Error processing fees for ${listing.meli_id}:`, itemError);
      }
    }

    // Update sync timestamp
    await supabase
      .from('integrations_meli')
      .update({
        last_sync_fees: new Date(),
        updated_at: new Date()
      })
      .eq('company_id', companyId);

    inserted = processed; // All are inserts/upserts

  } catch (error) {
    console.error('Error in syncFees:', error);
    throw error;
  }

  return { processed, inserted, updated };
}
