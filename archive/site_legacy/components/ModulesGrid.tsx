"use client";

import { motion } from "framer-motion";
import { BlurFade } from "@/components/magicui/blur-fade";
import { Button } from "@/components/ui/button";
import { 
  BarChart3, 
  MessageSquare, 
  ShoppingCart, 
  Calendar, 
  Megaphone, 
  Settings 
} from "lucide-react";

const modules = [
  {
    name: "Core",
    description: "Dashboard principal com visão 360° do seu negócio",
    icon: BarChart3,
    features: ["Dashboard unificado", "Métricas em tempo real", "Alertas inteligentes"]
  },
  {
    name: "Chat 360",
    description: "Atendimento unificado com IA em todos os canais",
    icon: MessageSquare,
    features: ["WhatsApp Business", "Mercado Livre", "Shopee", "E-mail"]
  },
  {
    name: "Vendas",
    description: "Gestão completa de vendas e relacionamento",
    icon: ShoppingCart,
    features: ["CRM integrado", "Pipeline de vendas", "Automações"]
  },
  {
    name: "Planejamento",
    description: "Previsões e planejamento estratégico",
    icon: Calendar,
    features: ["Forecasting", "Metas e KPIs", "Cenários"]
  },
  {
    name: "Marketing Ads",
    description: "Gestão de campanhas e performance",
    icon: Megaphone,
    features: ["Google Ads", "Facebook Ads", "ROI tracking"]
  },
  {
    name: "Operações",
    description: "Automação de processos operacionais",
    icon: Settings,
    features: ["Estoque", "Logística", "Fornecedores"]
  }
];

export function ModulesGrid() {
  return (
    <section className="py-20 bg-surface/30">
      <div className="container mx-auto px-4">
        <BlurFade delay={0.1} inView>
          <div className="text-center mb-16">
            <h2 className="text-h2 md:text-display-xl font-bold mb-6">
              Módulos{" "}
              <span className="gradient-text">Especializados</span>
            </h2>
            <p className="text-body-lg text-muted-foreground max-w-3xl mx-auto">
              Cada módulo foi desenvolvido para resolver desafios específicos do seu e-commerce, 
              trabalhando em perfeita harmonia.
            </p>
          </div>
        </BlurFade>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {modules.map((module, index) => (
            <BlurFade key={index} delay={0.2 + index * 0.1} inView>
              <motion.div
                className="group relative p-6 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-all duration-300"
                whileHover={{ 
                  y: -5,
                  transition: { duration: 0.2 }
                }}
              >
                {/* Icon */}
                <div className="mb-6">
                  <div 
                    className="w-14 h-14 rounded-xl flex items-center justify-center"
                    style={{ background: 'rgba(124, 58, 237, 0.1)' }}
                  >
                    <module.icon 
                      className="w-7 h-7" 
                      style={{ color: 'rgb(124, 58, 237)' }}
                    />
                  </div>
                </div>

                {/* Content */}
                <h3 className="text-h4 font-bold text-foreground mb-3">
                  {module.name}
                </h3>
                <p className="text-body text-muted-foreground mb-6 leading-relaxed">
                  {module.description}
                </p>

                {/* Features */}
                <ul className="space-y-2 mb-6">
                  {module.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-body-sm text-muted-foreground">
                      <div 
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ background: 'rgb(124, 58, 237)' }}
                      />
                      {feature}
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="text-body-sm font-medium group-hover:text-primary transition-colors"
                >
                  Ver detalhes
                </Button>

                {/* Hover effect */}
                <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div 
                    className="absolute inset-0 rounded-xl"
                    style={{
                      background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)',
                      border: '1px solid rgba(124, 58, 237, 0.2)'
                    }}
                  />
                </div>
              </motion.div>
            </BlurFade>
          ))}
        </div>

        {/* Bottom CTA */}
        <BlurFade delay={0.8} inView>
          <div className="text-center mt-16">
            <p className="text-body text-muted-foreground mb-6">
              Quer ver todos os módulos em ação?
            </p>
            <Button
              size="lg"
              className="px-8 py-3 text-cta"
              style={{
                background: 'linear-gradient(135deg, rgb(124, 58, 237) 0%, rgb(168, 85, 247) 100%)',
                color: 'white'
              }}
            >
              Agendar demonstração
            </Button>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
