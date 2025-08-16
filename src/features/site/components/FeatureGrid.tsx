/**
 * Feature Grid Section - Por que ECOMMIND?
 */

'use client';

import { motion } from 'framer-motion';
import { 
  BarChart3, 
  MessageSquare, 
  Zap, 
  Shield, 
  Globe, 
  TrendingUp,
  Clock,
  Users
} from 'lucide-react';
import { ReactNode } from 'react';

interface FeatureItem {
  icon: ReactNode;
  title: string;
  description: string;
}

interface FeatureGridProps {
  items?: FeatureItem[];
}

const defaultFeatures: FeatureItem[] = [
  {
    icon: <BarChart3 className="w-6 h-6" />,
    title: 'BI em Tempo Real',
    description: 'Dashboards inteligentes com insights acionáveis para tomada de decisão rápida'
  },
  {
    icon: <MessageSquare className="w-6 h-6" />,
    title: 'Chat 360 Omnichannel',
    description: 'Atendimento unificado via WhatsApp com chatbots inteligentes e automações'
  },
  {
    icon: <Zap className="w-6 h-6" />,
    title: 'Missões IA',
    description: 'Inteligência artificial que executa tarefas automaticamente e gera resultados'
  },
  {
    icon: <Globe className="w-6 h-6" />,
    title: 'Integrações Nativas',
    description: 'Conecte Bling, Mercado Livre, Shopee e outros canais em poucos cliques'
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: 'Segurança LGPD',
    description: 'Criptografia AES-256, RLS e conformidade total com regulamentações'
  },
  {
    icon: <TrendingUp className="w-6 h-6" />,
    title: 'Performance Otimizada',
    description: 'Infraestrutura escalável com 99.9% de uptime e resposta sub-segundo'
  },
  {
    icon: <Clock className="w-6 h-6" />,
    title: 'Setup em 5 Minutos',
    description: 'Onboarding guiado que conecta seus sistemas em menos de 5 minutos'
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: 'Gestão de Equipe',
    description: 'Controle de acesso, permissões e colaboração em tempo real'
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

export function FeatureGrid({ items = defaultFeatures }: FeatureGridProps) {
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
            Por que escolher o ECOMMIND?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A única plataforma que une BI, automação e gestão em uma experiência premium
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {items.map((feature, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="group"
            >
              <div className="bg-card border rounded-2xl p-6 h-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                {/* Icon */}
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <div className="text-primary">
                    {feature.icon}
                  </div>
                </div>

                {/* Content */}
                <h3 className="font-semibold text-lg mb-2 text-foreground">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
