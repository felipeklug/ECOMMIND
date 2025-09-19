export interface CalculatorInput {
  productPrice: number
  productCost: number
  weight?: number
  dimensions?: {
    length: number
    width: number
    height: number
  }
  category?: string
  shippingMethod?: string
}

export interface CalculatorResult {
  grossRevenue: number
  totalFees: number
  shippingCost: number
  netRevenue: number
  profitMargin: number
  profitPercentage: number
  breakdownFees: {
    [key: string]: number
  }
}

export interface MarketplaceFees {
  commission: number // percentage
  fixedFee?: number
  paymentFee?: number // percentage
  shippingFee?: number
  advertisingFee?: number // percentage
  subscriptionFee?: number
}

// Mercado Livre specific
export interface MercadoLivreFees extends MarketplaceFees {
  classicCommission: number
  premiumCommission: number
  mercadoPagoFee: number
}

// Shopee specific  
export interface ShopeeFees extends MarketplaceFees {
  transactionFee: number
  serviceFee: number
  shippingSubsidy?: number
}

// Amazon FBA specific
export interface AmazonFBAFees extends MarketplaceFees {
  fulfillmentFee: number
  storageFee: number
  longTermStorageFee?: number
  removalFee?: number
  returnProcessingFee?: number
}

// Shein specific
export interface SheinFees extends MarketplaceFees {
  platformFee: number
  logisticsFee: number
  returnFee?: number
}
