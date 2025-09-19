'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Star, MessageCircle, TrendingUp, TrendingDown, User } from 'lucide-react'
import Link from 'next/link'

export default function ReviewsPage() {
  const reviews = [
    {
      id: 1,
      customer: 'João Silva',
      product: 'Smartphone XYZ Pro',
      marketplace: 'Mercado Livre',
      rating: 5,
      comment: 'Produto excelente! Chegou rápido e bem embalado. Recomendo!',
      date: '2 horas atrás',
      status: 'published',
      helpful: 12
    },
    {
      id: 2,
      customer: 'Maria Santos',
      product: 'Fone Bluetooth Premium',
      marketplace: 'Shopee',
      rating: 4,
      comment: 'Boa qualidade de som, mas a bateria poderia durar mais.',
      date: '5 horas atrás',
      status: 'published',
      helpful: 8
    },
    {
      id: 3,
      customer: 'Carlos Oliveira',
      product: 'Mouse Wireless',
      marketplace: 'Amazon',
      rating: 2,
      comment: 'Produto chegou com defeito. Solicitei troca.',
      date: '1 dia atrás',
      status: 'pending_response',
      helpful: 3
    },
    {
      id: 4,
      customer: 'Ana Costa',
      product: 'Teclado Mecânico',
      marketplace: 'Mercado Livre',
      rating: 5,
      comment: 'Perfeito para trabalho! Teclas muito responsivas.',
      date: '2 dias atrás',
      status: 'responded',
      helpful: 15
    }
  ]

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ))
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
          <h1 className="text-3xl font-bold text-gray-900">Avaliações</h1>
          <p className="text-gray-600">Gerencie avaliações dos seus produtos</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Star className="w-8 h-8 text-yellow-500" />
              <div>
                <p className="text-2xl font-bold">4.6</p>
                <p className="text-sm text-gray-600">Avaliação Média</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <MessageCircle className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">247</p>
                <p className="text-sm text-gray-600">Total Avaliações</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">89%</p>
                <p className="text-sm text-gray-600">Positivas (4-5★)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <TrendingDown className="w-8 h-8 text-red-600" />
              <div>
                <p className="text-2xl font-bold">3</p>
                <p className="text-sm text-gray-600">Pendentes Resposta</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rating Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Distribuição de Avaliações</CardTitle>
          <CardDescription>Breakdown das avaliações por estrelas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[5, 4, 3, 2, 1].map((stars) => {
              const percentage = stars === 5 ? 65 : stars === 4 ? 24 : stars === 3 ? 8 : stars === 2 ? 2 : 1
              return (
                <div key={stars} className="flex items-center gap-4">
                  <div className="flex items-center gap-1 w-16">
                    <span className="text-sm">{stars}</span>
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  </div>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-400 h-2 rounded-full" 
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-12">{percentage}%</span>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Reviews List */}
      <Card>
        <CardHeader>
          <CardTitle>Avaliações Recentes</CardTitle>
          <CardDescription>Lista de todas as avaliações recebidas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-gray-600" />
                    </div>
                    <div>
                      <p className="font-medium">{review.customer}</p>
                      <p className="text-sm text-gray-600">{review.product}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex">{renderStars(review.rating)}</div>
                        <span className="text-sm text-gray-500">•</span>
                        <span className="text-sm text-gray-500">{review.marketplace}</span>
                        <span className="text-sm text-gray-500">•</span>
                        <span className="text-sm text-gray-500">{review.date}</span>
                      </div>
                    </div>
                  </div>
                  
                  <Badge variant={
                    review.status === 'published' ? 'default' :
                    review.status === 'pending_response' ? 'destructive' :
                    'secondary'
                  }>
                    {review.status === 'published' ? 'Publicada' :
                     review.status === 'pending_response' ? 'Pendente' :
                     'Respondida'}
                  </Badge>
                </div>

                <p className="text-gray-700">{review.comment}</p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <span>{review.helpful} pessoas acharam útil</span>
                  </div>
                  
                  <div className="flex gap-2">
                    {review.status === 'pending_response' && (
                      <Button size="sm" variant="outline">
                        <MessageCircle className="w-4 h-4 mr-2" />
                        Responder
                      </Button>
                    )}
                    <Button size="sm" variant="outline">
                      Ver Detalhes
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Respostas Automáticas</CardTitle>
            <CardDescription>Configure respostas padrão para avaliações</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start">
              <Star className="w-4 h-4 mr-2" />
              Resposta para 5 estrelas
            </Button>
            
            <Button variant="outline" className="w-full justify-start">
              <Star className="w-4 h-4 mr-2" />
              Resposta para 4 estrelas
            </Button>
            
            <Button variant="outline" className="w-full justify-start">
              <MessageCircle className="w-4 h-4 mr-2" />
              Resposta para críticas
            </Button>
            
            <Button variant="outline" className="w-full justify-start">
              <TrendingUp className="w-4 h-4 mr-2" />
              Solicitar avaliação
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Análise de Sentimento</CardTitle>
            <CardDescription>Insights sobre as avaliações recebidas</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium text-green-600">Positivas</p>
                <p className="text-sm text-gray-600">Elogios e satisfação</p>
              </div>
              <span className="text-2xl font-bold text-green-600">89%</span>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium text-yellow-600">Neutras</p>
                <p className="text-sm text-gray-600">Comentários neutros</p>
              </div>
              <span className="text-2xl font-bold text-yellow-600">8%</span>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium text-red-600">Negativas</p>
                <p className="text-sm text-gray-600">Críticas e problemas</p>
              </div>
              <span className="text-2xl font-bold text-red-600">3%</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
