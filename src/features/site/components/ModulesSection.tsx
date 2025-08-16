/**
 * Modules Section - Módulos ECOMMIND
 */

'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { modules, type Module } from '@/features/site/data/modules';

interface ModulesSectionProps {
  modules?: Module[];
}

const categoryColors = {
  core: 'bg-blue-100 text-blue-800 border-blue-200',
  chat: 'bg-green-100 text-green-800 border-green-200',
  bi: 'bg-purple-100 text-purple-800 border-purple-200',
  planning: 'bg-orange-100 text-orange-800 border-orange-200',
  marketing: 'bg-pink-100 text-pink-800 border-pink-200',
  operations: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  intelligence: 'bg-indigo-100 text-indigo-800 border-indigo-200'
};

const categoryLabels = {
  core: 'Core',
  chat: 'Chat 360',
  bi: 'BI',
  planning: 'Planejamento',
  marketing: 'Marketing',
  operations: 'Operações',
  intelligence: 'Intelligence'
};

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

export function ModulesSection({ modules: modulesProp = modules }: ModulesSectionProps) {
  return (
    <section className="py-20 bg-muted/50">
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
            Módulos Especializados
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Cada módulo foi desenvolvido para resolver desafios específicos do seu e-commerce
          </p>
        </motion.div>

        {/* Modules Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {modulesProp.map((module, index) => (
            <motion.div
              key={module.key}
              variants={itemVariants}
              className="group"
            >
              <div className="bg-card border rounded-2xl p-6 h-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                {/* Category Badge */}
                <div className="flex items-center justify-between mb-4">
                  <Badge 
                    variant="outline" 
                    className={categoryColors[module.category]}
                  >
                    {categoryLabels[module.category]}
                  </Badge>
                </div>

                {/* Title & Summary */}
                <h3 className="font-bold text-xl mb-2 text-foreground">
                  {module.title}
                </h3>
                <p className="text-muted-foreground mb-4 leading-relaxed">
                  {module.summary}
                </p>

                {/* Highlights */}
                <div className="space-y-2 mb-6">
                  {module.highlights.slice(0, 3).map((highlight, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-muted-foreground">
                        {highlight}
                      </span>
                    </div>
                  ))}
                  {module.highlights.length > 3 && (
                    <div className="text-xs text-muted-foreground">
                      +{module.highlights.length - 3} funcionalidades
                    </div>
                  )}
                </div>

                {/* CTA */}
                {module.ctaHref && (
                  <Button 
                    asChild 
                    variant="outline" 
                    size="sm" 
                    className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                  >
                    <Link href={module.ctaHref}>
                      Ver Detalhes
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
