"use client";

import { AnimatedGradientText } from "@/components/magicui/animated-gradient-text";
import { BorderBeam } from "@/components/magicui/border-beam";
import { BlurFade } from "@/components/magicui/blur-fade";
import { AnimatedShinyText } from "@/components/magicui/animated-shiny-text";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

export function HeroMagic() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-background via-background to-brand-50/20">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5" />

      <div className="container mx-auto px-4 py-20 text-center">
        <BlurFade delay={0.1} inView>
          <div className="mb-6">
            <AnimatedGradientText className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-brand-200 bg-brand-50/50 text-sm font-medium">
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                <span>Revolucione seu E-commerce</span>
                <ArrowRight className="h-4 w-4" />
              </span>
            </AnimatedGradientText>
          </div>
        </BlurFade>

        <BlurFade delay={0.2} inView>
          <h1 className="text-h1 md:text-6xl lg:text-7xl font-bold mb-6 max-w-4xl mx-auto">
            <span className="text-gradient-brand">ECOMMIND</span>
            <br />
            <AnimatedShinyText className="text-foreground">
              Inteligência que Vende
            </AnimatedShinyText>
          </h1>
        </BlurFade>

        <BlurFade delay={0.3} inView>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
            Transforme dados do Bling em insights via WhatsApp.
            Monitore vendas, estoque e fluxo de caixa em tempo real
            com nossa IA conversacional.
          </p>
        </BlurFade>

        <BlurFade delay={0.4} inView>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <div className="relative">
              <Button
                size="lg"
                className="bg-brand-600 hover:bg-brand-700 text-white px-8 py-4 text-lg font-semibold rounded-xl shadow-brand"
              >
                Começar Grátis
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <BorderBeam size={250} duration={12} delay={9} />
            </div>

            <Button
              variant="outline"
              size="lg"
              className="border-brand-200 text-brand-700 hover:bg-brand-50 px-8 py-4 text-lg font-semibold rounded-xl"
            >
              Ver Demo
            </Button>
          </div>
        </BlurFade>

        <BlurFade delay={0.5} inView>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-brand-600 mb-2">24/7</div>
              <div className="text-muted-foreground">Monitoramento</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-brand-600 mb-2">+50%</div>
              <div className="text-muted-foreground">Eficiência</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-brand-600 mb-2">5min</div>
              <div className="text-muted-foreground">Setup</div>
            </div>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
