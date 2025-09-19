/**
 * Amazon SP-API Client
 * Documentação: https://developer-docs.amazon.com/sp-api
 */

import crypto from 'crypto'

interface AmazonConfig {
  clientId: string
  clientSecret: string
  refreshToken: string
  accessKeyId: string
  secretAccessKey: string
  region: 'us-east-1' | 'eu-west-1' | 'us-west-2'
  marketplace: 'ATVPDKIKX0DER' | 'A2Q3Y263D00KWC' | 'A1AM78C64UM0Y8' // US, BR, MX
}

interface AmazonProduct {
  asin: string
  identifiers: {
    marketplaceASIN: {
      marketplaceId: string
      asin: string
    }
  }
  attributeSets: Array<{
    binding?: string
    brand?: string
    color?: string
    feature?: string[]
    itemDimensions?: {
      height: number
      length: number
      width: number
      weight: number
    }
    label?: string
    manufacturer?: string
    model?: string
    packageDimensions?: {
      height: number
      length: number
      width: number
      weight: number
    }
    partNumber?: string
    productGroup?: string
    productTypeName?: string
    publisher?: string
    size?: string
    studio?: string
    title?: string
  }>
  relationships: Array<{
    color?: string
    edition?: string
    flavor?: string
    gemType?: string[]
    golfClubFlex?: string
    handOrientation?: string
    hardwarePlatform?: string
    materialType?: string[]
    metalType?: string
    model?: string
    operatingSystem?: string[]
    productTypeSubcategory?: string
    ringSize?: string
    shaftMaterial?: string
    scent?: string
    size?: string
    sizePerPearl?: string
    totalDiamondWeight?: string
    totalGemWeight?: string
    type: string
  }>
  salesRankings: Array<{
    productCategoryId: string
    rank: number
  }>
}

interface AmazonOrder {
  amazonOrderId: string
  sellerOrderId?: string
  purchaseDate: string
  lastUpdateDate: string
  orderStatus: 'Pending' | 'Unshipped' | 'PartiallyShipped' | 'Shipped' | 'Canceled' | 'Unfulfillable'
  fulfillmentChannel: 'MFN' | 'AFN'
  salesChannel?: string
  orderChannel?: string
  shipServiceLevel?: string
  orderTotal?: {
    currencyCode: string
    amount: string
  }
  numberOfItemsShipped?: number
  numberOfItemsUnshipped?: number
  paymentExecutionDetail?: Array<{
    payment: {
      currencyCode: string
      amount: string
    }
    paymentMethod: string
  }>
  paymentMethod?: string
  paymentMethodDetails?: string[]
  marketplaceId?: string
  shipmentServiceLevelCategory?: string
  easyShipShipmentStatus?: string
  cbaDisplayableShippingLabel?: string
  orderType?: string
  earliestShipDate?: string
  latestShipDate?: string
  earliestDeliveryDate?: string
  latestDeliveryDate?: string
  isBusinessOrder?: boolean
  isPrime?: boolean
  isPremiumOrder?: boolean
  isGlobalExpressEnabled?: boolean
  replacedOrderId?: string
  isReplacementOrder?: boolean
  promiseResponseDueDate?: string
  isEstimatedShipDateSet?: boolean
  isSoldByAB?: boolean
  isIBA?: boolean
  defaultShipFromLocationAddress?: {
    name: string
    addressLine1?: string
    addressLine2?: string
    addressLine3?: string
    city?: string
    county?: string
    district?: string
    stateOrRegion?: string
    municipality?: string
    postalCode?: string
    countryCode?: string
    phone?: string
    addressType?: string
  }
  buyerRequestedCancel?: {
    isBuyerRequestedCancel?: boolean
    buyerCancelReason?: string
  }
  fulfillmentInstruction?: {
    fulfillmentSupplySourceId?: string
  }
  isISPU?: boolean
  isAccessPointOrder?: boolean
  marketplaceTaxInfo?: {
    taxClassifications?: Array<{
      name?: string
      value?: string
    }>
  }
  sellerDisplayName?: string
  shippingAddress?: {
    name: string
    addressLine1?: string
    addressLine2?: string
    addressLine3?: string
    city?: string
    county?: string
    district?: string
    stateOrRegion?: string
    municipality?: string
    postalCode?: string
    countryCode?: string
    phone?: string
    addressType?: string
  }
  buyerInfo?: {
    buyerEmail?: string
    buyerName?: string
    buyerCounty?: string
    buyerTaxInfo?: {
      taxClassifications?: Array<{
        name?: string
        value?: string
      }>
    }
    purchaseOrderNumber?: string
  }
}

