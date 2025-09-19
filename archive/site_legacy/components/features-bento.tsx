"use client";

import { BentoCard, BentoGrid } from "@/components/magicui/bento-grid";
import { BlurFade } from "@/components/magicui/blur-fade";
import { 
  MessageSquare, 
  BarChart3, 
  Package, 
  DollarSign, 
  Bell, 
  Zap,
  TrendingUp,
  Shield
} from "lucide-react";

const features = [
  {
    Icon: MessageSquare,
    name: "WhatsApp Inteligente",
    description: "Converse com seus dados via WhatsApp. Pergunte sobre vendas, estoque e receba insights instantâneos.",
    href: "#whatsapp",
    cta: "Saiba mais",
    className: "col-span-3 lg:col-span-1",
    background: (
      <div className="absolute inset-0 bg-gradient-to-br from-brand-100/50 to-accent-100/30 rounded-lg" />
    ),
  },
  {
    Icon: BarChart3,
    name: "Analytics em Tempo Real",
    description: "Dashboards dinâmicos com métricas de vendas, margem e performance por canal.",
    href: "#analytics",
    cta: "Ver demo",
    className: "col-span-3 lg:col-span-2",
    background: (
      <div className="absolute inset-0 bg-gradient-to-br from-blue-100/50 to-brand-100/30 rounded-lg" />
    ),
  },
  {
    Icon: Package,
    name: "Gestão de Estoque",
    description: "Alertas automáticos de ruptura, previsão de demanda e sugestões de reposição.",
    href: "#estoque",
    cta: "Explorar",
    className: "col-span-3 lg:col-span-2",
    background: (
      <div className="absolute inset-0 bg-gradient-to-br from-green-100/50 to-brand-100/30 rounded-lg" />
    ),
  },
  {
    Icon: DollarSign,
    name: "Fluxo de Caixa",
    description: "Projeções financeiras e controle de recebíveis integrado com Bling.",
    href: "#financeiro",
    cta: "Conhecer",
    className: "col-span-3 lg:col-span-1",
    background: (
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-100/50 to-accent-100/30 rounded-lg" />
    ),
  },
  {
    Icon: Bell,
    name: "Alertas Inteligentes",
    description: "Notificações proativas sobre oportunidades e problemas críticos.",
    href: "#alertas",
    cta: "Ver alertas",
    className: "col-span-3 lg:col-span-1",
    background: (
      <div className="absolute inset-0 bg-gradient-to-br from-red-100/50 to-brand-100/30 rounded-lg" />
    ),
  },
  {
    Icon: Zap,
    name: "Automação de Tarefas",
    description: "Automatize processos repetitivos e foque no que realmente importa.",
    href: "#automacao",
    cta: "Automatizar",
    className: "col-span-3 lg:col-span-1",
    background: (
      <div className="absolute inset-0 bg-gradient-to-br from-purple-100/50 to-brand-100/30 rounded-lg" />
    ),
  },
  {
    Icon: TrendingUp,
    name: "Previsões IA",
    description: "Machine learning para prever tendências e otimizar estratégias de venda.",
    href: "#ia",
    cta: "Ver IA",
    className: "col-span-3 lg:col-span-1",
    background: (
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-100/50 to-brand-100/30 rounded-lg" />
    ),
  },
];

export function FeaturesBento() {
  return (
    <section className="py-20 bg-gradient-to-b from-background to-brand-50/20">
      <div className="container mx-auto px-4">
        <BlurFade delay={0.1} inView>
          <div className="text-center mb-16">
            <h2 className="text-h2 md:text-5xl font-bold mb-6">
              <span className="text-gradient-brand">Funcionalidades</span> que Transformam
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Descubra como o ECOMMIND revoluciona a gestão do seu e-commerce 
              com inteligência artificial e automação avançada.
            </p>
          </div>
        </BlurFade>

        <BlurFade delay={0.2} inView>
          <BentoGrid>
            {features.map((feature, idx) => (
              <BentoCard key={idx} {...feature} />
            ))}
          </BentoGrid>
        </BlurFade>
      </div>
    </section>
  );
}
