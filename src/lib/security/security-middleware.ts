/**
 * Security Middleware for ECOMMIND
 * Intercepts and audits all sensitive operations
 */

import { NextRequest, NextResponse } from 'next/server'
import { AuditLogger } from './audit-logger'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { rateLimit } from '@/lib/rate-limit'

export interface SecurityContext {
  company_id: string
  user_id?: string
  ip_address?: string
  user_agent?: string
  session_id?: string
  request_id: string
}

export class SecurityMiddleware {
  private auditLogger: AuditLogger

  constructor() {
    this.auditLogger = new AuditLogger()
  }

  /**
   * Validate and audit ML OAuth operations
   */
  async validateMeliOAuth(
    request: NextRequest,
    context: SecurityContext,
    operation: 'connect' | 'callback' | 'refresh' | 'disconnect'
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Rate limiting for OAuth operations
      const rateLimitResult = await rateLimit(
        `meli_oauth_${context.company_id}`,
        10, // 10 attempts
        60 * 15 // per 15 minutes
      )

      if (!rateLimitResult.success) {
        await this.auditLogger.logOAuthFlow({
          company_id: context.company_id,
          user_id: context.user_id,
          action: 'oauth_error',
          provider: 'mercado_livre',
          ip_address: context.ip_address,
          user_agent: context.user_agent,
          success: false,
          error: 'Rate limit exceeded',
          session_id: context.session_id
        })

        return { success: false, error: 'Too many OAuth attempts. Please try again later.' }
      }

      // Log OAuth operation
      await this.auditLogger.logOAuthFlow({
        company_id: context.company_id,
        user_id: context.user_id,
        action: `oauth_${operation}` as any,
        provider: 'mercado_livre',
        ip_address: context.ip_address,
        user_agent: context.user_agent,
        success: true,
        session_id: context.session_id
      })

      return { success: true }

    } catch (error) {
      await this.auditLogger.logOAuthFlow({
        company_id: context.company_id,
        user_id: context.user_id,
        action: 'oauth_error',
        provider: 'mercado_livre',
        ip_address: context.ip_address,
        user_agent: context.user_agent,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        session_id: context.session_id
      })

      return { success: false, error: 'OAuth validation failed' }
    }
  }

  /**
   * Validate and audit ML token access
   */
  async validateMeliTokenAccess(
    context: SecurityContext,
    operation: 'read' | 'write' | 'refresh'
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Rate limiting for token operations
      const rateLimitResult = await rateLimit(
        `meli_token_${context.company_id}`,
        100, // 100 token operations
        60 * 60 // per hour
      )

      if (!rateLimitResult.success) {
        await this.auditLogger.logMeliTokenAccess({
          company_id: context.company_id,
          user_id: context.user_id,
          action: 'token_accessed',
          ip_address: context.ip_address,
          user_agent: context.user_agent,
          success: false,
          error: 'Rate limit exceeded',
          session_id: context.session_id
        })

        return { success: false, error: 'Token access rate limit exceeded' }
      }

      // Log token access
      await this.auditLogger.logMeliTokenAccess({
        company_id: context.company_id,
        user_id: context.user_id,
        action: operation === 'read' ? 'token_accessed' : 
                operation === 'write' ? 'token_created' : 'token_refreshed',
        ip_address: context.ip_address,
        user_agent: context.user_agent,
        success: true,
        session_id: context.session_id
      })

      return { success: true }

    } catch (error) {
      await this.auditLogger.logMeliTokenAccess({
        company_id: context.company_id,
        user_id: context.user_id,
        action: 'token_accessed',
        ip_address: context.ip_address,
        user_agent: context.user_agent,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        session_id: context.session_id
      })

      return { success: false, error: 'Token access validation failed' }
    }
  }

  /**
   * Validate and audit ML data operations
   */
  async validateMeliDataOperation(
    context: SecurityContext,
    operation: {
      action: 'sync' | 'export' | 'view' | 'modify'
      data_type: 'orders' | 'products' | 'customers' | 'analytics' | 'fees'
      record_count?: number
    }
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Special validation for bulk operations
      if (operation.action === 'export' && operation.record_count && operation.record_count > 50000) {
        // Require additional validation for large exports
        const rateLimitResult = await rateLimit(
          `bulk_export_${context.company_id}`,
          1, // 1 large export
          60 * 60 * 24 // per day
        )

        if (!rateLimitResult.success) {
          await this.auditLogger.logMeliDataAccess({
            company_id: context.company_id,
            user_id: context.user_id,
            action: 'data_export',
            data_type: operation.data_type,
            record_count: operation.record_count,
            ip_address: context.ip_address,
            user_agent: context.user_agent,
            success: false,
            error: 'Bulk export rate limit exceeded',
            session_id: context.session_id
          })

          return { success: false, error: 'Large export limit exceeded. Please contact support.' }
        }
      }

      // Rate limiting for data operations
      const rateLimitResult = await rateLimit(
        `meli_data_${context.company_id}`,
        1000, // 1000 data operations
        60 * 60 // per hour
      )

      if (!rateLimitResult.success) {
        await this.auditLogger.logMeliDataAccess({
          company_id: context.company_id,
          user_id: context.user_id,
          action: `data_${operation.action}` as any,
          data_type: operation.data_type,
          record_count: operation.record_count,
          ip_address: context.ip_address,
          user_agent: context.user_agent,
          success: false,
          error: 'Data operation rate limit exceeded',
          session_id: context.session_id
        })

        return { success: false, error: 'Data operation rate limit exceeded' }
      }

      // Log data operation
      await this.auditLogger.logMeliDataAccess({
        company_id: context.company_id,
        user_id: context.user_id,
        action: `data_${operation.action}` as any,
        data_type: operation.data_type,
        record_count: operation.record_count,
        ip_address: context.ip_address,
        user_agent: context.user_agent,
        success: true,
        session_id: context.session_id
      })

      return { success: true }

    } catch (error) {
      await this.auditLogger.logMeliDataAccess({
        company_id: context.company_id,
        user_id: context.user_id,
        action: `data_${operation.action}` as any,
        data_type: operation.data_type,
        record_count: operation.record_count,
        ip_address: context.ip_address,
        user_agent: context.user_agent,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        session_id: context.session_id
      })

      return { success: false, error: 'Data operation validation failed' }
    }
  }

  /**
   * Validate API access and log
   */
  async validateApiAccess(
    request: NextRequest,
    context: SecurityContext,
    endpoint: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Rate limiting for API calls
      const rateLimitResult = await rateLimit(
        `api_${context.company_id}`,
        5000, // 5000 API calls
        60 * 60 // per hour
      )

      if (!rateLimitResult.success) {
        await this.auditLogger.logApiAccess({
          company_id: context.company_id,
          user_id: context.user_id,
          action: 'api_call',
          endpoint,
          method: request.method,
          response_status: 429,
          ip_address: context.ip_address,
          user_agent: context.user_agent,
          success: false,
          error: 'API rate limit exceeded',
          session_id: context.session_id
        })

        return { success: false, error: 'API rate limit exceeded' }
      }

      return { success: true }

    } catch (error) {
      return { success: false, error: 'API validation failed' }
    }
  }

  /**
   * Log API response
   */
  async logApiResponse(
    context: SecurityContext,
    endpoint: string,
    method: string,
    responseStatus: number,
    success: boolean,
    error?: string
  ) {
    await this.auditLogger.logApiAccess({
      company_id: context.company_id,
      user_id: context.user_id,
      action: 'api_call',
      endpoint,
      method,
      response_status: responseStatus,
      ip_address: context.ip_address,
      user_agent: context.user_agent,
      success,
      error,
      session_id: context.session_id
    })
  }

  /**
   * Extract security context from request
   */
  async extractSecurityContext(request: NextRequest): Promise<SecurityContext | null> {
    try {
      const supabase = createSupabaseServerClient()
      
      // Get user from session
      const { data: { user }, error } = await supabase.auth.getUser()
      
      if (error || !user) {
        return null
      }

      // Get user's company
      const { data: profile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', user.id)
        .single()

      if (!profile?.company_id) {
        return null
      }

      // Extract request metadata
      const ip_address = request.headers.get('x-forwarded-for') || 
                        request.headers.get('x-real-ip') || 
                        'unknown'
      
      const user_agent = request.headers.get('user-agent') || 'unknown'
      
      const session_id = request.headers.get('x-session-id') || 
                        request.cookies.get('session-id')?.value ||
                        'unknown'

      return {
        company_id: profile.company_id,
        user_id: user.id,
        ip_address,
        user_agent,
        session_id,
        request_id: crypto.randomUUID()
      }

    } catch (error) {
      console.error('Failed to extract security context:', error)
      return null
    }
  }

  /**
   * Check for suspicious activity
   */
  async checkSuspiciousActivity(context: SecurityContext): Promise<{
    suspicious: boolean
    alerts: Array<{ type: string; description: string; risk_score: number }>
  }> {
    try {
      const supabase = createSupabaseServerClient()
      
      const { data: alerts } = await supabase
        .rpc('detect_suspicious_activity', {
          p_company_id: context.company_id,
          p_hours_back: 24
        })

      const suspicious = alerts && alerts.some((alert: any) => alert.risk_score > 80)

      return {
        suspicious: !!suspicious,
        alerts: alerts || []
      }

    } catch (error) {
      console.error('Failed to check suspicious activity:', error)
      return { suspicious: false, alerts: [] }
    }
  }
}
