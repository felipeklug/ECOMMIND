/**
 * Mercado Livre Alert System
 * Monitors ML integration health and generates alerts for critical issues
 */

import { createSupabaseServerClient } from '@/lib/supabase/server'
import { logSecure } from '@/lib/logger'

export interface AlertRule {
  id: string
  name: string
  description: string
  type: 'stock' | 'sync' | 'performance' | 'questions' | 'health'
  severity: 'low' | 'medium' | 'high' | 'critical'
  conditions: {
    metric: string
    operator: 'gt' | 'lt' | 'eq' | 'gte' | 'lte' | 'contains'
    value: any
    timeframe?: string // e.g., '1h', '24h', '7d'
  }[]
  enabled: boolean
  cooldown_minutes: number // Prevent spam alerts
}

export interface Alert {
  id: string
  company_id: string
  rule_id: string
  title: string
  description: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  type: string
  data: any
  status: 'active' | 'acknowledged' | 'resolved'
  created_at: Date
  acknowledged_at?: Date
  resolved_at?: Date
}

export class MLAlertSystem {
  private supabase: any

  constructor() {
    this.supabase = createSupabaseServerClient()
  }

  // Default alert rules for ML integration
  private getDefaultAlertRules(): AlertRule[] {
    return [
      {
        id: 'ml_low_stock',
        name: 'Estoque Baixo no ML',
        description: 'Produtos com estoque crítico no Mercado Livre',
        type: 'stock',
        severity: 'high',
        conditions: [
          {
            metric: 'available_quantity',
            operator: 'lte',
            value: 5
          },
          {
            metric: 'sales_velocity',
            operator: 'gt',
            value: 0.5,
            timeframe: '7d'
          }
        ],
        enabled: true,
        cooldown_minutes: 60
      },
      {
        id: 'ml_sync_failed',
        name: 'Falha na Sincronização',
        description: 'Produtos com falha na sincronização há mais de 2 horas',
        type: 'sync',
        severity: 'critical',
        conditions: [
          {
            metric: 'last_sync_error',
            operator: 'gt',
            value: '2h'
          }
        ],
        enabled: true,
        cooldown_minutes: 30
      },
      {
        id: 'ml_health_low',
        name: 'Health Score Baixo',
        description: 'Produtos com health score abaixo de 70%',
        type: 'health',
        severity: 'medium',
        conditions: [
          {
            metric: 'health_score',
            operator: 'lt',
            value: 70
          }
        ],
        enabled: true,
        cooldown_minutes: 240 // 4 hours
      },
      {
        id: 'ml_questions_pending',
        name: 'Perguntas Pendentes',
        description: 'Perguntas não respondidas há mais de 4 horas',
        type: 'questions',
        severity: 'high',
        conditions: [
          {
            metric: 'unanswered_questions_age',
            operator: 'gt',
            value: '4h'
          }
        ],
        enabled: true,
        cooldown_minutes: 120
      },
      {
        id: 'ml_listing_paused',
        name: 'Anúncios Pausados',
        description: 'Produtos ativos no sistema mas pausados no ML',
        type: 'performance',
        severity: 'medium',
        conditions: [
          {
            metric: 'internal_active',
            operator: 'eq',
            value: true
          },
          {
            metric: 'ml_status',
            operator: 'eq',
            value: 'paused'
          }
        ],
        enabled: true,
        cooldown_minutes: 180
      }
    ]
  }

