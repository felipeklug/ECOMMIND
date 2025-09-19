/**
 * Mercado Livre API Client
 * Documentação: https://developers.mercadolivre.com.br/api-docs-pt-br
 */

interface MercadoLivreConfig {
  clientId: string
  clientSecret: string
  redirectUri: string
  accessToken?: string
  refreshToken?: string
  userId?: string
}

interface MercadoLivreProduct {
  id: string
  title: string
  price: number
  available_quantity: number
  sold_quantity: number
  condition: 'new' | 'used'
  listing_type_id: string
  category_id: string
  pictures: Array<{ url: string }>
  attributes: Array<{ id: string; value_name: string }>
  status: 'active' | 'paused' | 'closed'
}

interface MercadoLivreOrder {
  id: number
  status: string
  date_created: string
  date_closed?: string
  order_items: Array<{
    item: {
      id: string
      title: string
    }
    quantity: number
    unit_price: number
  }>
  buyer: {
    id: number
    nickname: string
    email?: string
  }
  shipping: {
    id: number
    status: string
    tracking_number?: string
  }
  total_amount: number
}

export class MercadoLivreClient {
  private config: MercadoLivreConfig
  private baseUrl = 'https://api.mercadolibre.com'

  constructor(config: MercadoLivreConfig) {
    this.config = config
  }

