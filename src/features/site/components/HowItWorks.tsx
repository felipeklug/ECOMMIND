/**
 * How It Works Section - Como funciona
 */

'use client';

import { motion } from 'framer-motion';
import { 
  Link as LinkIcon, 
  Settings, 
  Database, 
  Brain, 
  Target 
} from 'lucide-react';

interface Step {
  step: number;
  title: string;
  text: string;
  icon: React.ReactNode;
}

interface HowItWorksProps {
  steps?: Step[];
}

const defaultSteps: Step[] = [
  {
    step: 1,
    title: 'Conectar ERP & Canais',
    text: 'Integre seu Bling ERP e canais de venda (ML, Shopee) em poucos cliques. Sincronização automática e segura.',
    icon: <LinkIcon className="w-6 h-6" />
  },
  {
    step: 2,
    title: 'Onboarding & Preferências',
    text: 'Configure alertas, metas e preferências através do nosso wizard inteligente. Personalização completa.',
    icon: <Settings className="w-6 h-6" />
  },
  {
    step: 3,
    title: 'Sincronizar Dados',
    text: 'Nossa ETL processa seus dados históricos e mantém tudo atualizado em tempo real.',
    icon: <Database className="w-6 h-6" />
  },
  {
    step: 4,
    title: 'IA Gera Insights',
    text: 'Algoritmos de machine learning analisam padrões e geram insights acionáveis automaticamente.',
    icon: <Brain className="w-6 h-6" />
  },
  {
    step: 5,
    title: 'Missões e Resultados',
    text: 'Receba missões via WhatsApp, execute ações e acompanhe resultados em tempo real.',
    icon: <Target className="w-6 h-6" />
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

export function HowItWorks({ steps = defaultSteps }: HowItWorksProps) {
  return (
    <section className="py-20 bg-background">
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
            Como Funciona
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Em 5 passos simples, transforme seu e-commerce em uma operação inteligente
          </p>
        </motion.div>

        {/* Steps - Desktop Timeline */}
        <div className="hidden lg:block">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="relative"
          >
            {/* Timeline Line */}
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-border -translate-y-1/2" />
            
            <div className="grid grid-cols-5 gap-4">
              {steps.map((step, index) => (
                <motion.div
                  key={step.step}
                  variants={itemVariants}
                  className="relative"
                >
                  {/* Step Circle */}
                  <div className="relative z-10 w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                    <div className="text-primary-foreground">
                      {step.icon}
                    </div>
                  </div>
                  
                  {/* Step Number */}
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-background border-2 border-primary rounded-full flex items-center justify-center text-xs font-bold text-primary z-20">
                    {step.step}
                  </div>

                  {/* Content */}
                  <div className="text-center">
                    <h3 className="font-semibold text-lg mb-2">
                      {step.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {step.text}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Steps - Mobile Vertical */}
        <div className="lg:hidden">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="space-y-8"
          >
            {steps.map((step, index) => (
              <motion.div
                key={step.step}
                variants={itemVariants}
                className="flex gap-4"
              >
                {/* Step Circle */}
                <div className="flex-shrink-0">
                  <div className="relative w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                    <div className="text-primary-foreground">
                      {step.icon}
                    </div>
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-background border-2 border-primary rounded-full flex items-center justify-center text-xs font-bold text-primary">
                      {step.step}
                    </div>
                  </div>
                  
                  {/* Connector Line */}
                  {index < steps.length - 1 && (
                    <div className="w-0.5 h-8 bg-border mx-auto mt-4" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 pb-8">
                  <h3 className="font-semibold text-lg mb-2">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {step.text}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
