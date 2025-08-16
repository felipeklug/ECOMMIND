/**
 * Pricing Plans Data - ECOMMIND
 * Fixtures para seção de preços
 */

export interface PricingPlan {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  annualDiscount: number;
  recommended?: boolean;
  storage: string;
  users: number;
  ticketsPerMonth: number;
  integrations: string[];
  modules: string[];
  addOns?: string[];
  ctaText: string;
  ctaHref: string;
}

export const pricingPlans: PricingPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    description: 'Ideal para pequenos negócios começando no e-commerce',
    monthlyPrice: 97,
    annualPrice: 82,
    annualDiscount: 15,
    storage: '1 GB',
    users: 2,
    ticketsPerMonth: 500,
    integrations: ['Bling ERP', 'WhatsApp Business'],
    modules: ['Core', 'BI Básico'],
    ctaText: 'Começar Grátis',
    ctaHref: '/register?plan=starter'
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'Para empresas em crescimento que precisam de mais recursos',
    monthlyPrice: 197,
    annualPrice: 167,
    annualDiscount: 15,
    recommended: true,
    storage: '5 GB',
    users: 5,
    ticketsPerMonth: 2000,
    integrations: ['Bling ERP', 'WhatsApp Business', 'Mercado Livre', 'Shopee'],
    modules: ['Core', 'BI Avançado', 'Chat 360', 'Planejamento'],
    addOns: ['Marketing Ads', 'Operações'],
    ctaText: 'Testar Grátis',
    ctaHref: '/register?plan=professional'
  },
  {
    id: 'scale',
    name: 'Scale',
    description: 'Para grandes operações que precisam de máxima performance',
    monthlyPrice: 397,
    annualPrice: 337,
    annualDiscount: 15,
    storage: '20 GB',
    users: 15,
    ticketsPerMonth: 10000,
    integrations: ['Todas as integrações', 'APIs customizadas'],
    modules: ['Todos os módulos', 'Market Intelligence', 'Operações Avançadas'],
    addOns: ['Suporte prioritário', 'Onboarding dedicado'],
    ctaText: 'Falar com Especialista',
    ctaHref: '/contact?plan=scale'
  }
];

export const moduleAddOns = [
  {
    id: 'marketing-ads',
    name: 'Marketing Ads',
    price: 47,
    description: 'Gestão de campanhas e ROI'
  },
  {
    id: 'operations',
    name: 'Operações',
    price: 67,
    description: 'Logística e fulfillment'
  },
  {
    id: 'market-intelligence',
    name: 'Market Intelligence',
    price: 97,
    description: 'Análise de mercado e concorrência'
  }
];
