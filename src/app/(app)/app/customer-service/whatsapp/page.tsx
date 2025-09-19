'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, MessageSquare, Send, Phone, User, Clock, CheckCircle } from 'lucide-react'
import Link from 'next/link'

export default function WhatsAppPage() {
  const [message, setMessage] = useState('')
  const [selectedChat, setSelectedChat] = useState<string | null>('chat-1')

  const chats = [
    {
      id: 'chat-1',
      customer: 'João Silva',
      phone: '+55 11 99999-9999',
      lastMessage: 'Quando meu pedido vai chegar?',
      time: '14:30',
      unread: 2,
      status: 'pending'
    },
    {
      id: 'chat-2',
      customer: 'Maria Santos',
      phone: '+55 11 88888-8888',
      lastMessage: 'Obrigada pelo atendimento!',
      time: '13:45',
      unread: 0,
      status: 'resolved'
    },
    {
      id: 'chat-3',
      customer: 'Carlos Oliveira',
      phone: '+55 11 77777-7777',
      lastMessage: 'Preciso trocar o produto',
      time: '12:20',
      unread: 1,
      status: 'pending'
    }
  ]

  const messages = [
    {
      id: 1,
      sender: 'customer',
      content: 'Olá! Fiz um pedido ontem e gostaria de saber quando vai chegar.',
      time: '14:25',
      status: 'delivered'
    },
    {
      id: 2,
      sender: 'agent',
      content: 'Olá João! Vou verificar o status do seu pedido. Pode me informar o número do pedido?',
      time: '14:26',
      status: 'delivered'
    },
    {
      id: 3,
      sender: 'customer',
      content: 'É o pedido #ML-123456789',
      time: '14:27',
      status: 'delivered'
    },
    {
      id: 4,
      sender: 'agent',
      content: 'Perfeito! Seu pedido foi despachado hoje pela manhã e deve chegar amanhã até às 18h. Você receberá o código de rastreamento por SMS.',
      time: '14:28',
      status: 'delivered'
    },
    {
      id: 5,
      sender: 'customer',
      content: 'Quando meu pedido vai chegar?',
      time: '14:30',
      status: 'delivered'
    }
  ]

  const handleSendMessage = () => {
    if (message.trim()) {
      // Aqui você enviaria a mensagem
      console.log('Enviando mensagem:', message)
      setMessage('')
    }
  }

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
          <h1 className="text-3xl font-bold text-gray-900">WhatsApp Business</h1>
          <p className="text-gray-600">Central de atendimento via WhatsApp</p>
        </div>
        <Badge variant="default" className="bg-green-600">
          <div className="w-2 h-2 bg-white rounded-full mr-2"></div>
          Online
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Chat List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Conversas Ativas
            </CardTitle>
            <CardDescription>
              {chats.filter(chat => chat.unread > 0).length} conversas não lidas
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-1">
              {chats.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => setSelectedChat(chat.id)}
                  className={`p-4 cursor-pointer hover:bg-gray-50 border-b ${
                    selectedChat === chat.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{chat.customer}</p>
                        <p className="text-sm text-gray-600 truncate">{chat.lastMessage}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">{chat.time}</p>
                      {chat.unread > 0 && (
                        <Badge variant="destructive" className="text-xs">
                          {chat.unread}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Chat Messages */}
        <Card className="lg:col-span-2 flex flex-col">
          {selectedChat ? (
            <>
              {/* Chat Header */}
              <CardHeader className="border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {chats.find(c => c.id === selectedChat)?.customer}
                      </p>
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {chats.find(c => c.id === selectedChat)?.phone}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      <Clock className="w-3 h-3 mr-1" />
                      Online
                    </Badge>
                  </div>
                </div>
              </CardHeader>

              {/* Messages */}
              <CardContent className="flex-1 p-4 overflow-y-auto">
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender === 'agent' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          msg.sender === 'agent'
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 text-gray-900'
                        }`}
                      >
                        <p className="text-sm">{msg.content}</p>
                        <div className="flex items-center justify-end gap-1 mt-1">
                          <span className={`text-xs ${
                            msg.sender === 'agent' ? 'text-blue-100' : 'text-gray-500'
                          }`}>
                            {msg.time}
                          </span>
                          {msg.sender === 'agent' && (
                            <CheckCircle className="w-3 h-3 text-blue-100" />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>

              {/* Message Input */}
              <div className="border-t p-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Digite sua mensagem..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    className="flex-1"
                  />
                  <Button onClick={handleSendMessage} disabled={!message.trim()}>
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <CardContent className="flex-1 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Selecione uma conversa para começar</p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <MessageSquare className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">47</p>
                <p className="text-sm text-gray-600">Mensagens Hoje</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Clock className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">2m 15s</p>
                <p className="text-sm text-gray-600">Tempo Médio</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">94%</p>
                <p className="text-sm text-gray-600">Taxa de Resolução</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <User className="w-8 h-8 text-orange-600" />
              <div>
                <p className="text-2xl font-bold">156</p>
                <p className="text-sm text-gray-600">Clientes Atendidos</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
