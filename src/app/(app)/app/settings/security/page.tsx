'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { ArrowLeft, Shield, Lock, Key, Smartphone, AlertTriangle, CheckCircle, Eye, EyeOff } from 'lucide-react'
import Link from 'next/link'

export default function SecurityPage() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const activeSessions = [
    {
      id: 1,
      device: 'Chrome - Windows',
      location: 'São Paulo, SP',
      ip: '192.168.1.100',
      lastActive: '2 min atrás',
      current: true
    },
    {
      id: 2,
      device: 'Safari - iPhone',
      location: 'São Paulo, SP',
      ip: '192.168.1.101',
      lastActive: '1 hora atrás',
      current: false
    },
    {
      id: 3,
      device: 'Chrome - Android',
      location: 'Rio de Janeiro, RJ',
      ip: '201.45.123.45',
      lastActive: '2 dias atrás',
      current: false
    }
  ]

  const loginHistory = [
    { date: 'Hoje, 14:30', device: 'Chrome - Windows', location: 'São Paulo, SP', status: 'success' },
    { date: 'Ontem, 09:15', device: 'Safari - iPhone', location: 'São Paulo, SP', status: 'success' },
    { date: '2 dias atrás, 16:45', device: 'Chrome - Android', location: 'Rio de Janeiro, RJ', status: 'success' },
    { date: '3 dias atrás, 22:30', device: 'Firefox - Windows', location: 'Brasília, DF', status: 'failed' }
  ]

  const handleChangePassword = () => {
    console.log('Alterando senha...')
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
  }

  const handleTerminateSession = (sessionId: number) => {
    console.log(`Encerrando sessão ${sessionId}`)
  }

  const handleEnable2FA = () => {
    setTwoFactorEnabled(!twoFactorEnabled)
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
          <h1 className="text-3xl font-bold text-gray-900">Segurança</h1>
          <p className="text-gray-600">Gerencie a segurança da sua conta</p>
        </div>
      </div>

      {/* Security Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold text-green-600">Forte</p>
                <p className="text-sm text-gray-600">Nível de Segurança</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Lock className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">3</p>
                <p className="text-sm text-gray-600">Sessões Ativas</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Key className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">30</p>
                <p className="text-sm text-gray-600">Dias desde última senha</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Change Password */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="w-5 h-5" />
            Alterar Senha
          </CardTitle>
          <CardDescription>Mantenha sua conta segura com uma senha forte</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="currentPassword">Senha Atual</Label>
            <div className="relative">
              <Input
                id="currentPassword"
                type={showCurrentPassword ? 'text' : 'password'}
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
              >
                {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          <div>
            <Label htmlFor="newPassword">Nova Senha</Label>
            <div className="relative">
              <Input
                id="newPassword"
                type={showNewPassword ? 'text' : 'password'}
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3"
                onClick={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          <div>
            <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
            />
          </div>

          <Button onClick={handleChangePassword} className="w-full">
            <Lock className="w-4 h-4 mr-2" />
            Alterar Senha
          </Button>

          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <p className="text-xs text-blue-600">
              💡 <strong>Dica:</strong> Use uma senha com pelo menos 8 caracteres, incluindo letras maiúsculas, 
              minúsculas, números e símbolos.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Two-Factor Authentication */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="w-5 h-5" />
            Autenticação de Dois Fatores (2FA)
          </CardTitle>
          <CardDescription>Adicione uma camada extra de segurança à sua conta</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="2fa-toggle" className="font-medium">Habilitar 2FA</Label>
              <p className="text-sm text-gray-600">
                {twoFactorEnabled ? 'Autenticação de dois fatores ativada' : 'Proteja sua conta com 2FA'}
              </p>
            </div>
            <Switch
              id="2fa-toggle"
              checked={twoFactorEnabled}
              onCheckedChange={handleEnable2FA}
            />
          </div>

          {twoFactorEnabled ? (
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-green-700">2FA Ativado</span>
              </div>
              <p className="text-xs text-green-600">
                Sua conta está protegida com autenticação de dois fatores. 
                Use seu aplicativo autenticador para fazer login.
              </p>
              <Button variant="outline" size="sm" className="mt-3">
                Ver Códigos de Backup
              </Button>
            </div>
          ) : (
            <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-orange-600" />
                <span className="text-sm font-medium text-orange-700">2FA Desativado</span>
              </div>
              <p className="text-xs text-orange-600">
                Sua conta está vulnerável. Ative a autenticação de dois fatores para maior segurança.
              </p>
              <Button size="sm" className="mt-3">
                Configurar 2FA
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Active Sessions */}
      <Card>
        <CardHeader>
          <CardTitle>Sessões Ativas</CardTitle>
          <CardDescription>Dispositivos conectados à sua conta</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activeSessions.map((session) => (
              <div key={session.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Smartphone className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">{session.device}</p>
                    <p className="text-sm text-gray-600">{session.location} • {session.ip}</p>
                    <p className="text-xs text-gray-500">Última atividade: {session.lastActive}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {session.current ? (
                    <Badge variant="default">Sessão Atual</Badge>
                  ) : (
                    <Button 
                      onClick={() => handleTerminateSession(session.id)}
                      variant="destructive" 
                      size="sm"
                    >
                      Encerrar
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Login History */}
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Login</CardTitle>
          <CardDescription>Últimas tentativas de acesso à sua conta</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {loginHistory.map((login, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium">{login.date}</p>
                  <p className="text-sm text-gray-600">{login.device} • {login.location}</p>
                </div>
                
                <Badge variant={login.status === 'success' ? 'default' : 'destructive'}>
                  {login.status === 'success' ? 'Sucesso' : 'Falhou'}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Security Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Recomendações de Segurança
          </CardTitle>
          <CardDescription>Dicas para manter sua conta segura</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2 text-green-600">✅ Implementado</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Senha forte configurada</li>
                <li>• Login via HTTPS</li>
                <li>• Sessões com timeout</li>
                <li>• Monitoramento de atividade</li>
              </ul>
            </div>

            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2 text-orange-600">⚠️ Recomendado</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Ativar autenticação 2FA</li>
                <li>• Revisar sessões ativas</li>
                <li>• Alterar senha regularmente</li>
                <li>• Usar gerenciador de senhas</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
