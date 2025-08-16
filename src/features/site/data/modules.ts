/**
 * Modules Data - ECOMMIND
 * Fixtures para seção de módulos
 */

export interface Module {
  key: string;
  title: string;
  summary: string;
  highlights: string[];
  ctaHref?: string;
  category: 'core' | 'chat' | 'bi' | 'planning' | 'marketing' | 'operations' | 'intelligence';
}

export const modules: Module[] = [
  {
    key: 'core',
    title: 'Core',
    summary: 'Base fundamental com integrações ERP e canais de venda',
    highlights: [
      'Integração Bling ERP nativa',
      'Sincronização automática de produtos e pedidos',
      'Dashboard unificado de vendas',
      'Gestão de estoque em tempo real',
      'Relatórios básicos de performance'
    ],
    category: 'core',
    ctaHref: '/modules/core'
  },
  {
    key: 'chat360',
    title: 'Chat 360',
    summary: 'Atendimento omnichannel unificado via WhatsApp',
    highlights: [
      'WhatsApp Business API integrado',
      'Chatbot inteligente com IA',
      'Roteamento automático por departamento',
      'Templates de mensagem personalizáveis',
      'Métricas de atendimento e SLA'
    ],
    category: 'chat',
    ctaHref: '/modules/chat360'
  },
  {
    key: 'bi-advanced',
    title: 'BI Avançado',
    summary: 'Business Intelligence com insights acionáveis',
    highlights: [
      'Dashboards interativos em tempo real',
      'Análise de margem líquida por SKU',
      'Previsão de demanda com IA',
      'Alertas automáticos de performance',
      'Relatórios customizáveis'
    ],
    category: 'bi',
    ctaHref: '/modules/bi'
  },
  {
    key: 'planning',
    title: 'Planejamento',
    summary: 'Gestão de metas, orçamentos e calendário comercial',
    highlights: [
      'Definição de metas por canal e produto',
      'Calendário comercial inteligente',
      'Orçamento e forecast automático',
      'Acompanhamento de KPIs',
      'Planejamento de campanhas'
    ],
    category: 'planning',
    ctaHref: '/modules/planning'
  },
  {
    key: 'marketing-ads',
    title: 'Marketing Ads',
    summary: 'Gestão de campanhas e análise de ROI',
    highlights: [
      'Integração com Google Ads e Facebook',
      'Análise de ROI por campanha',
      'Otimização automática de budget',
      'Segmentação avançada de audiência',
      'Relatórios de performance'
    ],
    category: 'marketing',
    ctaHref: '/modules/marketing'
  },
  {
    key: 'operations',
    title: 'Operações',
    summary: 'Logística, fulfillment e gestão operacional',
    highlights: [
      'Gestão de estoque multi-canal',
      'Integração com transportadoras',
      'Rastreamento de pedidos',
      'Gestão de devoluções',
      'Análise de performance logística'
    ],
    category: 'operations',
    ctaHref: '/modules/operations'
  },
  {
    key: 'market-intelligence',
    title: 'Market Intelligence',
    summary: 'Análise de mercado e inteligência competitiva',
    highlights: [
      'Monitoramento de preços da concorrência',
      'Análise de tendências de mercado',
      'Identificação de oportunidades',
      'Benchmarking competitivo',
      'Insights de posicionamento'
    ],
    category: 'intelligence',
    ctaHref: '/modules/intelligence'
  }
];
