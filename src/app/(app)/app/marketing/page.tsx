import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Megaphone, TrendingUp, Target, Users, BarChart3, Calendar, DollarSign, Eye } from 'lucide-react'

export default function MarketingPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Marketing</h1>
          <p className="text-gray-600">Gerencie campanhas, análise de performance e estratégias de marketing</p>
        </div>
        <Badge variant="outline" className="flex items-center gap-1">
          <TrendingUp className="w-3 h-3" />
          Em Desenvolvimento
        </Badge>
      </div>

      {/* Métricas Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ROI Campanhas</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+24.5%</div>
            <p className="text-xs text-muted-foreground">
              +2.1% vs mês anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Impressões</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1.2M</div>
            <p className="text-xs text-muted-foreground">
              +15.3% vs mês anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">CTR Médio</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3.2%</div>
            <p className="text-xs text-muted-foreground">
              +0.5% vs mês anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversões</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">847</div>
            <p className="text-xs text-muted-foreground">
              +12.1% vs mês anterior
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Seções Principais */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Campanhas Ativas */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="w-5 h-5" />
              Campanhas Ativas
            </CardTitle>
            <CardDescription>
              Gerencie suas campanhas de marketing digital
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium">Black Friday 2024</h4>
                  <p className="text-sm text-gray-500">Mercado Livre Ads</p>
                </div>
                <Badge className="bg-green-100 text-green-800">Ativa</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium">Produtos Eletrônicos</h4>
                  <p className="text-sm text-gray-500">Google Ads</p>
                </div>
                <Badge className="bg-yellow-100 text-yellow-800">Pausada</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium">Retargeting</h4>
                  <p className="text-sm text-gray-500">Facebook Ads</p>
                </div>
                <Badge className="bg-green-100 text-green-800">Ativa</Badge>
              </div>
            </div>
            
            <Button className="w-full mt-4" variant="outline">
              Ver Todas as Campanhas
            </Button>
          </CardContent>
        </Card>

        {/* Performance por Canal */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Performance por Canal
            </CardTitle>
            <CardDescription>
              Análise de performance dos canais de marketing
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm">Mercado Livre Ads</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">R$ 12.450</div>
                  <div className="text-xs text-gray-500">ROI: 3.2x</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-sm">Google Ads</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">R$ 8.920</div>
                  <div className="text-xs text-gray-500">ROI: 2.8x</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm">Facebook Ads</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">R$ 6.780</div>
                  <div className="text-xs text-gray-500">ROI: 2.1x</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                  <span className="text-sm">Instagram Ads</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">R$ 4.320</div>
                  <div className="text-xs text-gray-500">ROI: 1.9x</div>
                </div>
              </div>
            </div>
            
            <Button className="w-full mt-4" variant="outline">
              Relatório Detalhado
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Ferramentas de Marketing */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Ferramentas de Marketing
          </CardTitle>
          <CardDescription>
            Acesse ferramentas para otimizar suas estratégias de marketing
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 border rounded-lg text-center">
              <Calendar className="w-8 h-8 mx-auto mb-2 text-blue-600" />
              <h4 className="font-medium mb-1">Calendário</h4>
              <p className="text-xs text-gray-500">Planeje campanhas</p>
              <Button size="sm" variant="outline" className="mt-2 w-full">
                Em Breve
              </Button>
            </div>
            
            <div className="p-4 border rounded-lg text-center">
              <BarChart3 className="w-8 h-8 mx-auto mb-2 text-green-600" />
              <h4 className="font-medium mb-1">Analytics</h4>
              <p className="text-xs text-gray-500">Métricas detalhadas</p>
              <Button size="sm" variant="outline" className="mt-2 w-full">
                Em Breve
              </Button>
            </div>
            
            <div className="p-4 border rounded-lg text-center">
              <Users className="w-8 h-8 mx-auto mb-2 text-purple-600" />
              <h4 className="font-medium mb-1">Audiências</h4>
              <p className="text-xs text-gray-500">Segmentação</p>
              <Button size="sm" variant="outline" className="mt-2 w-full">
                Em Breve
              </Button>
            </div>
            
            <div className="p-4 border rounded-lg text-center">
              <Megaphone className="w-8 h-8 mx-auto mb-2 text-red-600" />
              <h4 className="font-medium mb-1">Campanhas</h4>
              <p className="text-xs text-gray-500">Criar e gerenciar</p>
              <Button size="sm" variant="outline" className="mt-2 w-full">
                Em Breve
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
