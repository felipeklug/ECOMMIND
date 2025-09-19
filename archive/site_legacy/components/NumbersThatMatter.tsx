"use client";

import { motion } from "framer-motion";
import { BlurFade } from "@/components/magicui/blur-fade";

const numbers = [
  { value: "500+", label: "Empresas" },
  { value: "23%", label: "Margem média ↑" },
  { value: "20h/sem", label: "economizadas" },
  { value: "94%", label: "Previsões precisas" },
  { value: "340%", label: "ROI 12m" },
  { value: "99.9%", label: "Uptime" }
];

export function NumbersThatMatter() {
  return (
    <section className="py-20 bg-gradient-to-b from-surface/50 to-background">
      <div className="container mx-auto px-4">
        <BlurFade delay={0.1} inView>
          <div className="text-center mb-16">
            <h2 className="text-h2 md:text-display-xl font-bold mb-6">
              Números que{" "}
              <span className="gradient-text">importam</span>
            </h2>
            <p className="text-body-lg text-muted-foreground max-w-3xl mx-auto">
              Dados reais de empresas que transformaram seus resultados com a ECOMMIND.
            </p>
          </div>
        </BlurFade>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 max-w-6xl mx-auto">
          {numbers.map((number, index) => (
            <BlurFade key={index} delay={0.2 + index * 0.1} inView>
              <motion.div
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <motion.div
                  className="text-3xl md:text-4xl font-bold gradient-text mb-2"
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
                  {number.value}
                </motion.div>
                <div className="text-body text-muted-foreground">
                  {number.label}
                </div>
              </motion.div>
            </BlurFade>
          ))}
        </div>
      </div>
    </section>
  );
}