interface AmazonInventory {
  sellerSku: string
  fnSku: string
  asin: string
  condition: 'NewItem' | 'NewWithWarranty' | 'NewOEM' | 'NewOpenBox' | 'UsedLikeNew' | 'UsedVeryGood' | 'UsedGood' | 'UsedAcceptable' | 'CollectibleLikeNew' | 'CollectibleVeryGood' | 'CollectibleGood' | 'CollectibleAcceptable' | 'Refurbished'
  totalQuantity: number
  inStockQuantity: number
  reservedQuantity: {
    totalReservedQuantity: number
    pendingCustomerOrderQuantity: number
    pendingTransshipmentQuantity: number
    fcProcessingQuantity: number
  }
  unfulfillableQuantity: {
    totalUnfulfillableQuantity: number
    customerDamagedQuantity: number
    warehouseDamagedQuantity: number
    distributorDamagedQuantity: number
    carrierDamagedQuantity: number
    defectiveQuantity: number
    expiredQuantity: number
  }
  earliestAvailability: {
    timepointType: 'DateTime' | 'Unknown'
    dateTime?: string
  }
  productName: string
  totalReservedQuantity: number
  lastUpdatedTime: string
}

export class AmazonClient {
  private config: AmazonConfig
  private baseUrl: string
  private accessToken?: string
  private tokenExpiry?: number

  constructor(config: AmazonConfig) {
    this.config = config
    this.baseUrl = this.getBaseUrl()
  }

  private getBaseUrl(): string {
    const endpoints = {
      'us-east-1': 'https://sellingpartnerapi-na.amazon.com',
      'eu-west-1': 'https://sellingpartnerapi-eu.amazon.com',
      'us-west-2': 'https://sellingpartnerapi-fe.amazon.com'
    }
    return endpoints[this.config.region]
  }

  /**
   * Get LWA access token
   */
  private async getAccessToken(): Promise<string> {
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken
    }

