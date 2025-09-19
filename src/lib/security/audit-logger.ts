/**
 * Audit Logger for ECOMMIND Security
 * Logs all sensitive operations for compliance and security monitoring
 */

import { createSupabaseServerClient } from '@/lib/supabase/server'
import { maskSensitiveData } from '@/lib/crypto'

export interface AuditLogEntry {
  id?: string
  company_id: string
  user_id?: string
  action: string
  resource_type: 'meli_token' | 'meli_data' | 'customer_data' | 'sales_data' | 'api_access' | 'oauth_flow'
  resource_id?: string
  details: Record<string, any>
  ip_address?: string
  user_agent?: string
  success: boolean
  error_message?: string
  risk_level: 'low' | 'medium' | 'high' | 'critical'
  timestamp: Date
  session_id?: string
}

export class AuditLogger {
  private supabase: any

  constructor() {
    this.supabase = createSupabaseServerClient()
  }

  /**
   * Log ML OAuth token operations
   */
  async logMeliTokenAccess(params: {
    company_id: string
    user_id?: string
    action: 'token_created' | 'token_accessed' | 'token_refreshed' | 'token_revoked'
    token_id?: string
    ip_address?: string
    user_agent?: string
    success: boolean
    error?: string
    session_id?: string
  }) {
    const entry: AuditLogEntry = {
      company_id: params.company_id,
      user_id: params.user_id,
      action: params.action,
      resource_type: 'meli_token',
      resource_id: params.token_id,
      details: {
        action_type: params.action,
        token_masked: params.token_id ? maskSensitiveData(params.token_id) : null
      },
      ip_address: params.ip_address,
      user_agent: params.user_agent,
      success: params.success,
      error_message: params.error,
      risk_level: params.action === 'token_accessed' ? 'medium' : 'high',
      timestamp: new Date(),
      session_id: params.session_id
    }

    await this.writeAuditLog(entry)
  }

  /**
   * Log ML data access operations
   */
  async logMeliDataAccess(params: {
    company_id: string
    user_id?: string
    action: 'data_sync' | 'data_export' | 'data_view' | 'data_modify'
    data_type: 'orders' | 'products' | 'customers' | 'analytics' | 'fees'
    record_count?: number
    ip_address?: string
    user_agent?: string
    success: boolean
    error?: string
    session_id?: string
  }) {
    const riskLevel = this.calculateDataAccessRisk(params.action, params.data_type, params.record_count)

    const entry: AuditLogEntry = {
      company_id: params.company_id,
      user_id: params.user_id,
      action: params.action,
      resource_type: 'meli_data',
      details: {
        data_type: params.data_type,
        record_count: params.record_count,
        action_type: params.action
      },
      ip_address: params.ip_address,
      user_agent: params.user_agent,
      success: params.success,
      error_message: params.error,
      risk_level: riskLevel,
      timestamp: new Date(),
      session_id: params.session_id
    }

    await this.writeAuditLog(entry)
  }

  /**
   * Log customer data access
   */
  async logCustomerDataAccess(params: {
    company_id: string
    user_id?: string
    action: 'view_customer' | 'export_customers' | 'modify_customer'
    customer_id?: string
    customer_count?: number
    ip_address?: string
    user_agent?: string
    success: boolean
    error?: string
    session_id?: string
  }) {
    const entry: AuditLogEntry = {
      company_id: params.company_id,
      user_id: params.user_id,
      action: params.action,
      resource_type: 'customer_data',
      resource_id: params.customer_id,
      details: {
        customer_id_masked: params.customer_id ? maskSensitiveData(params.customer_id) : null,
        customer_count: params.customer_count,
        action_type: params.action
      },
      ip_address: params.ip_address,
      user_agent: params.user_agent,
      success: params.success,
      error_message: params.error,
      risk_level: params.action === 'export_customers' ? 'high' : 'medium',
      timestamp: new Date(),
      session_id: params.session_id
    }

    await this.writeAuditLog(entry)
  }

  /**
   * Log sales data access
   */
  async logSalesDataAccess(params: {
    company_id: string
    user_id?: string
    action: 'view_sales' | 'export_sales' | 'analytics_access'
    date_range?: { start: Date; end: Date }
    record_count?: number
    ip_address?: string
    user_agent?: string
    success: boolean
    error?: string
    session_id?: string
  }) {
    const entry: AuditLogEntry = {
      company_id: params.company_id,
      user_id: params.user_id,
      action: params.action,
      resource_type: 'sales_data',
      details: {
        date_range: params.date_range,
        record_count: params.record_count,
        action_type: params.action
      },
      ip_address: params.ip_address,
      user_agent: params.user_agent,
      success: params.success,
      error_message: params.error,
      risk_level: params.action === 'export_sales' ? 'high' : 'low',
      timestamp: new Date(),
      session_id: params.session_id
    }

    await this.writeAuditLog(entry)
  }

