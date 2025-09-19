"use client";

import { motion } from "framer-motion";
import { BlurFade } from "@/components/magicui/blur-fade";
import { Button } from "@/components/ui/button";
import { ArrowRight, MessageSquare, Sparkles } from "lucide-react";

export function FinalCTA() {
  const handleCTAClick = (action: string) => {
    // Analytics tracking
    if (typeof window !== 'undefined' && window.dataLayer) {
      window.dataLayer.push({
        event: 'cta_click',
        cta_action: action,
        cta_location: 'final_cta',
      });
    }
  };

  return (
    <section className="py-20 bg-gradient-to-b from-background to-surface/50 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0">
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl"
          style={{ background: 'rgba(124, 58, 237, 0.1)' }}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-3xl"
          style={{ background: 'rgba(168, 85, 247, 0.1)' }}
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.5, 0.3, 0.5],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 4,
          }}
        />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <BlurFade delay={0.1} inView>
            <div className="mb-8">
              <motion.div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 text-sm font-medium mb-6"
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
              >
                <Sparkles className="w-4 h-4" style={{ color: 'rgb(124, 58, 237)' }} />
                <span>Transforme seu atendimento hoje mesmo</span>
              </motion.div>
            </div>
          </BlurFade>

          <BlurFade delay={0.2} inView>
            <h2 className="text-h2 md:text-display-xl font-bold mb-6 leading-tight">
              Chega de perder venda.{" "}
              <span className="gradient-text">
                Deixe a ECOMMIND responder por você 24/7.
              </span>
            </h2>
          </BlurFade>

          <BlurFade delay={0.3} inView>
            <p className="text-body-lg text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
              Junte-se a mais de 500 empresas que já transformaram seus resultados. 
              Comece grátis hoje e veja a diferença em poucos dias.
            </p>
          </BlurFade>

          <BlurFade delay={0.4} inView>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button 
                  size="lg" 
                  onClick={() => handleCTAClick('começar_agora_final')}
                  className="px-8 py-4 text-cta rounded-xl shadow-brand-md"
                  style={{ 
                    background: 'linear-gradient(135deg, rgb(124, 58, 237) 0%, rgb(168, 85, 247) 100%)',
                    color: 'white'
                  }}
                >
                  Começar agora
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </motion.div>
              
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => handleCTAClick('falar_especialista')}
                className="border-white/20 text-foreground hover:bg-white/5 px-8 py-4 text-cta rounded-xl"
              >
                <MessageSquare className="mr-2 h-5 w-5" />
                Falar com especialista
              </Button>
            </div>
          </BlurFade>

          {/* Trust indicators */}
          <BlurFade delay={0.5} inView>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="text-2xl font-bold gradient-text mb-2">14 dias</div>
                <div className="text-body-sm text-muted-foreground">Teste grátis</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold gradient-text mb-2">Sem cartão</div>
                <div className="text-body-sm text-muted-foreground">Para começar</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold gradient-text mb-2">Suporte 24/7</div>
                <div className="text-body-sm text-muted-foreground">Sempre disponível</div>
              </div>
            </div>
          </BlurFade>

          {/* Final message */}
          <BlurFade delay={0.6} inView>
            <div className="mt-12 p-6 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm">
              <p className="text-body text-muted-foreground">
                <strong className="text-foreground">Mais de 500 empresas</strong> já escolheram a ECOMMIND.{" "}
                <strong className="text-foreground">Seja a próxima</strong> a transformar seus resultados.
              </p>
            </div>
          </BlurFade>
        </div>
      </div>
    </section>
  );
}
