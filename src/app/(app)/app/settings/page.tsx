'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Settings, User, Building, Bell, Lock, Zap, Link } from 'lucide-react'
import NextLink from 'next/link'

export default function SettingsPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Configurações</h1>
          <p className="text-gray-600">Gerencie suas preferências e integrações</p>
        </div>
      </div>

      {/* Settings Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <NextLink href="/app/settings/profile">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Perfil</CardTitle>
                  <CardDescription>Informações pessoais e preferências</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Gerencie suas informações pessoais, foto de perfil e preferências de idioma.
              </p>
            </CardContent>
          </Card>
        </NextLink>

        <NextLink href="/app/settings/company">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Building className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Empresa</CardTitle>
                  <CardDescription>Dados da empresa e configurações fiscais</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Configure informações da empresa, CNPJ, endereço e configurações fiscais.
              </p>
            </CardContent>
          </Card>
        </NextLink>

        <NextLink href="/app/settings/notifications">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Bell className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Notificações</CardTitle>
                  <CardDescription>Alertas e notificações do sistema</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Configure quando e como receber notificações sobre vendas, estoque e alertas.
              </p>
            </CardContent>
          </Card>
        </NextLink>

        <NextLink href="/app/settings/security">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <Lock className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Segurança</CardTitle>
                  <CardDescription>Senha e autenticação</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Altere sua senha, configure autenticação de dois fatores e gerencie sessões.
              </p>
            </CardContent>
          </Card>
        </NextLink>

        <NextLink href="/app/settings/integrations">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Link className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Integrações</CardTitle>
                  <CardDescription>APIs e conexões externas</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Configure integrações com Mercado Livre, Shopee, Amazon e outras plataformas.
              </p>
            </CardContent>
          </Card>
        </NextLink>

        <NextLink href="/app/settings/automation">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Automação</CardTitle>
                  <CardDescription>Regras e automações inteligentes</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Configure automações para preços, estoque, atendimento e outras operações.
              </p>
            </CardContent>
          </Card>
        </NextLink>
      </div>

      {/* Integration Status */}
      <Card>
        <CardHeader>
          <CardTitle>Status das Integrações</CardTitle>
          <CardDescription>Conexões ativas com marketplaces e serviços</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-blue-600 font-bold text-sm">ML</span>
                </div>
                <div>
                  <p className="font-medium">Mercado Livre</p>
                  <p className="text-sm text-gray-600">Última sincronização: 2 min atrás</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant="default">Conectado</Badge>
                <Button size="sm" variant="outline">Configurar</Button>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <span className="text-orange-600 font-bold text-sm">SP</span>
                </div>
                <div>
                  <p className="font-medium">Shopee</p>
                  <p className="text-sm text-gray-600">Última sincronização: 15 min atrás</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant="default">Conectado</Badge>
                <Button size="sm" variant="outline">Configurar</Button>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <span className="text-gray-600 font-bold text-sm">AM</span>
                </div>
                <div>
                  <p className="font-medium">Amazon</p>
                  <p className="text-sm text-gray-600">Não conectado</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant="outline">Desconectado</Badge>
                <Button size="sm">Conectar</Button>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <span className="text-green-600 font-bold text-sm">BL</span>
                </div>
                <div>
                  <p className="font-medium">Bling ERP</p>
                  <p className="text-sm text-gray-600">Última sincronização: 5 min atrás</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant="default">Conectado</Badge>
                <Button size="sm" variant="outline">Configurar</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Ações Rápidas</CardTitle>
          <CardDescription>Configurações frequentemente utilizadas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-auto p-4 flex flex-col gap-2">
              <Settings className="w-5 h-5" />
              <span>Backup de Dados</span>
            </Button>
            
            <Button variant="outline" className="h-auto p-4 flex flex-col gap-2">
              <Zap className="w-5 h-5" />
              <span>Sincronizar Tudo</span>
            </Button>
            
            <Button variant="outline" className="h-auto p-4 flex flex-col gap-2">
              <Bell className="w-5 h-5" />
              <span>Testar Notificações</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
