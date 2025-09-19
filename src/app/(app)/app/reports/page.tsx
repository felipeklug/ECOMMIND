import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FileText, Download, Calendar, BarChart3, TrendingUp, DollarSign, Package, Users } from 'lucide-react'

export default function ReportsPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-600">Análises detalhadas e relatórios personalizados do seu negócio</p>
        </div>
        <Badge variant="outline" className="flex items-center gap-1">
          <FileText className="w-3 h-3" />
          Em Desenvolvimento
        </Badge>
      </div>

      {/* Relatórios Rápidos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <DollarSign className="w-8 h-8 text-green-600" />
              <Button size="sm" variant="ghost">
                <Download className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <h3 className="font-semibold mb-1">Vendas</h3>
            <p className="text-sm text-gray-500 mb-2">Relatório de vendas por período</p>
            <Badge variant="secondary">Disponível</Badge>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <Package className="w-8 h-8 text-blue-600" />
              <Button size="sm" variant="ghost">
                <Download className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <h3 className="font-semibold mb-1">Estoque</h3>
            <p className="text-sm text-gray-500 mb-2">Movimentação e níveis de estoque</p>
            <Badge variant="secondary">Disponível</Badge>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <Users className="w-8 h-8 text-purple-600" />
              <Button size="sm" variant="ghost">
                <Download className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <h3 className="font-semibold mb-1">Clientes</h3>
            <p className="text-sm text-gray-500 mb-2">Análise de comportamento de clientes</p>
            <Badge variant="outline">Em Breve</Badge>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <TrendingUp className="w-8 h-8 text-orange-600" />
              <Button size="sm" variant="ghost">
                <Download className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <h3 className="font-semibold mb-1">Performance</h3>
            <p className="text-sm text-gray-500 mb-2">KPIs e métricas de performance</p>
            <Badge variant="outline">Em Breve</Badge>
          </CardContent>
        </Card>
      </div>

      {/* Relatórios Personalizados */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Relatórios Personalizados
            </CardTitle>
            <CardDescription>
              Crie relatórios sob medida para suas necessidades
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Vendas por Marketplace</h4>
                <p className="text-sm text-gray-500 mb-3">
                  Compare performance entre Mercado Livre, Shopee e outros canais
                </p>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    Configurar
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Margem por Categoria</h4>
                <p className="text-sm text-gray-500 mb-3">
                  Análise de rentabilidade por categoria de produto
                </p>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    Configurar
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Fluxo de Caixa</h4>
                <p className="text-sm text-gray-500 mb-3">
                  Projeções e análise de fluxo de caixa
                </p>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    Configurar
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            <Button className="w-full mt-4">
              Criar Novo Relatório
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Relatórios Agendados
            </CardTitle>
            <CardDescription>
              Receba relatórios automaticamente por email
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium">Vendas Semanais</h4>
                  <p className="text-sm text-gray-500">Toda segunda-feira às 9h</p>
                </div>
                <Badge className="bg-green-100 text-green-800">Ativo</Badge>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium">Estoque Baixo</h4>
                  <p className="text-sm text-gray-500">Diário às 8h</p>
                </div>
                <Badge className="bg-green-100 text-green-800">Ativo</Badge>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium">Resumo Mensal</h4>
                  <p className="text-sm text-gray-500">1º dia do mês às 10h</p>
                </div>
                <Badge className="bg-yellow-100 text-yellow-800">Pausado</Badge>
              </div>
            </div>

            <Button className="w-full mt-4" variant="outline">
              Gerenciar Agendamentos
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Exportação e Formatos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            Exportação de Dados
          </CardTitle>
          <CardDescription>
            Exporte seus dados em diferentes formatos
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg text-center">
              <FileText className="w-8 h-8 mx-auto mb-2 text-red-600" />
              <h4 className="font-medium mb-1">PDF</h4>
              <p className="text-xs text-gray-500 mb-3">Relatórios formatados para apresentação</p>
              <Button size="sm" variant="outline" className="w-full">
                Exportar PDF
              </Button>
            </div>

            <div className="p-4 border rounded-lg text-center">
              <BarChart3 className="w-8 h-8 mx-auto mb-2 text-green-600" />
              <h4 className="font-medium mb-1">Excel</h4>
              <p className="text-xs text-gray-500 mb-3">Planilhas para análise detalhada</p>
              <Button size="sm" variant="outline" className="w-full">
                Exportar Excel
              </Button>
            </div>

            <div className="p-4 border rounded-lg text-center">
              <FileText className="w-8 h-8 mx-auto mb-2 text-blue-600" />
              <h4 className="font-medium mb-1">CSV</h4>
              <p className="text-xs text-gray-500 mb-3">Dados brutos para integração</p>
              <Button size="sm" variant="outline" className="w-full">
                Exportar CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