    const response = await fetch('https://api.amazon.com/auth/o2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: this.config.refreshToken,
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
      }),
    })

    if (!response.ok) {
      throw new Error(`Failed to get access token: ${response.statusText}`)
    }

    const data = await response.json()
    this.accessToken = data.access_token
    this.tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000 // 1 minute buffer

    return this.accessToken
  }

  /**
   * Generate AWS Signature Version 4
   */
  private generateSignature(
    method: string,
    path: string,
    queryString: string,
    headers: Record<string, string>,
    payload: string
  ): string {
    const algorithm = 'AWS4-HMAC-SHA256'
    const service = 'execute-api'
    const region = this.config.region
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    const datetime = new Date().toISOString().slice(0, 19).replace(/[-:]/g, '') + 'Z'

    // Create canonical request
    const canonicalHeaders = Object.keys(headers)
      .sort()
      .map(key => `${key.toLowerCase()}:${headers[key]}\n`)
      .join('')

    const signedHeaders = Object.keys(headers)
      .sort()
      .map(key => key.toLowerCase())
      .join(';')

    const payloadHash = crypto.createHash('sha256').update(payload).digest('hex')

    const canonicalRequest = [
      method,
      path,
      queryString,
      canonicalHeaders,
      signedHeaders,
      payloadHash
    ].join('\n')

    // Create string to sign
    const credentialScope = `${date}/${region}/${service}/aws4_request`
    const stringToSign = [
      algorithm,
      datetime,
      credentialScope,
      crypto.createHash('sha256').update(canonicalRequest).digest('hex')
    ].join('\n')

    // Calculate signature
    const kDate = crypto.createHmac('sha256', `AWS4${this.config.secretAccessKey}`).update(date).digest()
    const kRegion = crypto.createHmac('sha256', kDate).update(region).digest()
    const kService = crypto.createHmac('sha256', kRegion).update(service).digest()
    const kSigning = crypto.createHmac('sha256', kService).update('aws4_request').digest()
    const signature = crypto.createHmac('sha256', kSigning).update(stringToSign).digest('hex')

    return `${algorithm} Credential=${this.config.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`
  }

  /**
   * Make authenticated API request
   */
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const accessToken = await this.getAccessToken()
    const url = new URL(`${this.baseUrl}${endpoint}`)
    const method = options.method || 'GET'
    const payload = options.body as string || ''

    const headers = {
      'x-amz-access-token': accessToken,
      'x-amz-date': new Date().toISOString().slice(0, 19).replace(/[-:]/g, '') + 'Z',
      'host': url.hostname,
      'content-type': 'application/json',
      ...options.headers as Record<string, string>
    }

    const authorization = this.generateSignature(
      method,
      url.pathname,
      url.search.slice(1),
      headers,
      payload
    )

    const response = await fetch(url.toString(), {
      ...options,
      headers: {
        ...headers,
        'Authorization': authorization,
      },
    })

    if (!response.ok) {
      throw new Error(`Amazon API request failed: ${response.statusText}`)
    }

    return response.json()
  }

  /**
   * Get marketplace participations
   */
  async getMarketplaceParticipations(): Promise<{
    marketplaceParticipations: Array<{
      marketplace: {
        id: string
        name: string
        countryCode: string
        defaultCurrencyCode: string
        defaultLanguageCode: string
        domainName: string
      }
      participation: {
        isParticipating: boolean
        hasSuspendedListings: boolean
      }
    }>
  }> {
    return this.makeRequest('/sellers/v1/marketplaceParticipations')
  }

  /**
   * Get orders
   */
  async getOrders(
    marketplaceIds: string[],
    createdAfter?: string,
    createdBefore?: string,
    orderStatuses?: string[]
  ): Promise<{
    orders: AmazonOrder[]
    nextToken?: string
  }> {
    const params = new URLSearchParams({
      MarketplaceIds: marketplaceIds.join(',')
    })

    if (createdAfter) params.append('CreatedAfter', createdAfter)
    if (createdBefore) params.append('CreatedBefore', createdBefore)
    if (orderStatuses) params.append('OrderStatuses', orderStatuses.join(','))

    return this.makeRequest(`/orders/v0/orders?${params.toString()}`)
  }

  /**
   * Get order details
   */
  async getOrder(orderId: string): Promise<AmazonOrder> {
    const response = await this.makeRequest<{ order: AmazonOrder }>(`/orders/v0/orders/${orderId}`)
    return response.order
  }

  /**
   * Get order items
   */
  async getOrderItems(orderId: string): Promise<{
    orderItems: Array<{
      asin: string
      sellerSku: string
      orderItemId: string
      title: string
      quantityOrdered: number
      quantityShipped?: number
      productInfo?: {
        numberOfItems?: number
      }
      pointsGranted?: {
        pointsNumber?: number
        pointsMonetaryValue?: {
          currencyCode: string
          amount: string
        }
      }
      itemPrice?: {
        currencyCode: string
        amount: string
      }
      shippingPrice?: {
        currencyCode: string
        amount: string
      }
      itemTax?: {
        currencyCode: string
        amount: string
      }
      shippingTax?: {
        currencyCode: string
        amount: string
      }
      shippingDiscount?: {
        currencyCode: string
        amount: string
      }
      shippingDiscountTax?: {
        currencyCode: string
        amount: string
      }
      promotionDiscount?: {
        currencyCode: string
        amount: string
      }
      promotionDiscountTax?: {
        currencyCode: string
        amount: string
      }
      promotionIds?: string[]
      codFee?: {
        currencyCode: string
        amount: string
      }
      codFeeDiscount?: {
        currencyCode: string
        amount: string
      }
      isGift?: boolean
      conditionNote?: string
      conditionId?: string
      conditionSubtypeId?: string
      scheduledDeliveryStartDate?: string
      scheduledDeliveryEndDate?: string
      priceDesignation?: string
      taxCollection?: {
        model?: string
        responsibleParty?: string
      }
      serialNumberRequired?: boolean
      isTransparency?: boolean
      iossNumber?: string
      storeChainStoreId?: string
      deemedResellerCategory?: string
      buyerInfo?: {
        buyerCustomizedInfo?: {
          customizedURL?: string
        }
        giftWrapPrice?: {
          currencyCode: string
          amount: string
        }
        giftWrapTax?: {
          currencyCode: string
          amount: string
        }
        giftMessageText?: string
        giftWrapLevel?: string
      }
      buyerRequestedCancel?: {
        isBuyerRequestedCancel?: boolean
        buyerCancelReason?: string
      }
    }>
    nextToken?: string
  }> {
    return this.makeRequest(`/orders/v0/orders/${orderId}/orderItems`)
  }

  /**
   * Get FBA inventory
   */
  async getFBAInventory(
    granularityType: 'Marketplace' = 'Marketplace',
    granularityId?: string,
    startDateTime?: string,
    sellerSkus?: string[]
  ): Promise<{
    inventorySummaries: AmazonInventory[]
    nextToken?: string
  }> {
    const params = new URLSearchParams({
      granularityType,
      marketplaceIds: granularityId || this.config.marketplace
    })

    if (startDateTime) params.append('startDateTime', startDateTime)
    if (sellerSkus) params.append('sellerSkus', sellerSkus.join(','))

    return this.makeRequest(`/fba/inventory/v1/summaries?${params.toString()}`)
  }

  /**
   * Get catalog item
   */
  async getCatalogItem(asin: string, marketplaceId?: string): Promise<AmazonProduct> {
    const params = new URLSearchParams({
      marketplaceIds: marketplaceId || this.config.marketplace
    })

    const response = await this.makeRequest<{ product: AmazonProduct }>(`/catalog/v0/items/${asin}?${params.toString()}`)
    return response.product
  }

  /**
   * Search catalog items
   */
  async searchCatalogItems(
    query?: string,
    marketplaceId?: string,
    queryContextId?: string
  ): Promise<{
    items: Array<{
      asin: string
      attributes?: Record<string, any>
    }>
    numberOfResults: number
    pagination?: {
      nextToken?: string
      previousToken?: string
    }
  }> {
    const params = new URLSearchParams({
      marketplaceIds: marketplaceId || this.config.marketplace
    })

    if (query) params.append('keywords', query)
    if (queryContextId) params.append('queryContextId', queryContextId)

    return this.makeRequest(`/catalog/2022-04-01/items?${params.toString()}`)
  }
}

// Utility functions
export function createAmazonClient(config: AmazonConfig): AmazonClient {
  return new AmazonClient(config)
}

export function getAmazonConfig(): AmazonConfig {
  return {
    clientId: process.env.AMAZON_CLIENT_ID!,
    clientSecret: process.env.AMAZON_CLIENT_SECRET!,
    refreshToken: process.env.AMAZON_REFRESH_TOKEN!,
    accessKeyId: process.env.AMAZON_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AMAZON_SECRET_ACCESS_KEY!,
    region: (process.env.AMAZON_REGION as any) || 'us-east-1',
    marketplace: process.env.AMAZON_MARKETPLACE_ID || 'ATVPDKIKX0DER',
  }
}
