'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Receipt, Plus } from 'lucide-react'
import Link from 'next/link'

export default function ExpensesPage() {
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
          <h1 className="text-3xl font-bold text-gray-900">Despesas</h1>
          <p className="text-gray-600">Controle de gastos e despesas</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Nova Despesa
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Receipt className="w-8 h-8 text-red-600" />
              <div>
                <p className="text-2xl font-bold text-red-600">R$ 67,420</p>
                <p className="text-sm text-gray-600">Total do Mês</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Receipt className="w-8 h-8 text-orange-600" />
              <div>
                <p className="text-2xl font-bold text-orange-600">R$ 33,250</p>
                <p className="text-sm text-gray-600">Próximos 7 dias</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Receipt className="w-8 h-8 text-gray-600" />
              <div>
                <p className="text-2xl font-bold">R$ 8,500</p>
                <p className="text-sm text-gray-600">Média Diária</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Expenses List */}
      <Card>
        <CardHeader>
          <CardTitle>Despesas Recentes</CardTitle>
          <CardDescription>Lista de gastos e despesas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              {
                description: 'Fornecedor Principal',
                category: 'Estoque',
                amount: 25000,
                date: 'Hoje',
                status: 'paid'
              },
              {
                description: 'Marketing Digital',
                category: 'Marketing',
                amount: 3800,
                date: 'Ontem',
                status: 'pending'
              },
              {
                description: 'Aluguel Escritório',
                category: 'Operacional',
                amount: 4500,
                date: '15/01/2024',
                status: 'paid'
              }
            ].map((expense, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">{expense.description}</p>
                  <p className="text-sm text-gray-600">{expense.category} • {expense.date}</p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="font-medium text-red-600">
                    -R$ {expense.amount.toLocaleString('pt-BR')}
                  </p>
                  <Badge variant={expense.status === 'paid' ? 'default' : 'secondary'}>
                    {expense.status === 'paid' ? 'Pago' : 'Pendente'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
