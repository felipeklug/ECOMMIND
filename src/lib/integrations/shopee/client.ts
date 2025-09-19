/**
 * Shopee API Client
 * Documentação: https://open.shopee.com/developer-guide
 */

import crypto from 'crypto'

interface ShopeeConfig {
  partnerId: string
  partnerKey: string
  shopId?: string
  accessToken?: string
  refreshToken?: string
}

interface ShopeeProduct {
  item_id: number
  item_name: string
  item_sku: string
  create_time: number
  update_time: number
  item_status: 'NORMAL' | 'DELETED' | 'BANNED'
  has_model: boolean
  price_info: Array<{
    current_price: number
    original_price: number
    inflated_price_of_current_price: number
    inflated_price_of_original_price: number
  }>
  stock_info: Array<{
    stock_type: number
    current_stock: number
    normal_stock: number
    reserved_stock: number
  }>
  image: {
    image_url_list: string[]
    image_id_list: string[]
  }
  weight: string
  dimension: {
    package_length: number
    package_width: number
    package_height: number
  }
  logistic_info: Array<{
    logistic_id: number
    logistic_name: string
    enabled: boolean
  }>
  pre_order: {
    is_pre_order: boolean
    days_to_ship: number
  }
  condition: 'NEW' | 'USED'
  size_chart: string
  item_dangerous: number
  complaint_policy: {
    warranty_time: number
    exclude_entrepreneur_warranty: boolean
    complaint_address_id: number
    additional_information: string
  }
}

interface ShopeeOrder {
  order_sn: string
  region: string
  currency: string
  cod: boolean
  total_amount: number
  order_status: 'UNPAID' | 'TO_SHIP' | 'SHIPPED' | 'TO_CONFIRM_RECEIVE' | 'IN_CANCEL' | 'CANCELLED' | 'TO_RETURN' | 'COMPLETED'
  shipping_carrier: string
  payment_method: string
  estimated_shipping_fee: number
  message_to_seller: string
  create_time: number
  update_time: number
  days_to_ship: number
  ship_by_date: number
  buyer_user_id: number
  buyer_username: string
  recipient_address: {
    name: string
    phone: string
    town: string
    district: string
    city: string
    state: string
    region: string
    zipcode: string
    full_address: string
  }
  actual_shipping_fee: number
  goods_to_declare: boolean
  note: string
  note_update_time: number
  item_list: Array<{
    item_id: number
    item_name: string
    item_sku: string
    model_id: number
    model_name: string
    model_sku: string
    model_quantity_purchased: number
    model_original_price: number
    model_discounted_price: number
    wholesale: boolean
    weight: string
    add_on_deal: boolean
    main_item: boolean
    add_on_deal_id: number
    promotion_type: string
    promotion_id: number
    order_item_id: number
    promotion_group_id: number
    image_info: {
      image_url: string
    }
  }>
  pay_time: number
  dropshipper: string
  dropshipper_phone: string
  split_up: boolean
  buyer_cancel_reason: string
  cancel_by: string
  cancel_reason: string
  actual_shipping_fee_confirmed: boolean
  buyer_cpf_id: string
  fulfillment_flag: string
  pickup_done_time: number
  package_list: Array<{
    package_number: string
    logistics_status: string
    shipping_carrier: string
    item_list: Array<{
      item_id: number
      model_id: number
    }>
  }>
  invoice_data: {
    number: string
    series_number: string
    access_key: string
    issue_date: number
    total_value: number
    products_total_value: number
    tax_total_value: number
  }
}

export class ShopeeClient {
  private config: ShopeeConfig
  private baseUrl = 'https://partner.shopeemobile.com'

  constructor(config: ShopeeConfig) {
    this.config = config
  }

  /**
   * Generate signature for API requests
   */
  private generateSignature(path: string, timestamp: number, accessToken?: string, shopId?: string): string {
    const partnerId = this.config.partnerId
    const partnerKey = this.config.partnerKey
    
    let baseString = `${partnerId}${path}${timestamp}`
    
    if (accessToken && shopId) {
      baseString = `${partnerId}${path}${timestamp}${accessToken}${shopId}`
    }

    return crypto
      .createHmac('sha256', partnerKey)
      .update(baseString)
      .digest('hex')
  }

  /**
   * Make authenticated API request
   */
  private async makeRequest<T>(
    path: string, 
    options: RequestInit = {},
    requiresAuth = false
  ): Promise<T> {
    const timestamp = Math.floor(Date.now() / 1000)
    const partnerId = this.config.partnerId
    
    let signature: string
    let url = `${this.baseUrl}${path}`
    
    if (requiresAuth) {
      if (!this.config.accessToken || !this.config.shopId) {
        throw new Error('Access token and shop ID required for authenticated requests')
      }
      
      signature = this.generateSignature(path, timestamp, this.config.accessToken, this.config.shopId)
      
      const params = new URLSearchParams({
        partner_id: partnerId,
        timestamp: timestamp.toString(),
        access_token: this.config.accessToken,
        shop_id: this.config.shopId,
        sign: signature
      })
      
      url += `?${params.toString()}`
    } else {
      signature = this.generateSignature(path, timestamp)
      
      const params = new URLSearchParams({
        partner_id: partnerId,
        timestamp: timestamp.toString(),
        sign: signature
      })
      
      url += `?${params.toString()}`
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })

