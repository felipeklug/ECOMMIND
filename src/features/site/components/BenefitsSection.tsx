/**
 * Benefits Section - Benefícios e KPIs
 */

'use client';

import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  Clock, 
  ShoppingCart, 
  DollarSign,
  Users,
  BarChart3
} from 'lucide-react';

interface Benefit {
  title: string;
  kpi?: string;
  detail: string;
  icon: React.ReactNode;
  trend: 'up' | 'down';
}

interface BenefitsSectionProps {
  benefits?: Benefit[];
}

const defaultBenefits: Benefit[] = [
  {
    title: 'Redução no Tempo de Atendimento',
    kpi: '-30%',
    detail: 'Automação via WhatsApp e chatbots inteligentes liberam sua equipe para vendas estratégicas',
    icon: <Clock className="w-6 h-6" />,
    trend: 'down'
  },
  {
    title: 'Aumento da Margem Líquida',
    kpi: '+12%',
    detail: 'BI em tempo real identifica produtos mais rentáveis e otimiza precificação automaticamente',
    icon: <DollarSign className="w-6 h-6" />,
    trend: 'up'
  },
  {
    title: 'Redução de Ruptura de Estoque',
    kpi: '-25%',
    detail: 'Alertas inteligentes e previsão de demanda evitam perdas de vendas por falta de produto',
    icon: <ShoppingCart className="w-6 h-6" />,
    trend: 'down'
  },
  {
    title: 'Aumento na Produtividade',
    kpi: '+35%',
    detail: 'Missões IA automatizam tarefas repetitivas e focam a equipe no que realmente importa',
    icon: <Users className="w-6 h-6" />,
    trend: 'up'
  },
  {
    title: 'Crescimento em Vendas Online',
    kpi: '+28%',
    detail: 'Insights acionáveis e otimizações automáticas impulsionam performance dos canais',
    icon: <TrendingUp className="w-6 h-6" />,
    trend: 'up'
  },
  {
    title: 'Melhoria no ROI de Campanhas',
    kpi: '+45%',
    detail: 'Análise avançada de marketing identifica os melhores canais e otimiza investimentos',
    icon: <BarChart3 className="w-6 h-6" />,
    trend: 'up'
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

export function BenefitsSection({ benefits = defaultBenefits }: BenefitsSectionProps) {
  return (
    <section className="py-20 bg-muted/50">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Resultados Comprovados
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Mais de 500 empresas já transformaram seus resultados com ECOMMIND
          </p>
        </motion.div>

        {/* Benefits Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {benefits.map((benefit, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="group"
            >
              <div className="bg-card border rounded-2xl p-6 h-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                {/* Icon & KPI */}
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <div className="text-primary">
                      {benefit.icon}
                    </div>
                  </div>
                  
                  {benefit.kpi && (
                    <Badge 
                      variant="outline" 
                      className={`font-bold ${
                        benefit.trend === 'up' 
                          ? 'text-green-700 border-green-200 bg-green-50' 
                          : 'text-blue-700 border-blue-200 bg-blue-50'
                      }`}
                    >
                      {benefit.kpi}
                    </Badge>
                  )}
                </div>

                {/* Content */}
                <h3 className="font-semibold text-lg mb-3 text-foreground">
                  {benefit.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {benefit.detail}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center mt-12"
        >
          <p className="text-muted-foreground mb-4">
            Resultados baseados em dados reais de clientes nos primeiros 90 dias
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
            <span>• Análise de 500+ empresas</span>
            <span>• Período: Jan-Dez 2024</span>
            <span>• Metodologia: Before/After</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
