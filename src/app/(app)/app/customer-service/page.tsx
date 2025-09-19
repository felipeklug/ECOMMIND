'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MessageSquare, Phone, Star, Clock, User, CheckCircle } from 'lucide-react'

export default function CustomerServicePage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Atendimento ao Cliente</h1>
          <p className="text-gray-600">Central de atendimento e gestão de tickets</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <MessageSquare className="w-4 h-4 mr-2" />
            WhatsApp
          </Button>
          <Button size="sm">
            <Phone className="w-4 h-4 mr-2" />
            Novo Ticket
          </Button>
        </div>
      </div>

      {/* Service KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tickets Abertos</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">47</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-red-600">+3</span> desde ontem
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tempo Médio</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2h 15m</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">-15m</span> vs ontem
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Satisfação</CardTitle>
            <Star className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.8</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+0.2</span> vs semana anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa Resolução</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">94%</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+2%</span> vs mês anterior
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Active Tickets */}
      <Card>
        <CardHeader>
          <CardTitle>Tickets Ativos</CardTitle>
          <CardDescription>Atendimentos em andamento que precisam de atenção</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg bg-red-50">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="font-medium">João Silva - Problema com entrega</p>
                  <p className="text-sm text-gray-600">Mercado Livre • Pedido #ML123456</p>
                  <p className="text-xs text-gray-500">Aberto há 4h 30m</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant="destructive">Urgente</Badge>
                <Button size="sm" variant="outline">Responder</Button>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg bg-orange-50">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="font-medium">Maria Santos - Dúvida sobre produto</p>
                  <p className="text-sm text-gray-600">WhatsApp • Produto: Smartphone XYZ</p>
                  <p className="text-xs text-gray-500">Aberto há 2h 15m</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant="secondary">Médio</Badge>
                <Button size="sm" variant="outline">Responder</Button>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium">Carlos Oliveira - Solicitação de troca</p>
                  <p className="text-sm text-gray-600">Shopee • Pedido #SP789012</p>
                  <p className="text-xs text-gray-500">Aberto há 1h 45m</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant="outline">Baixo</Badge>
                <Button size="sm" variant="outline">Responder</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Channel Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Performance por Canal</CardTitle>
          <CardDescription>Métricas de atendimento por canal de comunicação</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-green-600" />
                <div>
                  <p className="font-medium">WhatsApp Business</p>
                  <p className="text-sm text-gray-600">Tempo médio: 1h 30m</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">28 tickets</p>
                <Badge variant="default">4.9★</Badge>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="font-medium">Mercado Livre</p>
                  <p className="text-sm text-gray-600">Tempo médio: 2h 45m</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">12 tickets</p>
                <Badge variant="secondary">4.7★</Badge>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="font-medium">Shopee</p>
                  <p className="text-sm text-gray-600">Tempo médio: 3h 10m</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">7 tickets</p>
                <Badge variant="outline">4.6★</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Atividade Recente</CardTitle>
            <CardDescription>Últimas interações com clientes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <div>
                    <p className="font-medium">Ticket #1234 resolvido</p>
                    <p className="text-sm text-gray-600">Ana Costa - Dúvida sobre frete</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500">15m atrás</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div>
                    <p className="font-medium">Nova mensagem WhatsApp</p>
                    <p className="text-sm text-gray-600">Pedro Lima - Interesse em produto</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500">32m atrás</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <div>
                    <p className="font-medium">Ticket escalado</p>
                    <p className="text-sm text-gray-600">Lucia Ferreira - Problema técnico</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500">1h atrás</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Principais Motivos</CardTitle>
            <CardDescription>Categorias mais comuns de atendimento</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Dúvidas sobre entrega</p>
                  <p className="text-sm text-gray-600">35% dos tickets</p>
                </div>
                <Badge variant="default">16 tickets</Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Informações de produto</p>
                  <p className="text-sm text-gray-600">28% dos tickets</p>
                </div>
                <Badge variant="secondary">13 tickets</Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Solicitação de troca</p>
                  <p className="text-sm text-gray-600">22% dos tickets</p>
                </div>
                <Badge variant="outline">10 tickets</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