    if (!response.ok) {
      throw new Error(`Shopee API request failed: ${response.statusText}`)
    }

    const data = await response.json()
    
    if (data.error) {
      throw new Error(`Shopee API error: ${data.message}`)
    }

    return data
  }

  /**
   * Get authorization URL for shop authorization
   */
  getAuthUrl(redirectUrl: string): string {
    const timestamp = Math.floor(Date.now() / 1000)
    const path = '/api/v2/shop/auth_partner'
    const signature = this.generateSignature(path, timestamp)
    
    const params = new URLSearchParams({
      partner_id: this.config.partnerId,
      timestamp: timestamp.toString(),
      sign: signature,
      redirect: redirectUrl
    })

    return `${this.baseUrl}${path}?${params.toString()}`
  }

  /**
   * Get access token using authorization code
   */
  async getAccessToken(code: string, shopId: string): Promise<{
    access_token: string
    refresh_token: string
    expire_in: number
  }> {
    const path = '/api/v2/auth/token/get'
    
    const response = await this.makeRequest<{
      access_token: string
      refresh_token: string
      expire_in: number
    }>(path, {
      method: 'POST',
      body: JSON.stringify({
        code,
        shop_id: parseInt(shopId),
        partner_id: parseInt(this.config.partnerId)
      }),
    })

    return response
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken(): Promise<{
    access_token: string
    refresh_token: string
    expire_in: number
  }> {
    if (!this.config.refreshToken || !this.config.shopId) {
      throw new Error('Refresh token and shop ID required')
    }

    const path = '/api/v2/auth/access_token/get'
    
    return this.makeRequest(path, {
      method: 'POST',
      body: JSON.stringify({
        refresh_token: this.config.refreshToken,
        shop_id: parseInt(this.config.shopId),
        partner_id: parseInt(this.config.partnerId)
      }),
    })
  }

  /**
   * Get shop information
   */
  async getShopInfo(): Promise<{
    shop_id: number
    shop_name: string
    region: string
    status: string
    sip_affi_shops: Array<{
      affi_shop_id: number
      region: string
    }>
    is_cb: boolean
    is_cnsc: boolean
  }> {
    const path = '/api/v2/shop/get_shop_info'
    const response = await this.makeRequest<{ shop_list: any[] }>(path, {}, true)
    return response.shop_list[0]
  }

  /**
   * Get product list
   */
  async getProducts(offset = 0, pageSize = 100): Promise<{
    item: ShopeeProduct[]
    total_count: number
    has_next_page: boolean
    next_offset: number
  }> {
    const path = '/api/v2/product/get_item_list'
    
    return this.makeRequest(path, {
      method: 'GET',
    }, true)
  }

  /**
   * Get product details
   */
  async getProduct(itemId: number): Promise<ShopeeProduct> {
    const path = '/api/v2/product/get_item_base_info'
    
    const response = await this.makeRequest<{ item_list: ShopeeProduct[] }>(path, {
      method: 'GET',
    }, true)
    
    return response.item_list[0]
  }

  /**
   * Update product stock
   */
  async updateStock(itemId: number, stock: number): Promise<void> {
    const path = '/api/v2/product/update_stock'
    
    await this.makeRequest(path, {
      method: 'POST',
      body: JSON.stringify({
        item_id: itemId,
        stock_list: [{
          model_id: 0,
          normal_stock: stock
        }]
      }),
    }, true)
  }

  /**
   * Update product price
   */
  async updatePrice(itemId: number, price: number): Promise<void> {
    const path = '/api/v2/product/update_price'
    
    await this.makeRequest(path, {
      method: 'POST',
      body: JSON.stringify({
        item_id: itemId,
        price_list: [{
          model_id: 0,
          original_price: price
        }]
      }),
    }, true)
  }

  /**
   * Get order list
   */
  async getOrders(
    timeRangeField: 'create_time' | 'update_time' = 'create_time',
    timeFrom: number,
    timeTo: number,
    pageSize = 100,
    cursor?: string
  ): Promise<{
    order_list: ShopeeOrder[]
    more: boolean
    next_cursor: string
  }> {
    const path = '/api/v2/order/get_order_list'
    
    return this.makeRequest(path, {
      method: 'GET',
    }, true)
  }

  /**
   * Get order details
   */
  async getOrder(orderSnList: string[]): Promise<{
    order_list: ShopeeOrder[]
  }> {
    const path = '/api/v2/order/get_order_detail'
    
    return this.makeRequest(path, {
      method: 'GET',
    }, true)
  }
}

// Utility functions
export function createShopeeClient(config: ShopeeConfig): ShopeeClient {
  return new ShopeeClient(config)
}

export function getShopeeConfig(): ShopeeConfig {
  return {
    partnerId: process.env.SHOPEE_PARTNER_ID!,
    partnerKey: process.env.SHOPEE_PARTNER_KEY!,
  }
}
