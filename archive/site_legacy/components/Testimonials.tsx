"use client";

import { motion } from "framer-motion";
import { BlurFade } from "@/components/magicui/blur-fade";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Carlos Silva",
    role: "CEO, TechStore",
    content: "A ECOMMIND transformou nosso atendimento. Agora respondemos 24/7 e nossas vendas aumentaram 40% em 3 meses.",
    rating: 5,
    company: "TechStore"
  },
  {
    name: "Ana Costa",
    role: "Diretora, ModaFashion",
    content: "Nunca mais perdemos uma venda por falta de resposta. A IA aprende com nosso jeito de atender e os clientes nem percebem a diferença.",
    rating: 5,
    company: "ModaFashion"
  },
  {
    name: "Roberto Lima",
    role: "Fundador, SportMax",
    content: "O ROI foi incrível. Em 6 meses, a plataforma já se pagou e ainda economizamos 20 horas por semana da equipe.",
    rating: 5,
    company: "SportMax"
  }
];

export function Testimonials() {
  return (
    <section className="py-20 bg-surface/30">
      <div className="container mx-auto px-4">
        <BlurFade delay={0.1} inView>
          <div className="text-center mb-16">
            <h2 className="text-h2 md:text-display-xl font-bold mb-6">
              O que nossos{" "}
              <span className="gradient-text">clientes dizem</span>
            </h2>
            <p className="text-body-lg text-muted-foreground max-w-3xl mx-auto">
              Histórias reais de empresas que transformaram seus resultados com a ECOMMIND.
            </p>
          </div>
        </BlurFade>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <BlurFade key={index} delay={0.2 + index * 0.1} inView>
              <motion.div
                className="group relative p-6 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-all duration-300"
                whileHover={{ 
                  y: -5,
                  transition: { duration: 0.2 }
                }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                {/* Rating */}
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star 
                      key={i} 
                      className="w-5 h-5 fill-current" 
                      style={{ color: 'rgb(245, 158, 11)' }}
                    />
                  ))}
                </div>

                {/* Content */}
                <blockquote className="text-body text-foreground mb-6 leading-relaxed">
                  "{testimonial.content}"
                </blockquote>

                {/* Author */}
                <div className="flex items-center gap-3">
                  <div 
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold"
                    style={{ background: 'linear-gradient(135deg, rgb(124, 58, 237) 0%, rgb(168, 85, 247) 100%)' }}
                  >
                    {testimonial.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <div className="text-body font-semibold text-foreground">
                      {testimonial.name}
                    </div>
                    <div className="text-body-sm text-muted-foreground">
                      {testimonial.role}
                    </div>
                  </div>
                </div>

                {/* Company badge */}
                <div 
                  className="absolute top-4 right-4 px-3 py-1 rounded-full text-body-sm font-medium"
                  style={{
                    background: 'rgba(124, 58, 237, 0.1)',
                    color: 'rgb(124, 58, 237)',
                    border: '1px solid rgba(124, 58, 237, 0.2)'
                  }}
                >
                  {testimonial.company}
                </div>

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
              Quer fazer parte dessas histórias de sucesso?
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
                    cta_action: 'começar_minha_historia',
                    cta_location: 'testimonials',
                  });
                }
                
                // Scroll to pricing
                const pricingSection = document.querySelector('#precos');
                if (pricingSection) {
                  pricingSection.scrollIntoView({ behavior: 'smooth' });
                }
              }}
            >
              Começar minha história
            </motion.button>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
