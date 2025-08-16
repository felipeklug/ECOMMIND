/**
 * Pricing Section - Planos e Preços
 */

'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { Check, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import Link from 'next/link';
import { pricingPlans, type PricingPlan } from '@/features/site/data/pricing';

interface PricingSectionProps {
  plans?: PricingPlan[];
}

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

export function PricingSection({ plans = pricingPlans }: PricingSectionProps) {
  const [isAnnual, setIsAnnual] = useState(false);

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
            Planos que Crescem com Você
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Escolha o plano ideal para o seu negócio. Todos incluem 14 dias grátis.
          </p>

          {/* Annual Toggle */}
          <div className="flex items-center justify-center gap-4">
            <span className={`text-sm ${!isAnnual ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
              Mensal
            </span>
            <Switch
              checked={isAnnual}
              onCheckedChange={setIsAnnual}
              aria-label="Alternar entre planos mensais e anuais"
            />
            <span className={`text-sm ${isAnnual ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
              Anual
            </span>
            <Badge variant="secondary" className="ml-2">
              15% OFF
            </Badge>
          </div>
        </motion.div>

        {/* Pricing Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto"
        >
          {plans.map((plan, index) => (
            <motion.div
              key={plan.id}
              variants={itemVariants}
              className="group relative"
            >
              {/* Recommended Badge */}
              {plan.recommended && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                  <Badge className="bg-primary text-primary-foreground px-3 py-1">
                    <Star className="w-3 h-3 mr-1" />
                    Recomendado
                  </Badge>
                </div>
              )}

              <div className={`bg-card border rounded-2xl p-6 h-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${
                plan.recommended ? 'border-primary shadow-md' : ''
              }`}>
                {/* Plan Header */}
                <div className="text-center mb-6">
                  <h3 className="font-bold text-xl mb-2">{plan.name}</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    {plan.description}
                  </p>
                  
                  {/* Price */}
                  <div className="mb-4">
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-3xl font-bold">
                        R$ {isAnnual ? plan.annualPrice : plan.monthlyPrice}
                      </span>
                      <span className="text-muted-foreground">/mês</span>
                    </div>
                    {isAnnual && (
                      <div className="text-xs text-muted-foreground">
                        R$ {plan.annualPrice * 12}/ano • Economize {plan.annualDiscount}%
                      </div>
                    )}
                  </div>
                </div>

                {/* Features */}
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary" />
                    <span className="text-sm">{plan.users} usuários inclusos</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary" />
                    <span className="text-sm">{plan.ticketsPerMonth.toLocaleString()} tickets/mês</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary" />
                    <span className="text-sm">{plan.storage} de armazenamento</span>
                  </div>
                  
                  {/* Integrations */}
                  <div className="pt-2 border-t">
                    <div className="text-xs font-medium text-muted-foreground mb-2">
                      INTEGRAÇÕES:
                    </div>
                    {plan.integrations.map((integration, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Check className="w-3 h-3 text-primary" />
                        <span className="text-xs">{integration}</span>
                      </div>
                    ))}
                  </div>

                  {/* Modules */}
                  <div className="pt-2 border-t">
                    <div className="text-xs font-medium text-muted-foreground mb-2">
                      MÓDULOS:
                    </div>
                    {plan.modules.map((module, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Check className="w-3 h-3 text-primary" />
                        <span className="text-xs">{module}</span>
                      </div>
                    ))}
                  </div>

                  {/* Add-ons */}
                  {plan.addOns && plan.addOns.length > 0 && (
                    <div className="pt-2 border-t">
                      <div className="text-xs font-medium text-muted-foreground mb-2">
                        ADD-ONS DISPONÍVEIS:
                      </div>
                      {plan.addOns.map((addon, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <Check className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">{addon}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* CTA */}
                <Button 
                  asChild 
                  className={`w-full ${
                    plan.recommended 
                      ? 'bg-primary text-primary-foreground hover:bg-primary/90' 
                      : ''
                  }`}
                  variant={plan.recommended ? 'default' : 'outline'}
                >
                  <Link href={plan.ctaHref}>
                    {plan.ctaText}
                  </Link>
                </Button>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom Note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center mt-12"
        >
          <p className="text-sm text-muted-foreground">
            Todos os planos incluem 14 dias grátis • Sem cartão de crédito • Cancele quando quiser
          </p>
        </motion.div>
      </div>
    </section>
  );
}
