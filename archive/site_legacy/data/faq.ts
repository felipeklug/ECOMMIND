/**
 * FAQ Data - ECOMMIND
 * Fixtures para seção de perguntas frequentes
 */

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'pricing' | 'modules' | 'integrations' | 'security' | 'support';
}

export const faqItems: FAQItem[] = [
  {
    id: '1',
    question: 'Como funciona o período de teste gratuito?',
    answer: 'Oferecemos 14 dias de teste gratuito em todos os planos, sem necessidade de cartão de crédito. Você terá acesso completo às funcionalidades do plano escolhido.',
    category: 'pricing'
  },
  {
    id: '2',
    question: 'Quais ERPs são suportados?',
    answer: 'Atualmente temos integração nativa com Bling ERP, com suporte completo para produtos, pedidos, clientes e estoque. Estamos desenvolvendo integrações com outros ERPs populares.',
    category: 'integrations'
  },
  {
    id: '3',
    question: 'Posso cancelar minha assinatura a qualquer momento?',
    answer: 'Sim, você pode cancelar sua assinatura a qualquer momento sem multas ou taxas adicionais. Seus dados ficam disponíveis por 30 dias após o cancelamento.',
    category: 'pricing'
  },
  {
    id: '4',
    question: 'Como funciona a integração com WhatsApp Business?',
    answer: 'Utilizamos a API oficial do WhatsApp Business. Você mantém seu número atual e nós fornecemos toda a infraestrutura para chatbots, templates e métricas de atendimento.',
    category: 'integrations'
  },
  {
    id: '5',
    question: 'Os dados da minha empresa estão seguros?',
    answer: 'Sim, seguimos as melhores práticas de segurança: criptografia AES-256, conformidade com LGPD, backups automáticos e acesso restrito por RLS (Row Level Security).',
    category: 'security'
  },
  {
    id: '6',
    question: 'Posso adicionar mais usuários ao meu plano?',
    answer: 'Sim, você pode adicionar usuários extras por R$ 29/mês cada. Todos os usuários têm acesso aos módulos inclusos no seu plano.',
    category: 'pricing'
  },
  {
    id: '7',
    question: 'Que tipo de suporte vocês oferecem?',
    answer: 'Oferecemos suporte via chat, email e base de conhecimento. Planos Scale incluem suporte prioritário com SLA de 4 horas.',
    category: 'support'
  },
  {
    id: '8',
    question: 'Posso migrar entre planos?',
    answer: 'Sim, você pode fazer upgrade ou downgrade do seu plano a qualquer momento. As mudanças são aplicadas no próximo ciclo de cobrança.',
    category: 'pricing'
  },
  {
    id: '9',
    question: 'Como funciona o armazenamento de dados?',
    answer: 'Cada plano inclui um limite de armazenamento para seus dados históricos. Dados além do limite são arquivados automaticamente, mas permanecem acessíveis.',
    category: 'modules'
  },
  {
    id: '10',
    question: 'Vocês oferecem treinamento para a equipe?',
    answer: 'Sim, todos os planos incluem onboarding básico. Planos Scale incluem treinamento dedicado e sessões de consultoria.',
    category: 'support'
  }
];
