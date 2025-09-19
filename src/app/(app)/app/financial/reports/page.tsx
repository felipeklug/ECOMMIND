'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, FileText, Download, Calendar, TrendingUp, TrendingDown, DollarSign } from 'lucide-react'
import Link from 'next/link'

export default function FinancialReportsPage() {
  const reports = [
    {
      id: 'sales-summary',
      title: 'Resumo de Vendas',
      description: 'Relatório completo de vendas por período',
      period: 'Últimos 30 dias',
      status: 'ready',
      size: '2.3 MB',
      lastGenerated: '2 horas atrás'
    },
    {
      id: 'profit-loss',
      title: 'Demonstrativo de Resultados (DRE)',
      description: 'Receitas, custos e lucros detalhados',
      period: 'Janeiro 2024',
      status: 'ready',
      size: '1.8 MB',
      lastGenerated: '1 dia atrás'
    },
    {
      id: 'cash-flow',
      title: 'Fluxo de Caixa',
      description: 'Entradas e saídas de dinheiro',
      period: 'Últimos 90 dias',
      status: 'generating',
      size: '-',
      lastGenerated: 'Gerando...'
    },
    {
      id: 'tax-report',
      title: 'Relatório Fiscal',
      description: 'Dados para declaração de impostos',
      period: '2023',
      status: 'ready',
      size: '4.1 MB',
      lastGenerated: '3 dias atrás'
    }
  ]

  const quickStats = [
    {
      title: 'Receita Total',
      value: 'R$ 156,890',
      change: '+12.5%',
      trend: 'up'
    },
    {
      title: 'Despesas Totais',
      value: 'R$ 67,420',
      change: '-3.2%',
      trend: 'down'
    },
    {
      title: 'Lucro Líquido',
      value: 'R$ 89,470',
      change: '+18.7%',
      trend: 'up'
    },
    {
      title: 'Margem de Lucro',
      value: '57.0%',
      change: '+2.1%',
      trend: 'up'
    }
  ]

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/app/financial">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">Relatórios Financeiros</h1>
          <p className="text-gray-600">Análises e relatórios detalhados do seu negócio</p>
        </div>
        <Button>
          <FileText className="w-4 h-4 mr-2" />
          Novo Relatório
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {quickStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
                <div className={`flex items-center gap-1 text-sm ${
                  stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.trend === 'up' ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  {stat.change}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Reports List */}
      <Card>
        <CardHeader>
          <CardTitle>Relatórios Disponíveis</CardTitle>
          <CardDescription>Lista de todos os relatórios gerados</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reports.map((report) => (
              <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">{report.title}</p>
                    <p className="text-sm text-gray-600">{report.description}</p>
                    <p className="text-xs text-gray-500">{report.period} • {report.lastGenerated}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Tamanho</p>
                    <p className="text-sm font-medium">{report.size}</p>
                  </div>
                  
                  <Badge variant={
                    report.status === 'ready' ? 'default' :
                    report.status === 'generating' ? 'secondary' :
                    'outline'
                  }>
                    {report.status === 'ready' ? 'Pronto' :
                     report.status === 'generating' ? 'Gerando' :
                     'Erro'}
                  </Badge>
                  
                  <Button 
                    size="sm" 
                    variant="outline"
                    disabled={report.status !== 'ready'}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Report Templates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Gerar Novo Relatório</CardTitle>
            <CardDescription>Escolha o tipo de relatório que deseja gerar</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start">
              <DollarSign className="w-4 h-4 mr-2" />
              Relatório de Vendas
            </Button>
            
            <Button variant="outline" className="w-full justify-start">
              <TrendingUp className="w-4 h-4 mr-2" />
              Análise de Margem
            </Button>
            
            <Button variant="outline" className="w-full justify-start">
              <Calendar className="w-4 h-4 mr-2" />
              Relatório Mensal
            </Button>
            
            <Button variant="outline" className="w-full justify-start">
              <FileText className="w-4 h-4 mr-2" />
              Relatório Personalizado
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Agendamento Automático</CardTitle>
            <CardDescription>Configure relatórios para serem gerados automaticamente</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium">Relatório Semanal</p>
                <p className="text-sm text-gray-600">Toda segunda-feira às 9h</p>
              </div>
              <Badge variant="default">Ativo</Badge>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium">DRE Mensal</p>
                <p className="text-sm text-gray-600">Todo dia 1º às 8h</p>
              </div>
              <Badge variant="default">Ativo</Badge>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium">Relatório Fiscal</p>
                <p className="text-sm text-gray-600">Trimestral</p>
              </div>
              <Badge variant="secondary">Pausado</Badge>
            </div>

            <Button variant="outline" className="w-full">
              <Calendar className="w-4 h-4 mr-2" />
              Configurar Agendamento
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
