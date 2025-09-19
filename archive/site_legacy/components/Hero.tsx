"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle } from "lucide-react";
import { BlurFade } from "@/components/magicui/blur-fade";
import { BorderBeam } from "@/components/magicui/border-beam";

const trustIndicators = [
  "500+ empresas",
  "99.9% disponibilidade",
  "15+ integrações",
  "Satisfação 4.8/5"
];

export function Hero() {
  const handleCTAClick = (action: string) => {
    // Analytics tracking
    if (typeof window !== 'undefined' && window.dataLayer) {
      window.dataLayer.push({
        event: 'cta_click',
        cta_action: action,
        cta_location: 'hero',
      });
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Minimalista background */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(1200px 600px at 70% -10%, rgba(124,58,237,.15), transparent 60%), radial-gradient(800px 400px at 10% 10%, rgba(168,85,247,.15), transparent 50%)'
        }}
      />

      <div className="container mx-auto px-4 py-20 relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          {/* Headline minimalista */}
          <BlurFade delay={0.1} inView>
            <h1 className="text-6xl md:text-8xl font-black mb-8 leading-[0.9] tracking-tight">
              <span className="text-white">Nunca mais</span>
              <br />
              <span className="text-white">perca venda</span>
              <br />
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                por falta de resposta.
              </span>
            </h1>
          </BlurFade>

          {/* Subheadline limpa */}
          <BlurFade delay={0.2} inView>
            <p className="text-xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed">
              Unifique seus atendimentos e automatize respostas com IA no{" "}
              <span className="text-green-400">WhatsApp</span>,{" "}
              <span className="text-orange-400">Shopee</span>,{" "}
              <span className="text-yellow-400">Mercado Livre</span> e{" "}
              <span className="text-blue-400">e-mail</span> — tudo num só lugar.
            </p>
          </BlurFade>

          {/* CTAs minimalistas */}
          <BlurFade delay={0.3} inView>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
              <div className="relative">
                <Button
                  size="lg"
                  onClick={() => handleCTAClick('começar_agora')}
                  className="px-10 py-4 text-lg font-semibold rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white border-0"
                >
                  Começar agora
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <BorderBeam size={250} duration={12} delay={9} />
              </div>

              <Button
                variant="outline"
                size="lg"
                onClick={() => handleCTAClick('ver_demo')}
                className="px-10 py-4 text-lg font-semibold rounded-xl border-white/20 text-white hover:bg-white/5"
              >
                Ver demonstração
              </Button>
            </div>
          </BlurFade>

          {/* Trust indicators minimalistas */}
          <BlurFade delay={0.4} inView>
            <div className="flex flex-wrap justify-center items-center gap-8 text-sm text-gray-400">
              {trustIndicators.map((indicator, index) => (
                <div key={index} className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <span>{indicator}</span>
                </div>
              ))}
            </div>
          </BlurFade>
        </div>
      </div>
    </section>
  );
}

// Type declaration for analytics
declare global {
  interface Window {
    dataLayer: any[];
  }
}