  /**
   * Log API access attempts
   */
  async logApiAccess(params: {
    company_id: string
    user_id?: string
    action: 'api_call' | 'webhook_received' | 'oauth_callback'
    endpoint: string
    method: string
    response_status: number
    ip_address?: string
    user_agent?: string
    success: boolean
    error?: string
    session_id?: string
  }) {
    const riskLevel = this.calculateApiAccessRisk(params.endpoint, params.response_status)

    const entry: AuditLogEntry = {
      company_id: params.company_id,
      user_id: params.user_id,
      action: params.action,
      resource_type: 'api_access',
      details: {
        endpoint: params.endpoint,
        method: params.method,
        response_status: params.response_status,
        action_type: params.action
      },
      ip_address: params.ip_address,
      user_agent: params.user_agent,
      success: params.success,
      error_message: params.error,
      risk_level: riskLevel,
      timestamp: new Date(),
      session_id: params.session_id
    }

    await this.writeAuditLog(entry)
  }

  /**
   * Log OAuth flow events
   */
  async logOAuthFlow(params: {
    company_id: string
    user_id?: string
    action: 'oauth_start' | 'oauth_callback' | 'oauth_success' | 'oauth_error' | 'token_refresh'
    provider: 'mercado_livre' | 'bling'
    ip_address?: string
    user_agent?: string
    success: boolean
    error?: string
    session_id?: string
  }) {
    const entry: AuditLogEntry = {
      company_id: params.company_id,
      user_id: params.user_id,
      action: params.action,
      resource_type: 'oauth_flow',
      details: {
        provider: params.provider,
        action_type: params.action
      },
      ip_address: params.ip_address,
      user_agent: params.user_agent,
      success: params.success,
      error_message: params.error,
      risk_level: params.success ? 'medium' : 'high',
      timestamp: new Date(),
      session_id: params.session_id
    }

    await this.writeAuditLog(entry)
  }

  /**
   * Get audit logs for a company
   */
  async getAuditLogs(params: {
    company_id: string
    start_date?: Date
    end_date?: Date
    resource_type?: string
    risk_level?: string
    user_id?: string
    limit?: number
    offset?: number
  }) {
    let query = this.supabase
      .from('audit_logs')
      .select('*')
      .eq('company_id', params.company_id)
      .order('timestamp', { ascending: false })

    if (params.start_date) {
      query = query.gte('timestamp', params.start_date.toISOString())
    }

    if (params.end_date) {
      query = query.lte('timestamp', params.end_date.toISOString())
    }

    if (params.resource_type) {
      query = query.eq('resource_type', params.resource_type)
    }

    if (params.risk_level) {
      query = query.eq('risk_level', params.risk_level)
    }

    if (params.user_id) {
      query = query.eq('user_id', params.user_id)
    }

    if (params.limit) {
      query = query.limit(params.limit)
    }

    if (params.offset) {
      query = query.range(params.offset, params.offset + (params.limit || 50) - 1)
    }

    const { data, error } = await query

    if (error) {
      throw new Error(`Failed to fetch audit logs: ${error.message}`)
    }

    return data
  }

  /**
   * Write audit log entry to database
   */
  private async writeAuditLog(entry: AuditLogEntry) {
    try {
      const { error } = await this.supabase
        .from('audit_logs')
        .insert(entry)

      if (error) {
        console.error('Failed to write audit log:', error)
        // Don't throw error to avoid breaking the main operation
      }
    } catch (error) {
      console.error('Audit logging error:', error)
      // Log to external service or file system as fallback
    }
  }

  /**
   * Calculate risk level for data access operations
   */
  private calculateDataAccessRisk(
    action: string, 
    dataType: string, 
    recordCount?: number
  ): 'low' | 'medium' | 'high' | 'critical' {
    if (action === 'data_export') {
      if (recordCount && recordCount > 10000) return 'critical'
      if (recordCount && recordCount > 1000) return 'high'
      return 'medium'
    }

    if (action === 'data_modify') {
      return 'high'
    }

    if (dataType === 'customers' || dataType === 'orders') {
      return 'medium'
    }

    return 'low'
  }

  /**
   * Calculate risk level for API access
   */
  private calculateApiAccessRisk(endpoint: string, responseStatus: number): 'low' | 'medium' | 'high' | 'critical' {
    if (responseStatus >= 400) {
      return 'medium' // Failed requests are suspicious
    }

    if (endpoint.includes('/oauth/') || endpoint.includes('/token')) {
      return 'high' // OAuth endpoints are sensitive
    }

    if (endpoint.includes('/export') || endpoint.includes('/download')) {
      return 'medium' // Data export endpoints
    }

    return 'low'
  }
}
