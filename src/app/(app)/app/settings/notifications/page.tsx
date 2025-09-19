'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowLeft, Bell, Mail, MessageSquare, Save, Smartphone } from 'lucide-react'
import Link from 'next/link'

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState({
    email: {
      enabled: true,
      newOrders: true,
      lowStock: true,
      paymentReceived: true,
      customerMessages: true,
      systemUpdates: false,
      marketingEmails: false
    },
    push: {
      enabled: true,
      newOrders: true,
      lowStock: true,
      paymentReceived: false,
      customerMessages: true,
      systemUpdates: true
    },
    whatsapp: {
      enabled: true,
      newOrders: true,
      lowStock: true,
      paymentReceived: true,
      customerMessages: false
    },
    frequency: {
      email: 'immediate',
      push: 'immediate',
      whatsapp: 'daily'
    }
  })

  const handleSave = () => {
    console.log('Salvando configurações de notificação:', notifications)
  }

  const updateEmailSetting = (key: string, value: boolean) => {
    setNotifications(prev => ({
      ...prev,
      email: { ...prev.email, [key]: value }
    }))
  }

  const updatePushSetting = (key: string, value: boolean) => {
    setNotifications(prev => ({
      ...prev,
      push: { ...prev.push, [key]: value }
    }))
  }

  const updateWhatsAppSetting = (key: string, value: boolean) => {
    setNotifications(prev => ({
      ...prev,
      whatsapp: { ...prev.whatsapp, [key]: value }
    }))
  }

  const updateFrequency = (channel: string, value: string) => {
    setNotifications(prev => ({
      ...prev,
      frequency: { ...prev.frequency, [channel]: value }
    }))
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/app/settings">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">Notificações</h1>
          <p className="text-gray-600">Configure como e quando receber notificações</p>
        </div>
        <Button onClick={handleSave}>
          <Save className="w-4 h-4 mr-2" />
          Salvar
        </Button>
      </div>

      {/* Email Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Notificações por E-mail
          </CardTitle>
          <CardDescription>Configure quais eventos devem gerar e-mails</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="email-enabled" className="font-medium">Habilitar E-mail</Label>
              <p className="text-sm text-gray-600">Ativar/desativar todas as notificações por e-mail</p>
            </div>
            <Switch
              id="email-enabled"
              checked={notifications.email.enabled}
              onCheckedChange={(checked) => updateEmailSetting('enabled', checked)}
            />
          </div>

          {notifications.email.enabled && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="email-orders">Novos Pedidos</Label>
                  <Switch
                    id="email-orders"
                    checked={notifications.email.newOrders}
                    onCheckedChange={(checked) => updateEmailSetting('newOrders', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="email-stock">Estoque Baixo</Label>
                  <Switch
                    id="email-stock"
                    checked={notifications.email.lowStock}
                    onCheckedChange={(checked) => updateEmailSetting('lowStock', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="email-payment">Pagamentos Recebidos</Label>
                  <Switch
                    id="email-payment"
                    checked={notifications.email.paymentReceived}
                    onCheckedChange={(checked) => updateEmailSetting('paymentReceived', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="email-messages">Mensagens de Clientes</Label>
                  <Switch
                    id="email-messages"
                    checked={notifications.email.customerMessages}
                    onCheckedChange={(checked) => updateEmailSetting('customerMessages', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="email-updates">Atualizações do Sistema</Label>
                  <Switch
                    id="email-updates"
                    checked={notifications.email.systemUpdates}
                    onCheckedChange={(checked) => updateEmailSetting('systemUpdates', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="email-marketing">E-mails de Marketing</Label>
                  <Switch
                    id="email-marketing"
                    checked={notifications.email.marketingEmails}
                    onCheckedChange={(checked) => updateEmailSetting('marketingEmails', checked)}
                  />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Label htmlFor="email-frequency">Frequência:</Label>
                <Select value={notifications.frequency.email} onValueChange={(value) => updateFrequency('email', value)}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="immediate">Imediato</SelectItem>
                    <SelectItem value="hourly">A cada hora</SelectItem>
                    <SelectItem value="daily">Diário</SelectItem>
                    <SelectItem value="weekly">Semanal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Push Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="w-5 h-5" />
            Notificações Push
          </CardTitle>
          <CardDescription>Notificações no navegador e dispositivos móveis</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="push-enabled" className="font-medium">Habilitar Push</Label>
              <p className="text-sm text-gray-600">Ativar/desativar notificações push</p>
            </div>
            <Switch
              id="push-enabled"
              checked={notifications.push.enabled}
              onCheckedChange={(checked) => updatePushSetting('enabled', checked)}
            />
          </div>

          {notifications.push.enabled && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="push-orders">Novos Pedidos</Label>
                  <Switch
                    id="push-orders"
                    checked={notifications.push.newOrders}
                    onCheckedChange={(checked) => updatePushSetting('newOrders', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="push-stock">Estoque Baixo</Label>
                  <Switch
                    id="push-stock"
                    checked={notifications.push.lowStock}
                    onCheckedChange={(checked) => updatePushSetting('lowStock', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="push-payment">Pagamentos Recebidos</Label>
                  <Switch
                    id="push-payment"
                    checked={notifications.push.paymentReceived}
                    onCheckedChange={(checked) => updatePushSetting('paymentReceived', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="push-messages">Mensagens de Clientes</Label>
                  <Switch
                    id="push-messages"
                    checked={notifications.push.customerMessages}
                    onCheckedChange={(checked) => updatePushSetting('customerMessages', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="push-updates">Atualizações do Sistema</Label>
                  <Switch
                    id="push-updates"
                    checked={notifications.push.systemUpdates}
                    onCheckedChange={(checked) => updatePushSetting('systemUpdates', checked)}
                  />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Label htmlFor="push-frequency">Frequência:</Label>
                <Select value={notifications.frequency.push} onValueChange={(value) => updateFrequency('push', value)}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="immediate">Imediato</SelectItem>
                    <SelectItem value="hourly">A cada hora</SelectItem>
                    <SelectItem value="daily">Diário</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* WhatsApp Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Notificações WhatsApp
          </CardTitle>
          <CardDescription>Receba alertas importantes via WhatsApp</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="whatsapp-enabled" className="font-medium">Habilitar WhatsApp</Label>
              <p className="text-sm text-gray-600">Ativar/desativar notificações via WhatsApp</p>
            </div>
            <Switch
              id="whatsapp-enabled"
              checked={notifications.whatsapp.enabled}
              onCheckedChange={(checked) => updateWhatsAppSetting('enabled', checked)}
            />
          </div>

          {notifications.whatsapp.enabled && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="whatsapp-orders">Novos Pedidos</Label>
                  <Switch
                    id="whatsapp-orders"
                    checked={notifications.whatsapp.newOrders}
                    onCheckedChange={(checked) => updateWhatsAppSetting('newOrders', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="whatsapp-stock">Estoque Baixo</Label>
                  <Switch
                    id="whatsapp-stock"
                    checked={notifications.whatsapp.lowStock}
                    onCheckedChange={(checked) => updateWhatsAppSetting('lowStock', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="whatsapp-payment">Pagamentos Recebidos</Label>
                  <Switch
                    id="whatsapp-payment"
                    checked={notifications.whatsapp.paymentReceived}
                    onCheckedChange={(checked) => updateWhatsAppSetting('paymentReceived', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="whatsapp-messages">Mensagens de Clientes</Label>
                  <Switch
                    id="whatsapp-messages"
                    checked={notifications.whatsapp.customerMessages}
                    onCheckedChange={(checked) => updateWhatsAppSetting('customerMessages', checked)}
                  />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Label htmlFor="whatsapp-frequency">Frequência:</Label>
                <Select value={notifications.frequency.whatsapp} onValueChange={(value) => updateFrequency('whatsapp', value)}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="immediate">Imediato</SelectItem>
                    <SelectItem value="daily">Diário</SelectItem>
                    <SelectItem value="weekly">Semanal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Notification History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Histórico de Notificações
          </CardTitle>
          <CardDescription>Últimas notificações enviadas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { type: 'Novo Pedido', message: 'Pedido #ML-123456 recebido', time: '2 min atrás', channel: 'E-mail' },
              { type: 'Estoque Baixo', message: 'Produto XYZ com estoque baixo', time: '1 hora atrás', channel: 'WhatsApp' },
              { type: 'Pagamento', message: 'Pagamento de R$ 299,90 recebido', time: '3 horas atrás', channel: 'Push' },
              { type: 'Mensagem', message: 'Nova mensagem de cliente', time: '5 horas atrás', channel: 'E-mail' }
            ].map((notification, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium">{notification.type}</p>
                  <p className="text-sm text-gray-600">{notification.message}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">{notification.time}</p>
                  <p className="text-xs text-gray-400">{notification.channel}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
