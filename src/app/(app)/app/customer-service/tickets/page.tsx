'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, MessageCircle, Clock, User, Plus } from 'lucide-react'
import Link from 'next/link'

export default function TicketsPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/app/customer-service">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">Tickets</h1>
          <p className="text-gray-600">Central de atendimento ao cliente</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Novo Ticket
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <MessageCircle className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">47</p>
                <p className="text-sm text-gray-600">Tickets Abertos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Clock className="w-8 h-8 text-orange-600" />
              <div>
                <p className="text-2xl font-bold">2h 15m</p>
                <p className="text-sm text-gray-600">Tempo Médio</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <User className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">94%</p>
                <p className="text-sm text-gray-600">Satisfação</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <MessageCircle className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">156</p>
                <p className="text-sm text-gray-600">Resolvidos Hoje</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Tickets */}
      <Card>
        <CardHeader>
          <CardTitle>Tickets Ativos</CardTitle>
          <CardDescription>Atendimentos que precisam de atenção</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              {
                id: '#1234',
                customer: 'João Silva',
                subject: 'Problema com entrega',
                channel: 'Mercado Livre',
                priority: 'high',
                time: '4h 30m',
                status: 'open'
              },
              {
                id: '#1235',
                customer: 'Maria Santos',
                subject: 'Dúvida sobre produto',
                channel: 'WhatsApp',
                priority: 'medium',
                time: '2h 15m',
                status: 'pending'
              },
              {
                id: '#1236',
                customer: 'Carlos Oliveira',
                subject: 'Solicitação de troca',
                channel: 'Shopee',
                priority: 'low',
                time: '1h 45m',
                status: 'in_progress'
              }
            ].map((ticket) => (
              <div key={ticket.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="font-medium">{ticket.subject}</p>
                    <p className="text-sm text-gray-600">{ticket.customer} • {ticket.channel}</p>
                    <p className="text-xs text-gray-500">Ticket {ticket.id} • Aberto há {ticket.time}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <Badge variant={
                    ticket.priority === 'high' ? 'destructive' :
                    ticket.priority === 'medium' ? 'secondary' :
                    'outline'
                  }>
                    {ticket.priority === 'high' ? 'Alta' :
                     ticket.priority === 'medium' ? 'Média' :
                     'Baixa'}
                  </Badge>
                  
                  <Badge variant={
                    ticket.status === 'open' ? 'default' :
                    ticket.status === 'in_progress' ? 'secondary' :
                    'outline'
                  }>
                    {ticket.status === 'open' ? 'Aberto' :
                     ticket.status === 'in_progress' ? 'Em Andamento' :
                     'Pendente'}
                  </Badge>
                  
                  <Button size="sm" variant="outline">
                    Responder
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
