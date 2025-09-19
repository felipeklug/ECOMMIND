'use client'

import React from 'react'
import { usePathname } from 'next/navigation'
import { Search, Bell, Settings, Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'

interface HeaderProps {
  onToggleSidebar?: () => void
  isSidebarCollapsed?: boolean
}

export function Header({ onToggleSidebar, isSidebarCollapsed }: HeaderProps) {
  const pathname = usePathname()

  const getPageTitle = () => {
    const segments = pathname.split('/').filter(Boolean)
    
    if (segments.length === 1) return 'Dashboard'
    
    const titleMap: Record<string, string> = {
      'sales': 'Vendas',
      'financial': 'Financeiro', 
      'operations': 'Operações',
      'customer-service': 'Atendimento',
      'integrations': 'Integrações',
      'settings': 'Configurações',
      'analytics': 'Analytics',
      'calculators': 'Calculadoras',
      'orders': 'Pedidos',
      'products': 'Produtos',
      'cash-flow': 'Fluxo de Caixa',
      'receivables': 'Recebíveis',
      'expenses': 'Despesas',
      'reports': 'Relatórios',
      'inventory': 'Estoque',
      'suppliers': 'Fornecedores',
      'logistics': 'Logística',
      'quality': 'Qualidade',
      'tickets': 'Tickets',
      'whatsapp': 'WhatsApp',
      'reviews': 'Avaliações',
      'bling': 'Bling ERP',
      'marketplaces': 'Marketplaces',
      'apis': 'APIs',
      'profile': 'Perfil',
      'company': 'Empresa',
      'notifications': 'Notificações',
      'security': 'Segurança',
      'mercado-livre': 'Mercado Livre',
      'shopee': 'Shopee',
      'amazon-fba-classic': 'Amazon FBA Classic',
      'amazon-fba-onsite': 'Amazon FBA Onsite',
      'shein': 'Shein'
    }

    const lastSegment = segments[segments.length - 1]
    return titleMap[lastSegment] || lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1)
  }

  const getBreadcrumbs = () => {
    const segments = pathname.split('/').filter(Boolean)
    if (segments.length <= 2) return []

    return segments.slice(1, -1).map(segment => {
      const titleMap: Record<string, string> = {
        'sales': 'Vendas',
        'calculators': 'Calculadoras',
        'financial': 'Financeiro',
        'operations': 'Operações',
        'customer-service': 'Atendimento',
        'integrations': 'Integrações',
        'settings': 'Configurações'
      }
      return titleMap[segment] || segment
    })
  }

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left Section */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleSidebar}
            className="lg:hidden"
          >
            {isSidebarCollapsed ? <Menu className="w-4 h-4" /> : <X className="w-4 h-4" />}
          </Button>

          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              {getBreadcrumbs().map((crumb, index) => (
                <React.Fragment key={index}>
                  <span>{crumb}</span>
                  <span>/</span>
                </React.Fragment>
              ))}
            </div>
            <h1 className="text-xl font-semibold text-gray-900">{getPageTitle()}</h1>
          </div>
        </div>

        {/* Center Section - Search */}
        <div className="hidden md:flex flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Buscar produtos, pedidos, clientes..."
              className="pl-10 bg-gray-50 border-gray-200"
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-3">
          {/* Search for mobile */}
          <Button variant="ghost" size="sm" className="md:hidden">
            <Search className="w-4 h-4" />
          </Button>

          {/* Notifications */}
          <div className="relative">
            <Button variant="ghost" size="sm">
              <Bell className="w-4 h-4" />
            </Button>
            <Badge 
              variant="danger" 
              className="absolute -top-1 -right-1 w-5 h-5 text-xs flex items-center justify-center p-0"
            >
              3
            </Badge>
          </div>

          {/* Settings */}
          <Button variant="ghost" size="sm">
            <Settings className="w-4 h-4" />
          </Button>

          {/* Profile */}
          <div className="flex items-center gap-3 pl-3 border-l border-gray-200">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white font-medium text-sm">JS</span>
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-gray-900">João Silva</p>
              <p className="text-xs text-gray-500">Admin</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
