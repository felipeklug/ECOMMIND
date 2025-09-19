/**
 * Results Section - ECOMMIND Design System
 * Showcase of key metrics and results
 */

'use client';

import { motion } from 'framer-motion';
import { MetricCard } from '@/components/primitives/MetricCard';
import { SectionHeader } from '@/components/primitives/SectionHeader';
import { TrendingUp, Users, DollarSign, Clock, Target, BarChart3 } from 'lucide-react';

interface Metric {
  label: string;
  value: string;
  delta?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon: React.ReactNode;
  description?: string;
}

interface ResultsSectionProps {
  metrics?: Metric[];
}

const defaultMetrics: Metric[] = [
  {
    label: 'Empresas Ativas',
    value: '500+',
    delta: '+23%',
    trend: 'up',
    icon: <Users className="w-5 h-5" />,
    description: 'Crescimento mensal de novos clientes'
  },
  {
    label: 'Aumento Médio de Margem',
    value: '23%',
    delta: '+5pp',
    trend: 'up',
    icon: <DollarSign className="w-5 h-5" />,
    description: 'Melhoria na margem líquida dos clientes'
  },
  {
    label: 'Tempo Economizado',
    value: '20h/sem',
    delta: '+15%',
    trend: 'up',
    icon: <Clock className="w-5 h-5" />,
    description: 'Horas economizadas por semana por usuário'
  },
  {
    label: 'Precisão de Previsões',
    value: '94%',
    delta: '+8%',
    trend: 'up',
    icon: <Target className="w-5 h-5" />,
    description: 'Acurácia das previsões de demanda'
  },
  {
    label: 'ROI Médio',
    value: '340%',
    delta: '+45%',
    trend: 'up',
    icon: <TrendingUp className="w-5 h-5" />,
    description: 'Retorno sobre investimento em 12 meses'
  },
  {
    label: 'Uptime',
    value: '99.9%',
    trend: 'neutral',
    icon: <BarChart3 className="w-5 h-5" />,
    description: 'Disponibilidade da plataforma'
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
      ease: "easeOut"
    }
  }
};

export function ResultsSection({ metrics = defaultMetrics }: ResultsSectionProps) {
  return (
    <section className="py-20 bg-surface">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <SectionHeader
            eyebrow="Resultados Comprovados"
            title="Números que Falam por Si"
            description="Mais de 500 empresas já transformaram seus resultados com ECOMMIND. Veja os números que comprovam nossa eficácia."
            align="center"
          />
        </motion.div>

        {/* Metrics Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {metrics.map((metric, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
            >
              <MetricCard
                label={metric.label}
                value={metric.value}
                delta={metric.delta}
                trend={metric.trend}
                icon={metric.icon}
                description={metric.description}
                className="h-full"
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom Note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center mt-12"
        >
          <p className="text-sm text-muted-foreground">
            Dados baseados em análise de 500+ empresas clientes • Período: Jan-Dez 2024 • Metodologia: Before/After
          </p>
        </motion.div>
      </div>
    </section>
  );
}
