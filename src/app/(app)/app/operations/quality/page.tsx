'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Shield, CheckCircle, AlertTriangle, XCircle, Plus, TrendingUp } from 'lucide-react'
import Link from 'next/link'

export default function QualityPage() {
  const qualityChecks = [
    {
      id: 1,
      product: 'Smartphone XYZ Pro',
      batch: 'LOT-2024-001',
      inspector: 'Maria Silva',
      date: 'Hoje, 14:30',
      status: 'approved',
      score: 98,
      issues: 0
    },
    {
      id: 2,
      product: 'Fone Bluetooth Premium',
      batch: 'LOT-2024-002',
      inspector: 'João Santos',
      date: 'Hoje, 13:15',
      status: 'rejected',
      score: 65,
      issues: 3
    },
    {
      id: 3,
      product: 'Mouse Wireless',
      batch: 'LOT-2024-003',
      inspector: 'Ana Costa',
      date: 'Ontem, 16:45',
      status: 'pending',
      score: 0,
      issues: 0
    },
    {
      id: 4,
      product: 'Teclado Mecânico',
      batch: 'LOT-2024-004',
      inspector: 'Carlos Oliveira',
      date: 'Ontem, 15:20',
      status: 'approved',
      score: 95,
      issues: 1
    }
  ]

  const qualityMetrics = [
    {
      category: 'Eletrônicos',
      totalProducts: 156,
      approved: 142,
      rejected: 8,
      pending: 6,
      avgScore: 94.2
    },
    {
      category: 'Acessórios',
      totalProducts: 89,
      approved: 81,
      rejected: 5,
      pending: 3,
      avgScore: 91.8
    },
    {
      category: 'Informática',
      totalProducts: 67,
      approved: 62,
      rejected: 3,
      pending: 2,
      avgScore: 96.1
    }
  ]

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-600" />
      case 'pending':
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />
      default:
        return <Shield className="w-5 h-5 text-gray-600" />
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved': return 'Aprovado'
      case 'rejected': return 'Rejeitado'
      case 'pending': return 'Pendente'
      default: return 'Desconhecido'
    }
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'approved': return 'default'
      case 'rejected': return 'destructive'
      case 'pending': return 'secondary'
      default: return 'outline'
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/app/operations">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">Controle de Qualidade</h1>
          <p className="text-gray-600">Gerencie inspeções e padrões de qualidade</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Nova Inspeção
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">312</p>
                <p className="text-sm text-gray-600">Total Inspeções</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">285</p>
                <p className="text-sm text-gray-600">Aprovadas</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <XCircle className="w-8 h-8 text-red-600" />
              <div>
                <p className="text-2xl font-bold">16</p>
                <p className="text-sm text-gray-600">Rejeitadas</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">94.2%</p>
                <p className="text-sm text-gray-600">Taxa de Aprovação</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quality Metrics by Category */}
      <Card>
        <CardHeader>
          <CardTitle>Métricas por Categoria</CardTitle>
          <CardDescription>Performance de qualidade por categoria de produto</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {qualityMetrics.map((metric, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">{metric.category}</p>
                  <p className="text-sm text-gray-600">{metric.totalProducts} produtos inspecionados</p>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <p className="font-medium text-green-600">{metric.approved}</p>
                    <p className="text-xs text-gray-600">Aprovados</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="font-medium text-red-600">{metric.rejected}</p>
                    <p className="text-xs text-gray-600">Rejeitados</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="font-medium text-yellow-600">{metric.pending}</p>
                    <p className="text-xs text-gray-600">Pendentes</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="font-medium text-blue-600">{metric.avgScore}%</p>
                    <p className="text-xs text-gray-600">Score Médio</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Quality Checks */}
      <Card>
        <CardHeader>
          <CardTitle>Inspeções Recentes</CardTitle>
          <CardDescription>Últimas verificações de qualidade realizadas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {qualityChecks.map((check) => (
              <div key={check.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    {getStatusIcon(check.status)}
                  </div>
                  <div>
                    <p className="font-medium">{check.product}</p>
                    <p className="text-sm text-gray-600">Lote: {check.batch}</p>
                    <p className="text-xs text-gray-500">Inspetor: {check.inspector} • {check.date}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="font-medium">{check.score}%</p>
                    <p className="text-xs text-gray-600">Score</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="font-medium">{check.issues}</p>
                    <p className="text-xs text-gray-600">Problemas</p>
                  </div>
                  
                  <Badge variant={getStatusVariant(check.status)}>
                    {getStatusText(check.status)}
                  </Badge>
                  
                  <Button size="sm" variant="outline">
                    Ver Detalhes
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quality Standards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Padrões de Qualidade</CardTitle>
            <CardDescription>Critérios de avaliação por categoria</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">📱 Eletrônicos</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Funcionamento de todas as funções</li>
                <li>• Qualidade da tela e botões</li>
                <li>• Embalagem sem danos</li>
                <li>• Acessórios completos</li>
              </ul>
            </div>

            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">🎧 Acessórios</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Conectividade estável</li>
                <li>• Qualidade do material</li>
                <li>• Acabamento sem defeitos</li>
                <li>• Compatibilidade testada</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ações Corretivas</CardTitle>
            <CardDescription>Procedimentos para produtos rejeitados</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start">
              <XCircle className="w-4 h-4 mr-2" />
              Devolver ao Fornecedor
            </Button>
            
            <Button variant="outline" className="w-full justify-start">
              <Shield className="w-4 h-4 mr-2" />
              Reinspeção Detalhada
            </Button>
            
            <Button variant="outline" className="w-full justify-start">
              <AlertTriangle className="w-4 h-4 mr-2" />
              Quarentena Temporária
            </Button>
            
            <Button variant="outline" className="w-full justify-start">
              <CheckCircle className="w-4 h-4 mr-2" />
              Aprovação Condicional
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
