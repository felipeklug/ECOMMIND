/**
 * Testimonials Data - ECOMMIND
 * Fixtures para seção de depoimentos (sem PII)
 */

export interface Testimonial {
  id: string;
  role: string;
  companySize: string;
  quote: string;
  results?: string;
}

export const testimonials: Testimonial[] = [
  {
    id: '1',
    role: 'Diretor de E-commerce',
    companySize: 'Moda • 50-100 funcionários',
    quote: 'Conseguimos reduzir em 30% o tempo de atendimento e aumentar nossa margem líquida em 12% no primeiro trimestre.',
    results: '+12% margem líquida'
  },
  {
    id: '2',
    role: 'Gerente de Operações',
    companySize: 'Eletrônicos • 20-50 funcionários',
    quote: 'O ECOMMIND transformou nossa gestão. Agora temos visibilidade total do negócio e tomamos decisões baseadas em dados reais.',
    results: '-25% ruptura de estoque'
  },
  {
    id: '3',
    role: 'CEO',
    companySize: 'Casa & Decoração • 10-20 funcionários',
    quote: 'A integração com nossos canais foi perfeita. Em 2 semanas já estávamos operando com insights que nunca tivemos antes.',
    results: '+35% produtividade'
  },
  {
    id: '4',
    role: 'Coordenador de Vendas',
    companySize: 'Esportes • 100+ funcionários',
    quote: 'Os alertas automáticos nos salvaram de várias rupturas de estoque. O ROI foi positivo já no segundo mês.',
    results: '+28% vendas online'
  },
  {
    id: '5',
    role: 'Gerente de Marketing',
    companySize: 'Beleza • 30-50 funcionários',
    quote: 'Finalmente conseguimos medir o real impacto das nossas campanhas. O módulo de BI é simplesmente incrível.',
    results: '+45% ROI campanhas'
  },
  {
    id: '6',
    role: 'Diretor Comercial',
    companySize: 'Alimentação • 20-30 funcionários',
    quote: 'A automação do atendimento via WhatsApp liberou nossa equipe para focar em vendas estratégicas.',
    results: '+22% ticket médio'
  }
];
