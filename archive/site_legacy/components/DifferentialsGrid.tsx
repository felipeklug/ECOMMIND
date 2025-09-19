"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { BlurFade } from "@/components/magicui/blur-fade";
import { NeonGradientCard } from "@/components/magicui/neon-gradient-card";
import { ShineBorder } from "@/components/magicui/shine-border";
import {
  MessageSquare,
  Settings,
  Brain,
  Zap,
  Shield,
  DollarSign
} from "lucide-react";

const differentiators = [
  {
    icon: MessageSquare,
    title: "Chat 360 Omnichannel",
    description: "Atendimento unificado via WhatsApp com chatbots inteligentes e automações"
  },
  {
    icon: Settings,
    title: "BI em Tempo Real",
    description: "Dashboards inteligentes com insights acionáveis para tomada de decisão rápida"
  },
  {
    icon: Brain,
    title: "Missões IA",
    description: "Inteligência artificial que executa tarefas automaticamente e gera resultados"
  },
  {
    icon: Zap,
    title: "Integrações Nativas",
    description: "Conecte Bling, Mercado Livre, Shopee e outros canais em poucos cliques"
  },
  {
    icon: Shield,
    title: "Segurança LGPD",
    description: "Criptografia AES-256, RLS e conformidade total com regulamentações"
  },
  {
    icon: DollarSign,
    title: "Performance Otimizada",
    description: "Infraestrutura escalável com 99.9% de uptime e resposta sub-segundo"
  }
];

export function DifferentialsGrid() {
  return (
    <section id="funcionalidades" className="py-24 bg-surface/30">
      <div className="container mx-auto px-4">
        <BlurFade delay={0.1} inView>
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold mb-6 text-white">
              Por que escolher o{" "}
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                ECOMMIND?
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              A única plataforma que une BI, automação e gestão em uma experiência premium
            </p>
          </div>
        </BlurFade>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {differentiators.map((item, index) => (
            <BlurFade key={index} delay={0.2 + index * 0.1} inView>
              <motion.div
                className="group relative p-8 rounded-2xl bg-surface border border-white/10 hover:border-purple-500/30 transition-all duration-300"
                whileHover={{ y: -4 }}
              >
                {/* Icon */}
                <div className="mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                    <item.icon className="w-6 h-6 text-white" />
                  </div>
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-white mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-400 leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            </BlurFade>
          ))}
        </div>

        {/* Bottom CTA */}
        <BlurFade delay={0.8} inView>
          <div className="text-center mt-16">
            <motion.button
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold hover:shadow-lg hover:shadow-purple-500/25 transition-all duration-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                // Analytics tracking
                if (typeof window !== 'undefined' && window.dataLayer) {
                  window.dataLayer.push({
                    event: 'cta_click',
                    cta_action: 'conhecer_funcionalidades',
                    cta_location: 'differentials_grid',
                  });
                }

                // Scroll to pricing
                const pricingSection = document.querySelector('#precos');
                if (pricingSection) {
                  pricingSection.scrollIntoView({ behavior: 'smooth' });
                }
              }}
            >
              Conhecer todos os recursos
            </motion.button>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
