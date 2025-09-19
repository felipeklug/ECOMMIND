/**
 * Mercado Livre Webhook Handler API
 * POST /api/meli/webhook/[topic]
 */

import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { MeliWebhookNotificationSchema } from '@/core/validation/meli.schemas';
import { logSecure } from '@/lib/logger';
import { z } from 'zod';

const TopicParamsSchema = z.object({
  topic: z.enum(['orders', 'items', 'questions', 'claims']),
});

export async function POST(
  request: NextRequest,
  { params }: { params: { topic: string } }
) {
  try {
    // Validate topic parameter
    const { data: validatedParams, error: paramsError } = TopicParamsSchema.safeParse(params);
    if (paramsError) {
      return NextResponse.json({
        error: 'Invalid webhook topic',
        details: paramsError.errors,
      }, { status: 400 });
    }

    // Get raw body for webhook validation
    const rawBody = await request.text();

    // Parse webhook payload
    let webhookData;
    try {
      webhookData = JSON.parse(rawBody);
    } catch (parseError) {
      logSecure('Meli webhook - invalid JSON', {
        topic: validatedParams.topic,
        error: parseError instanceof Error ? parseError.message : 'JSON parse error',
      });

      return NextResponse.json({
        error: 'Invalid JSON payload',
      }, { status: 400 });
    }

    // Validate webhook notification structure
    const { data: notification, error: notificationError } = MeliWebhookNotificationSchema.safeParse(webhookData);
    if (notificationError) {
      logSecure('Meli webhook - invalid notification structure', {
        topic: validatedParams.topic,
        error: notificationError.errors,
      });

      return NextResponse.json({
        error: 'Invalid webhook notification structure',
        details: notificationError.errors,
      }, { status: 400 });
    }

    // Verify topic matches
    if (notification.topic !== validatedParams.topic) {
      logSecure('Meli webhook - topic mismatch', {
        urlTopic: validatedParams.topic,
        payloadTopic: notification.topic,
        resource: notification.resource,
      });

      return NextResponse.json({
        error: 'Topic mismatch',
        message: `URL topic '${validatedParams.topic}' does not match payload topic '${notification.topic}'`,
      }, { status: 400 });
    }

    const supabase = createSupabaseServerClient();

    // Find company by user_id (Meli user ID)
    const { data: integration, error: integrationError } = await supabase
      .from('integrations_meli')
      .select('company_id, webhook_enabled, webhook_secret')
      .eq('user_id', notification.user_id.toString())
      .single();

    if (integrationError || !integration) {
      logSecure('Meli webhook - integration not found', {
        topic: validatedParams.topic,
        userId: notification.user_id,
        resource: notification.resource,
      });

      return NextResponse.json({
        error: 'Integration not found',
        message: 'No integration found for this Mercado Livre user',
      }, { status: 404 });
    }

    if (!integration.webhook_enabled) {
      logSecure('Meli webhook - webhooks disabled', {
        topic: validatedParams.topic,
        companyId: integration.company_id,
        userId: notification.user_id,
        resource: notification.resource,
      });

      return NextResponse.json({
        error: 'Webhooks disabled',
        message: 'Webhooks are disabled for this integration',
      }, { status: 400 });
    }

    // Check for duplicate events
    const { data: existingEvent } = await supabase
      .from('meli_webhook_events')
      .select('id')
      .eq('company_id', integration.company_id)
      .eq('topic', notification.topic)
      .eq('resource', notification.resource)
      .eq('user_id', notification.user_id.toString())
      .eq('application_id', notification.application_id.toString())
      .eq('sent', notification.sent)
      .single();

    if (existingEvent) {
      logSecure('Meli webhook - duplicate event ignored', {
        topic: validatedParams.topic,
        companyId: integration.company_id,
        resource: notification.resource,
        existingEventId: existingEvent.id,
      });

      return NextResponse.json({
        message: 'Event already processed',
        eventId: existingEvent.id,
      });
    }

    // Store webhook event
    const { data: storedEvent, error: storeError } = await supabase
      .from('meli_webhook_events')
      .insert({
        company_id: integration.company_id,
        topic: notification.topic,
        resource: notification.resource,
        user_id: notification.user_id.toString(),
        application_id: notification.application_id.toString(),
        attempts: notification.attempts,
        sent: notification.sent,
        received: notification.received,
        processed: false,
        retry_count: 0,
      })
      .select()
      .single();

    if (storeError) {
      logSecure('Meli webhook - failed to store event', {
        topic: validatedParams.topic,
        companyId: integration.company_id,
        resource: notification.resource,
        error: storeError.message,
      });

      return NextResponse.json({
        error: 'Failed to store webhook event',
      }, { status: 500 });
    }

    // Process webhook event based on topic
    try {
      await processWebhookEvent(validatedParams.topic, notification, integration.company_id, supabase);

      // Mark event as processed
      await supabase
        .from('meli_webhook_events')
        .update({
          processed: true,
          processed_at: new Date().toISOString(),
        })
        .eq('id', storedEvent.id);

      logSecure('Meli webhook processed successfully', {
        topic: validatedParams.topic,
        companyId: integration.company_id,
        resource: notification.resource,
        storedEventId: storedEvent.id,
      });

      return NextResponse.json({
        success: true,
        message: 'Webhook processed successfully',
        eventId: storedEvent.id,
      });

    } catch (processError) {
      // Mark event as failed and increment retry count
      await supabase
        .from('meli_webhook_events')
        .update({
          error_message: processError instanceof Error ? processError.message : 'Processing failed',
          retry_count: storedEvent.retry_count + 1,
        })
        .eq('id', storedEvent.id);

      logSecure('Meli webhook processing failed', {
        topic: validatedParams.topic,
        companyId: integration.company_id,
        resource: notification.resource,
        storedEventId: storedEvent.id,
        error: processError instanceof Error ? processError.message : 'Unknown error',
      });

      return NextResponse.json({
        error: 'Webhook processing failed',
        message: processError instanceof Error ? processError.message : 'Unknown error',
        eventId: storedEvent.id,
      }, { status: 500 });
    }

  } catch (error) {
    logSecure('Meli webhook API error', {
      topic: params.topic,
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    return NextResponse.json({
      error: 'Internal server error',
      message: 'Failed to process webhook',
    }, { status: 500 });
  }
}

// Helper function to process webhook events
async function processWebhookEvent(
  topic: string,
  notification: any,
  companyId: string,
  supabase: any
): Promise<void> {
  switch (topic) {
    case 'orders':
      await processOrderWebhook(notification, companyId, supabase);
      break;
    case 'items':
      await processItemWebhook(notification, companyId, supabase);
      break;
    case 'questions':
      await processQuestionWebhook(notification, companyId, supabase);
      break;
    case 'claims':
      await processClaimWebhook(notification, companyId, supabase);
      break;
    default:
      throw new Error(`Unsupported webhook topic: ${topic}`);
  }
}

async function processOrderWebhook(notification: any, companyId: string, supabase: any): Promise<void> {
  try {
    // Extract order ID from resource: /orders/123456 -> 123456
    const orderId = notification.resource.split('/').pop();

    logSecure('Processing order webhook', {
      companyId,
      orderId,
      resource: notification.resource,
    });

    // Get ML integration for API calls
    const { data: integration } = await supabase
      .from('integrations_meli')
      .select('token_ciphertext')
      .eq('company_id', companyId)
      .single();

    if (!integration) {
      throw new Error('ML integration not found');
    }

    // Decrypt token and create adapter
    const decryptedToken = await decryptToken(integration.token_ciphertext);
    const adapter = new MeliAdapter(JSON.parse(decryptedToken));

    // Fetch order details from ML API
    const orderDetail = await adapter.getOrder(orderId);
    if (!orderDetail) {
      throw new Error('Failed to fetch order details from ML API');
    }

    // Map to our order schema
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
        shipping: orderDetail.shipping || {},
        webhook_processed_at: new Date().toISOString()
      }
    };

    // Upsert order
    await supabase
      .from('orders')
      .upsert(mappedOrder, {
        onConflict: 'company_id,order_id'
      });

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

    logSecure('Order webhook processed successfully', {
      companyId,
      orderId,
      status: orderDetail.status
    });

  } catch (error) {
    logSecure('Error processing order webhook', {
      companyId,
      resource: notification.resource,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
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

async function processItemWebhook(notification: any, companyId: string, supabase: any): Promise<void> {
  try {
    // Extract item ID from resource: /items/MLB123456 -> MLB123456
    const itemId = notification.resource.split('/').pop();

    logSecure('Processing item webhook', {
      companyId,
      itemId,
      resource: notification.resource,
    });

    // Get ML integration for API calls
    const { data: integration } = await supabase
      .from('integrations_meli')
      .select('token_ciphertext')
      .eq('company_id', companyId)
      .single();

    if (!integration) {
      throw new Error('ML integration not found');
    }

    // Decrypt token and create adapter
    const decryptedToken = await decryptToken(integration.token_ciphertext);
    const adapter = new MeliAdapter(JSON.parse(decryptedToken));

    // Fetch item details from ML API
    const itemDetail = await adapter.getItem(itemId);
    if (!itemDetail) {
      throw new Error('Failed to fetch item details from ML API');
    }

    // Update product attributes with latest ML data
    const { data: existingProduct } = await supabase
      .from('products')
      .select('sku, attributes')
      .eq('company_id', companyId)
      .eq('attributes->meli_id', itemId)
      .single();

    if (existingProduct) {
      // Update existing product with latest ML data
      const updatedAttributes = {
        ...existingProduct.attributes,
        meli_status: itemDetail.status,
        meli_health: itemDetail.health || null,
        meli_available_quantity: itemDetail.available_quantity || 0,
        meli_sold_quantity: itemDetail.sold_quantity || 0,
        meli_price: itemDetail.price || 0,
        meli_last_updated: new Date().toISOString(),
        webhook_processed_at: new Date().toISOString()
      };

      await supabase
        .from('products')
        .update({
          title: itemDetail.title,
          active: itemDetail.status === 'active',
          attributes: updatedAttributes,
          updated_at: new Date()
        })
        .eq('company_id', companyId)
        .eq('sku', existingProduct.sku);

      // Update listing mapping
      await supabase
        .from('meli_listing_mapping')
        .update({
          status: itemDetail.status,
          last_synced_at: new Date(),
          updated_at: new Date()
        })
        .eq('company_id', companyId)
        .eq('meli_id', itemId);

      logSecure('Item webhook processed - product updated', {
        companyId,
        itemId,
        sku: existingProduct.sku,
        status: itemDetail.status
      });
    } else {
      logSecure('Item webhook - product not found in database', {
        companyId,
        itemId
      });
    }

  } catch (error) {
    logSecure('Error processing item webhook', {
      companyId,
      resource: notification.resource,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

async function processQuestionWebhook(notification: any, companyId: string, supabase: any): Promise<void> {
  // TODO: Implement question webhook processing
  // This would handle new questions from buyers
  const questionId = notification.resource.split('/').pop();
  
  logSecure('Processing question webhook', {
    companyId,
    questionId,
    resource: notification.resource,
  });
}

async function processClaimWebhook(notification: any, companyId: string, supabase: any): Promise<void> {
  // TODO: Implement claim webhook processing
  // This would handle claims and disputes
  const claimId = notification.resource.split('/').pop();
  
  logSecure('Processing claim webhook', {
    companyId,
    claimId,
    resource: notification.resource,
  });
}
