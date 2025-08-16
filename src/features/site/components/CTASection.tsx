/**
 * CTA Section - Call to Action Final
 */

'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Zap, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface CTASectionProps {
  title?: string;
  subtitle?: string;
  primaryCTA?: {
    text: string;
    href: string;
  };
  secondaryCTA?: {
    text: string;
    href: string;
  };
}

const defaultProps = {
  title: 'Pronto para Transformar seu E-commerce?',
  subtitle: 'Junte-se a mais de 500 empresas que já aumentaram sua margem em 23% com ECOMMIND',
  primaryCTA: {
    text: 'Começar Grátis Agora',
    href: '/register'
  },
  secondaryCTA: {
    text: 'Falar com Especialista',
    href: '/contact'
  }
};

export function CTASection({
  title = defaultProps.title,
  subtitle = defaultProps.subtitle,
  primaryCTA = defaultProps.primaryCTA,
  secondaryCTA = defaultProps.secondaryCTA
}: CTASectionProps) {
  return (
    <section className="py-20 bg-gradient-to-br from-primary via-primary to-primary/80 text-primary-foreground relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-white/10 blur-xl" />
        <div className="absolute bottom-10 right-10 w-48 h-48 rounded-full bg-white/5 blur-2xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-4xl mx-auto"
        >
          {/* Main Title */}
          <h2 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">
            {title}
          </h2>

          {/* Subtitle */}
          <p className="text-lg md:text-xl mb-8 text-primary-foreground/90 leading-relaxed">
            {subtitle}
          </p>

          {/* Benefits Highlights */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-wrap justify-center gap-6 mb-10 text-sm"
          >
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4" />
              <span>Setup em 5 minutos</span>
            </div>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              <span>14 dias grátis</span>
            </div>
            <div className="flex items-center gap-2">
              <ArrowRight className="w-4 h-4" />
              <span>Sem cartão de crédito</span>
            </div>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Button
              asChild
              size="lg"
              className="bg-white text-primary hover:bg-white/90 shadow-lg hover:shadow-xl transition-all duration-300 group min-w-[200px]"
            >
              <Link href={primaryCTA.href}>
                {primaryCTA.text}
                <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-white/30 text-white hover:bg-white/10 hover:border-white/50 min-w-[200px]"
            >
              <Link href={secondaryCTA.href}>
                {secondaryCTA.text}
              </Link>
            </Button>
          </motion.div>

          {/* Trust Indicators */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="mt-12 pt-8 border-t border-white/20"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div>
                <div className="text-2xl font-bold mb-1">500+</div>
                <div className="text-sm text-primary-foreground/80">Empresas Ativas</div>
              </div>
              <div>
                <div className="text-2xl font-bold mb-1">23%</div>
                <div className="text-sm text-primary-foreground/80">Aumento Médio de Margem</div>
              </div>
              <div>
                <div className="text-2xl font-bold mb-1">99.9%</div>
                <div className="text-sm text-primary-foreground/80">Uptime Garantido</div>
              </div>
              <div>
                <div className="text-2xl font-bold mb-1">4.8/5</div>
                <div className="text-sm text-primary-foreground/80">Satisfação</div>
              </div>
            </div>
          </motion.div>

          {/* Security Note */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="mt-8 text-center"
          >
            <p className="text-sm text-primary-foreground/70">
              🔒 Seus dados protegidos com criptografia AES-256 e conformidade LGPD
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