  /**
   * OAuth 2.0 Authorization URL
   */
  getAuthUrl(): string {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.config.clientId,
      redirect_uri: this.config.redirectUri,
      scope: 'offline_access read write'
    })

    return `https://auth.mercadolivre.com.br/authorization?${params.toString()}`
  }

  /**
   * Exchange authorization code for access token
   */
  async getAccessToken(code: string): Promise<{
    access_token: string
    refresh_token: string
    user_id: string
    expires_in: number
  }> {
    const response = await fetch(`${this.baseUrl}/oauth/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        code,
        redirect_uri: this.config.redirectUri,
      }),
    })

    if (!response.ok) {
      throw new Error(`Failed to get access token: ${response.statusText}`)
    }

    return response.json()
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken(): Promise<{
    access_token: string
    refresh_token: string
    expires_in: number
  }> {
    if (!this.config.refreshToken) {
      throw new Error('No refresh token available')
    }

    const response = await fetch(`${this.baseUrl}/oauth/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        refresh_token: this.config.refreshToken,
      }),
    })

    if (!response.ok) {
      throw new Error(`Failed to refresh token: ${response.statusText}`)
    }

    return response.json()
  }

  /**
   * Make authenticated API request
   */
  private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    if (!this.config.accessToken) {
      throw new Error('No access token available')
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.config.accessToken}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })

    if (!response.ok) {
      if (response.status === 401) {
        // Token expired, try to refresh
        try {
          const newTokens = await this.refreshAccessToken()
          this.config.accessToken = newTokens.access_token
          this.config.refreshToken = newTokens.refresh_token
          
          // Retry the request with new token
          return this.makeRequest(endpoint, options)
        } catch (error) {
          throw new Error('Authentication failed and token refresh failed')
        }
      }
      throw new Error(`API request failed: ${response.statusText}`)
    }

    return response.json()
  }

  /**
   * Get user information
   */
  async getUserInfo(): Promise<{
    id: number
    nickname: string
    email: string
    country_id: string
  }> {
    return this.makeRequest('/users/me')
  }

  /**
   * Get user's products
   */
  async getProducts(offset = 0, limit = 50): Promise<{
    results: string[]
    paging: {
      total: number
      offset: number
      limit: number
    }
  }> {
    if (!this.config.userId) {
      throw new Error('User ID not available')
    }

    return this.makeRequest(
      `/users/${this.config.userId}/items/search?offset=${offset}&limit=${limit}`
    )
  }

  /**
   * Get product details
   */
  async getProduct(productId: string): Promise<MercadoLivreProduct> {
    return this.makeRequest(`/items/${productId}`)
  }

  /**
   * Update product
   */
  async updateProduct(productId: string, updates: Partial<MercadoLivreProduct>): Promise<MercadoLivreProduct> {
    return this.makeRequest(`/items/${productId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
  }

  /**
   * Get user's orders
   */
  async getOrders(offset = 0, limit = 50): Promise<{
    results: MercadoLivreOrder[]
    paging: {
      total: number
      offset: number
      limit: number
    }
  }> {
    if (!this.config.userId) {
      throw new Error('User ID not available')
    }

    return this.makeRequest(
      `/orders/search/recent?seller=${this.config.userId}&offset=${offset}&limit=${limit}`
    )
  }

  /**
   * Get order details
   */
  async getOrder(orderId: string): Promise<MercadoLivreOrder> {
    return this.makeRequest(`/orders/${orderId}`)
  }

  /**
   * Update inventory
   */
  async updateInventory(productId: string, quantity: number): Promise<void> {
    await this.makeRequest(`/items/${productId}`, {
      method: 'PUT',
      body: JSON.stringify({
        available_quantity: quantity
      }),
    })
  }

  /**
   * Get categories
   */
  async getCategories(): Promise<Array<{
    id: string
    name: string
  }>> {
    return this.makeRequest('/sites/MLB/categories')
  }

  /**
   * Advanced search products in marketplace for market research
   */
  async searchProducts(options: {
    q?: string
    category?: string
    condition?: 'new' | 'used'
    sort?: 'relevance' | 'price_asc' | 'price_desc'
    offset?: number
    limit?: number
    official_store_id?: string
    shipping?: 'free' | 'fulfillment'
  } = {}): Promise<{
    results: Array<{
      id: string
      title: string
      price: number
      thumbnail: string
      permalink: string
      condition: string
      shipping: {
        free_shipping: boolean
        mode: string
        tags: string[]
      }
      seller: {
        id: number
        nickname: string
        car_dealer: boolean
        real_estate_agency: boolean
        tags: string[]
      }
      official_store_id?: number
      category_id: string
      listing_type_id: string
      attributes: Array<{
        id: string
        name: string
        value_name: string
      }>
    }>
    paging: {
      total: number
      offset: number
      limit: number
    }
    available_filters: Array<{
      id: string
      name: string
      type: string
      values: Array<{
        id: string
        name: string
        results: number
      }>
    }>
  }> {
    const params = new URLSearchParams()

    if (options.q) params.append('q', options.q)
    if (options.category) params.append('category', options.category)
    if (options.condition) params.append('condition', options.condition)
    if (options.sort) params.append('sort', options.sort)
    if (options.offset) params.append('offset', options.offset.toString())
    if (options.limit) params.append('limit', options.limit.toString())
    if (options.official_store_id) params.append('official_store_id', options.official_store_id)
    if (options.shipping) params.append('shipping', options.shipping)

    return this.makeRequest(`/sites/MLB/search?${params.toString()}`)
  }

  /**
   * Get category details with attributes
   */
  async getCategoryDetails(categoryId: string): Promise<{
    id: string
    name: string
    picture: string
    permalink: string
    total_items_in_this_category: number
    path_from_root: Array<{
      id: string
      name: string
    }>
    children_categories: Array<{
      id: string
      name: string
      total_items_in_this_category: number
    }>
    attribute_types: string
    settings: {
      adult_content: boolean
      buying_allowed: boolean
      buying_modes: string[]
      catalog_domain: string
      coverage_areas: string
      currencies: string[]
      fragile: boolean
      immediate_payment: string
      item_conditions: string[]
      items_reviews_allowed: boolean
      listing_allowed: boolean
      max_description_length: number
      max_pictures_per_item: number
      max_sub_title_length: number
      max_title_length: number
      maximum_price: number
      minimum_price: number
      mirror_category: string
      mirror_master_category: string
      mirror_slave_categories: string[]
      price: string
      reservation_allowed: string
      restrictions: string[]
      rounded_address: boolean
      seller_contact_allowed: boolean
      shipping_modes: string[]
      shipping_options: string[]
      shipping_profile: string
      show_contact_information: boolean
      simple_shipping: string
      stock: string
      sub_vertical: string
      subscribable: boolean
      tags: string[]
      vertical: string
      vip_subdomain: string
      buyer_protection_programs: string[]
      status: string
    }
  }> {
    return this.makeRequest(`/categories/${categoryId}`)
  }

  /**
   * Get public seller information
   */
  async getSellerInfo(sellerId: number): Promise<{
    id: number
    nickname: string
    registration_date: string
    country_id: string
    address: {
      state: string
      city: string
    }
    user_type: string
    tags: string[]
    logo?: string
    points: number
    site_id: string
    permalink: string
    seller_reputation: {
      level_id: string
      power_seller_status: string
      transactions: {
        period: string
        total: number
        completed: number
        canceled: number
        ratings: {
          positive: number
          negative: number
          neutral: number
        }
      }
      metrics: {
        sales: {
          period: string
          completed: number
        }
        claims: {
          period: string
          rate: number
          value: number
        }
        delayed_handling_time: {
          period: string
          rate: number
          value: number
        }
        cancellations: {
          period: string
          rate: number
          value: number
        }
      }
    }
  }> {
    return this.makeRequest(`/users/${sellerId}`)
  }

  /**
   * Get official stores list
   */
  async getOfficialStores(offset = 0, limit = 50): Promise<{
    results: Array<{
      id: number
      name: string
      permalink: string
      official_store_id: number
    }>
    paging: {
      total: number
      offset: number
      limit: number
    }
  }> {
    return this.makeRequest(`/sites/MLB/official_stores?offset=${offset}&limit=${limit}`)
  }

  /**
   * Get item questions (Q&A)
   */
  async getItemQuestions(itemId: string, offset = 0, limit = 50): Promise<{
    questions: Array<{
      id: number
      text: string
      status: string
      date_created: string
      item_id: string
      seller_id: number
      answer?: {
        text: string
        status: string
        date_created: string
      }
      from: {
        id: number
        answered_questions: number
      }
    }>
    total: number
  }> {
    return this.makeRequest(`/questions/search?item=${itemId}&offset=${offset}&limit=${limit}`)
  }

  /**
   * Get all seller's active items with detailed information
   */
  async getSellerItems(offset = 0, limit = 50): Promise<{
    results: Array<{
      id: string
      title: string
      category_id: string
      price: number
      available_quantity: number
      sold_quantity: number
      condition: string
      listing_type_id: string
      attributes: Array<{
        id: string
        name: string
        value_name: string
      }>
      status: string
      date_created: string
    }>
    paging: {
      total: number
      offset: number
      limit: number
    }
  }> {
    if (!this.config.userId) {
      throw new Error('User ID not available')
    }

    return this.makeRequest(
      `/users/${this.config.userId}/items/search?status=active&offset=${offset}&limit=${limit}`
    )
  }

  /**
   * Get seller's orders with detailed information
   */
  async getSellerOrdersDetailed(options: {
    dateFrom?: string
    dateTo?: string
    offset?: number
    limit?: number
  } = {}): Promise<{
    results: Array<{
      id: number
      status: string
      date_created: string
      date_closed?: string
      total_amount: number
      order_items: Array<{
        item: {
          id: string
          title: string
          category_id: string
        }
        quantity: number
        unit_price: number
        full_unit_price: number
      }>
      buyer: {
        id: number
        nickname: string
      }
      payments: Array<{
        id: number
        status: string
        date_created: string
        transaction_amount: number
      }>
    }>
    paging: {
      total: number
      offset: number
      limit: number
    }
  }> {
    if (!this.config.userId) {
      throw new Error('User ID not available')
    }

    const params = new URLSearchParams()
    params.append('seller', this.config.userId)
    if (options.dateFrom) params.append('order.date_created.from', options.dateFrom)
    if (options.dateTo) params.append('order.date_created.to', options.dateTo)
    if (options.offset) params.append('offset', options.offset.toString())
    if (options.limit) params.append('limit', options.limit.toString())

    return this.makeRequest(`/orders/search?${params.toString()}`)
  }

  /**
   * Get seller's visits and conversion data (if available)
   */
  async getSellerVisits(itemId: string, dateFrom: string, dateTo: string): Promise<{
    results: Array<{
      date: string
      total_visits: number
    }>
  }> {
    try {
      return this.makeRequest(`/items/${itemId}/visits?date_from=${dateFrom}&date_to=${dateTo}`)
    } catch (error) {
      // Visits API might not be available for all sellers
      console.warn('Visits data not available:', error)
      return { results: [] }
    }
  }

  /**
   * Batch get multiple items details
   */
  async getBatchItems(itemIds: string[]): Promise<Array<{
    id: string
    title: string
    category_id: string
    price: number
    available_quantity: number
    sold_quantity: number
    condition: string
    attributes: Array<{
      id: string
      name: string
      value_name: string
    }>
    pictures: Array<{ url: string }>
    status: string
  }>> {
    // ML API supports batch requests with comma-separated IDs
    const batchSize = 20 // ML API limit
    const results = []

    for (let i = 0; i < itemIds.length; i += batchSize) {
      const batch = itemIds.slice(i, i + batchSize)
      const batchIds = batch.join(',')

      try {
        const batchResults = await this.makeRequest(`/items?ids=${batchIds}`)
        results.push(...(Array.isArray(batchResults) ? batchResults : [batchResults]))
      } catch (error) {
        console.error(`Error fetching batch ${i}-${i + batchSize}:`, error)
      }
    }

    return results
  }






}

// Utility functions
export function createMercadoLivreClient(config: MercadoLivreConfig): MercadoLivreClient {
  return new MercadoLivreClient(config)
}

export function getMercadoLivreConfig(): MercadoLivreConfig {
  return {
    clientId: process.env.MERCADO_LIVRE_CLIENT_ID!,
    clientSecret: process.env.MERCADO_LIVRE_CLIENT_SECRET!,
    redirectUri: process.env.MERCADO_LIVRE_REDIRECT_URI!,
  }
}
