export interface NavigationItem {
  id: string
  label: string
  href?: string
  icon?: string
  badge?: string | number
  children?: NavigationItem[]
  isActive?: boolean
  isExpanded?: boolean
}

export interface NavigationSection {
  id: string
  label: string
  items: NavigationItem[]
}

export const NAVIGATION_SECTIONS: NavigationSection[] = [
  // PRINCIPAL
  {
    id: 'main',
    label: '',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        href: '/app',
        icon: 'LayoutDashboard'
      }
    ]
  },

  // VENDAS
  {
    id: 'sales',
    label: 'VENDAS',
    items: [
      {
        id: 'analytics',
        label: 'Analytics',
        href: '/app/analytics',
        icon: 'BarChart3'
      },
      {
        id: 'orders',
        label: 'Pedidos',
        href: '/app/sales/orders',
        icon: 'ShoppingCart',
        badge: 12
      },
      {
        id: 'products',
        label: 'Produtos',
        href: '/app/sales/products',
        icon: 'Package'
      },
      {
        id: 'inventory',
        label: 'Estoque',
        href: '/app/operations/inventory',
        icon: 'Package2',
        badge: 'LOW'
      }
    ]
  },

  // FERRAMENTAS
  {
    id: 'tools',
    label: 'FERRAMENTAS',
    items: [
      {
        id: 'pricing-calculator',
        label: 'Calculadoras',
        icon: 'Calculator',
        children: [
          {
            id: 'mercado-livre-calc',
            label: 'Mercado Livre',
            href: '/app/sales/calculators/mercado-livre'
          },
          {
            id: 'shopee-calc',
            label: 'Shopee',
            href: '/app/sales/calculators/shopee'
          },
          {
            id: 'amazon-fba-classic-calc',
            label: 'Amazon FBA Classic',
            href: '/app/sales/calculators/amazon-fba-classic'
          },
          {
            id: 'amazon-fba-onsite-calc',
            label: 'Amazon FBA Onsite',
            href: '/app/sales/calculators/amazon-fba-onsite'
          },
          {
            id: 'shein-calc',
            label: 'Shein',
            href: '/app/sales/calculators/shein'
          }
        ]
      },
      {
        id: 'market-research',
        label: 'Estudo de Mercado',
        icon: 'TrendingUp',
        children: [
          {
            id: 'minhas-categorias',
            label: 'Minhas Categorias',
            href: '/app/estudo-mercado/minhas-categorias'
          },
          {
            id: 'oportunidades-mercado',
            label: 'Oportunidades de Mercado',
            href: '/app/estudo-mercado/oportunidades-mercado'
          },
          {
            id: 'concorrentes',
            label: 'Análise de Concorrentes',
            href: '/app/estudo-mercado/concorrentes'
          },
          {
            id: 'precificacao',
            label: 'Precificação',
            href: '/app/estudo-mercado/precificacao'
          },
          {
            id: 'tendencias',
            label: 'Tendências',
            href: '/app/estudo-mercado/tendencias'
          },
          {
            id: 'voz-cliente',
            label: 'Voz do Cliente',
            href: '/app/estudo-mercado/voz-cliente'
          }
        ]
      },
      {
        id: 'kanban',
        label: 'Kanban Pós-Oportunidade',
        href: '/app/kanban',
        icon: 'Kanban'
      }
    ]
  },

  // GESTÃO
  {
    id: 'management',
    label: 'GESTÃO',
    items: [
      {
        id: 'financial-overview',
        label: 'Financeiro',
        icon: 'DollarSign',
        children: [
          {
            id: 'financial-dashboard',
            label: 'Dashboard',
            href: '/app/financial'
          },
          {
            id: 'pnl-por-venda',
            label: 'P&L por Venda',
            href: '/app/financial/pnl-por-venda'
          }
        ]
      },
      {
        id: 'marketing-overview',
        label: 'Marketing',
        href: '/app/marketing',
        icon: 'Megaphone'
      },
      {
        id: 'tickets',
        label: 'Atendimento',
        href: '/app/customer-service/tickets',
        icon: 'MessageCircle',
        badge: 8
      },
      {
        id: 'reports',
        label: 'Relatórios',
        href: '/app/reports',
        icon: 'FileText'
      }
    ]
  },

  // SISTEMA
  {
    id: 'system',
    label: 'SISTEMA',
    items: [
      {
        id: 'integrations',
        label: 'Integrações',
        icon: 'Link',
        children: [
          {
            id: 'bling',
            label: 'Bling ERP',
            href: '/app/integrations/bling'
          },
          {
            id: 'mercado-livre',
            label: 'Mercado Livre',
            href: '/app/integrations/mercado-livre'
          }
        ]
      },
      {
        id: 'settings',
        label: 'Configurações',
        href: '/app/settings',
        icon: 'Settings'
      }
    ]
  }
]
