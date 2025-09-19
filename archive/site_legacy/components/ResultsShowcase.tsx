"use client";

import { motion } from "framer-motion";
import { BlurFade } from "@/components/magicui/blur-fade";
import { 
  Clock, 
  TrendingUp, 
  AlertTriangle, 
  ShoppingCart, 
  Zap, 
  DollarSign 
} from "lucide-react";

const results = [
  {
    metric: "-30%",
    title: "Tempo de atendimento",
    description: "Respostas automáticas reduzem drasticamente o tempo de resposta",
    icon: Clock,
    color: "rgb(34, 197, 94)" // success
  },
  {
    metric: "+12%",
    title: "Margem de lucro",
    description: "Otimização de preços e redução de custos operacionais",
    icon: TrendingUp,
    color: "rgb(124, 58, 237)" // primary
  },
  {
    metric: "-25%",
    title: "Ruptura de estoque",
    description: "Alertas inteligentes previnem falta de produtos",
    icon: AlertTriangle,
    color: "rgb(245, 158, 11)" // warning
  },
  {
    metric: "+28%",
    title: "Vendas totais",
    description: "Atendimento 24/7 captura mais oportunidades",
    icon: ShoppingCart,
    color: "rgb(124, 58, 237)" // primary
  },
  {
    metric: "+35%",
    title: "Produtividade",
    description: "Automações liberam tempo para atividades estratégicas",
    icon: Zap,
    color: "rgb(56, 189, 248)" // info
  },
  {
    metric: "+45%",
    title: "ROI em 12 meses",
    description: "Retorno comprovado do investimento na plataforma",
    icon: DollarSign,
    color: "rgb(34, 197, 94)" // success
  }
];

export function ResultsShowcase() {
  return (
    <section id="resultados" className="py-20 bg-surface/30">
      <div className="container mx-auto px-4">
        <BlurFade delay={0.1} inView>
          <div className="text-center mb-16">
            <h2 className="text-h2 md:text-display-xl font-bold mb-6">
              Resultados{" "}
              <span className="gradient-text">comprovados</span>
            </h2>
            <p className="text-body-lg text-muted-foreground max-w-3xl mx-auto">
              Mais de 500 empresas já transformaram seus resultados com a ECOMMIND. 
              Veja o impacto real na prática.
            </p>
          </div>
        </BlurFade>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {results.map((result, index) => (
            <BlurFade key={index} delay={0.2 + index * 0.1} inView>
              <motion.div
                className="group relative p-6 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-all duration-300 text-center"
                whileHover={{ 
                  y: -5,
                  transition: { duration: 0.2 }
                }}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                {/* Icon */}
                <div className="mb-6 flex justify-center">
                  <div 
                    className="w-16 h-16 rounded-xl flex items-center justify-center"
                    style={{ background: `${result.color}20` }}
                  >
                    <result.icon 
                      className="w-8 h-8" 
                      style={{ color: result.color }}
                    />
                  </div>
                </div>

                {/* Metric */}
                <div className="mb-4">
                  <motion.div
                    className="text-4xl md:text-5xl font-bold"
                    style={{ color: result.color }}
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    transition={{ 
                      duration: 0.6, 
                      delay: index * 0.1 + 0.3,
                      type: "spring",
                      stiffness: 200
                    }}
                    viewport={{ once: true }}
                  >
                    {result.metric}
                  </motion.div>
                </div>

                {/* Content */}
                <h3 className="text-h4 font-bold text-foreground mb-3">
                  {result.title}
                </h3>
                <p className="text-body text-muted-foreground leading-relaxed">
                  {result.description}
                </p>

                {/* Hover effect */}
                <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div 
                    className="absolute inset-0 rounded-xl"
                    style={{
                      background: `linear-gradient(135deg, ${result.color}10 0%, ${result.color}20 100%)`,
                      border: `1px solid ${result.color}30`
                    }}
                  />
                </div>
              </motion.div>
            </BlurFade>
          ))}
        </div>

        {/* Bottom Stats */}
        <BlurFade delay={0.8} inView>
          <div className="mt-16 text-center">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto mb-8">
              <div>
                <div className="text-3xl font-bold gradient-text mb-2">500+</div>
                <div className="text-body text-muted-foreground">Empresas ativas</div>
              </div>
              <div>
                <div className="text-3xl font-bold gradient-text mb-2">99.9%</div>
                <div className="text-body text-muted-foreground">Uptime garantido</div>
              </div>
              <div>
                <div className="text-3xl font-bold gradient-text mb-2">4.8/5</div>
                <div className="text-body text-muted-foreground">Satisfação média</div>
              </div>
            </div>
            
            <p className="text-body text-muted-foreground mb-6">
              Quer fazer parte desses resultados?
            </p>
            <motion.button
              className="px-8 py-3 rounded-xl text-cta font-bold transition-all duration-300"
              style={{
                background: 'linear-gradient(135deg, rgb(124, 58, 237) 0%, rgb(168, 85, 247) 100%)',
                color: 'white'
              }}
              whileHover={{ 
                scale: 1.05,
                boxShadow: '0 10px 30px rgba(124, 58, 237, 0.3)'
              }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                // Analytics tracking
                if (typeof window !== 'undefined' && window.dataLayer) {
                  window.dataLayer.push({
                    event: 'cta_click',
                    cta_action: 'quero_esses_resultados',
                    cta_location: 'results_showcase',
                  });
                }
                
                // Scroll to pricing
                const pricingSection = document.querySelector('#precos');
                if (pricingSection) {
                  pricingSection.scrollIntoView({ behavior: 'smooth' });
                }
              }}
            >
              Quero esses resultados
            </motion.button>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