  async checkAllAlerts(companyId: string): Promise<Alert[]> {
    const alerts: Alert[] = []
    
    try {
      logSecure.info('Starting ML alert check', { companyId })

      // Get alert rules for this company
      const rules = await this.getAlertRules(companyId)
      
      for (const rule of rules) {
        if (!rule.enabled) continue

        try {
          const ruleAlerts = await this.checkRule(companyId, rule)
          alerts.push(...ruleAlerts)
        } catch (error) {
          logSecure.error('Error checking alert rule', {
            companyId,
            ruleId: rule.id,
            error: error instanceof Error ? error.message : 'Unknown error'
          })
        }
      }

      // Store new alerts
      for (const alert of alerts) {
        await this.storeAlert(alert)
      }

      logSecure.info('ML alert check completed', {
        companyId,
        alertsGenerated: alerts.length
      })

    } catch (error) {
      logSecure.error('Error in ML alert check', {
        companyId,
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }

    return alerts
  }

  private async checkRule(companyId: string, rule: AlertRule): Promise<Alert[]> {
    const alerts: Alert[] = []

    switch (rule.type) {
      case 'stock':
        return await this.checkStockAlerts(companyId, rule)
      case 'sync':
        return await this.checkSyncAlerts(companyId, rule)
      case 'health':
        return await this.checkHealthAlerts(companyId, rule)
      case 'questions':
        return await this.checkQuestionAlerts(companyId, rule)
      case 'performance':
        return await this.checkPerformanceAlerts(companyId, rule)
      default:
        return alerts
    }
  }

  private async checkStockAlerts(companyId: string, rule: AlertRule): Promise<Alert[]> {
    const alerts: Alert[] = []

    // Get products with low stock
    const { data: products } = await this.supabase
      .from('meli_product_summary')
      .select('*')
      .eq('company_id', companyId)
      .lte('available_quantity', 5)
      .eq('meli_status', 'active')

    if (!products) return alerts

    for (const product of products) {
      // Check if alert already exists and is not resolved
      const existingAlert = await this.getExistingAlert(
        companyId, 
        rule.id, 
        `stock_${product.sku}`
      )

      if (existingAlert && existingAlert.status === 'active') {
        continue // Skip if alert already active
      }

      // Check cooldown
      if (existingAlert && this.isInCooldown(existingAlert, rule.cooldown_minutes)) {
        continue
      }

      alerts.push({
        id: `${rule.id}_${product.sku}_${Date.now()}`,
        company_id: companyId,
        rule_id: rule.id,
        title: `Estoque baixo: ${product.title}`,
        description: `Produto ${product.sku} com apenas ${product.available_quantity} unidades disponíveis no ML`,
        severity: rule.severity,
        type: rule.type,
        data: {
          sku: product.sku,
          meli_id: product.meli_id,
          available_quantity: product.available_quantity,
          title: product.title
        },
        status: 'active',
        created_at: new Date()
      })
    }

    return alerts
  }

  private async checkSyncAlerts(companyId: string, rule: AlertRule): Promise<Alert[]> {
    const alerts: Alert[] = []

    // Get products with sync errors
    const { data: mappings } = await this.supabase
      .from('meli_listing_mapping')
      .select('*')
      .eq('company_id', companyId)
      .not('sync_errors', 'is', null)
      .lt('last_synced_at', new Date(Date.now() - 2 * 60 * 60 * 1000)) // 2 hours ago

    if (!mappings) return alerts

    for (const mapping of mappings) {
      const existingAlert = await this.getExistingAlert(
        companyId,
        rule.id,
        `sync_${mapping.internal_sku}`
      )

      if (existingAlert && existingAlert.status === 'active') {
        continue
      }

      if (existingAlert && this.isInCooldown(existingAlert, rule.cooldown_minutes)) {
        continue
      }

      alerts.push({
        id: `${rule.id}_${mapping.internal_sku}_${Date.now()}`,
        company_id: companyId,
        rule_id: rule.id,
        title: `Falha na sincronização: ${mapping.internal_sku}`,
        description: `Produto ${mapping.internal_sku} com falha na sincronização há mais de 2 horas`,
        severity: rule.severity,
        type: rule.type,
        data: {
          sku: mapping.internal_sku,
          meli_id: mapping.meli_id,
          last_synced_at: mapping.last_synced_at,
          sync_errors: mapping.sync_errors
        },
        status: 'active',
        created_at: new Date()
      })
    }

    return alerts
  }

  private async checkHealthAlerts(companyId: string, rule: AlertRule): Promise<Alert[]> {
    const alerts: Alert[] = []

    // Get products with low health score
    const { data: products } = await this.supabase
      .from('meli_product_summary')
      .select('*')
      .eq('company_id', companyId)
      .lt('meli_health', 70)
      .eq('meli_status', 'active')

    if (!products) return alerts

    for (const product of products) {
      const existingAlert = await this.getExistingAlert(
        companyId,
        rule.id,
        `health_${product.sku}`
      )

      if (existingAlert && existingAlert.status === 'active') {
        continue
      }

      if (existingAlert && this.isInCooldown(existingAlert, rule.cooldown_minutes)) {
        continue
      }

      alerts.push({
        id: `${rule.id}_${product.sku}_${Date.now()}`,
        company_id: companyId,
        rule_id: rule.id,
        title: `Health baixo: ${product.title}`,
        description: `Produto ${product.sku} com health score de ${product.meli_health}%`,
        severity: rule.severity,
        type: rule.type,
        data: {
          sku: product.sku,
          meli_id: product.meli_id,
          health_score: product.meli_health,
          title: product.title
        },
        status: 'active',
        created_at: new Date()
      })
    }

    return alerts
  }

  private async checkQuestionAlerts(companyId: string, rule: AlertRule): Promise<Alert[]> {
    const alerts: Alert[] = []

    // Get unanswered questions older than 4 hours
    const { data: questions } = await this.supabase
      .from('meli_questions')
      .select('*')
      .eq('company_id', companyId)
      .eq('status', 'unanswered')
      .lt('date_created', new Date(Date.now() - 4 * 60 * 60 * 1000))

    if (!questions || questions.length === 0) return alerts

    // Group alert for multiple questions
    const existingAlert = await this.getExistingAlert(
      companyId,
      rule.id,
      'questions_pending'
    )

    if (existingAlert && existingAlert.status === 'active') {
      return alerts
    }

    if (existingAlert && this.isInCooldown(existingAlert, rule.cooldown_minutes)) {
      return alerts
    }

    alerts.push({
      id: `${rule.id}_questions_${Date.now()}`,
      company_id: companyId,
      rule_id: rule.id,
      title: `${questions.length} perguntas pendentes`,
      description: `Você tem ${questions.length} perguntas não respondidas há mais de 4 horas`,
      severity: rule.severity,
      type: rule.type,
      data: {
        question_count: questions.length,
        oldest_question: questions[0]?.date_created,
        questions: questions.map(q => ({
          id: q.meli_question_id,
          item_id: q.meli_item_id,
          text: q.question_text,
          date: q.date_created
        }))
      },
      status: 'active',
      created_at: new Date()
    })

    return alerts
  }

  private async checkPerformanceAlerts(companyId: string, rule: AlertRule): Promise<Alert[]> {
    const alerts: Alert[] = []

    // Get products that are active internally but paused on ML
    const { data: products } = await this.supabase
      .from('meli_product_summary')
      .select('*')
      .eq('company_id', companyId)
      .eq('active', true)
      .eq('meli_status', 'paused')

    if (!products || products.length === 0) return alerts

    // Group alert for multiple products
    const existingAlert = await this.getExistingAlert(
      companyId,
      rule.id,
      'listings_paused'
    )

    if (existingAlert && existingAlert.status === 'active') {
      return alerts
    }

    if (existingAlert && this.isInCooldown(existingAlert, rule.cooldown_minutes)) {
      return alerts
    }

    alerts.push({
      id: `${rule.id}_paused_${Date.now()}`,
      company_id: companyId,
      rule_id: rule.id,
      title: `${products.length} produtos pausados no ML`,
      description: `Você tem ${products.length} produtos ativos no sistema mas pausados no Mercado Livre`,
      severity: rule.severity,
      type: rule.type,
      data: {
        product_count: products.length,
        products: products.map(p => ({
          sku: p.sku,
          meli_id: p.meli_id,
          title: p.title
        }))
      },
      status: 'active',
      created_at: new Date()
    })

    return alerts
  }

  private async getAlertRules(companyId: string): Promise<AlertRule[]> {
    // For now, return default rules
    // In the future, this could be customizable per company
    return this.getDefaultAlertRules()
  }

  private async getExistingAlert(companyId: string, ruleId: string, identifier: string) {
    // This would query the alerts table
    // For now, return null (no existing alerts)
    return null
  }

  private isInCooldown(alert: Alert, cooldownMinutes: number): boolean {
    if (!alert.created_at) return false
    
    const cooldownMs = cooldownMinutes * 60 * 1000
    const timeSinceAlert = Date.now() - alert.created_at.getTime()
    
    return timeSinceAlert < cooldownMs
  }

  private async storeAlert(alert: Alert): Promise<void> {
    // This would store the alert in the database
    // For now, just log it
    logSecure.info('ML Alert generated', {
      companyId: alert.company_id,
      ruleId: alert.rule_id,
      title: alert.title,
      severity: alert.severity
    })
  }

  async acknowledgeAlert(alertId: string, userId: string): Promise<void> {
    // Mark alert as acknowledged
    logSecure.info('Alert acknowledged', { alertId, userId })
  }

  async resolveAlert(alertId: string, userId: string): Promise<void> {
    // Mark alert as resolved
    logSecure.info('Alert resolved', { alertId, userId })
  }
}
