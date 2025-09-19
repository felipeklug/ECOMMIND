/**
 * Testimonials Section - Depoimentos de Clientes
 */

'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { testimonials, type Testimonial } from '@/features/site/data/testimonials';

interface TestimonialsSectionProps {
  testimonials?: Testimonial[];
  autoPlay?: boolean;
  autoPlayInterval?: number;
}

export function TestimonialsSection({ 
  testimonials: testimonialsProp = testimonials,
  autoPlay = true,
  autoPlayInterval = 5000
}: TestimonialsSectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Auto-play functionality
  useEffect(() => {
    if (!autoPlay || isHovered) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonialsProp.length);
    }, autoPlayInterval);

    return () => clearInterval(interval);
  }, [autoPlay, autoPlayInterval, isHovered, testimonialsProp.length]);

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonialsProp.length);
  };

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonialsProp.length) % testimonialsProp.length);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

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
            O que Nossos Clientes Dizem
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Mais de 500 empresas já transformaram seus resultados com ECOMMIND
          </p>
        </motion.div>

        {/* Testimonials Carousel */}
        <div 
          className="relative max-w-4xl mx-auto"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Main Testimonial */}
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-card border rounded-2xl p-8 md:p-12 text-center"
          >
            {/* Quote Icon */}
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <Quote className="w-6 h-6 text-primary" />
            </div>

            {/* Quote */}
            <blockquote className="text-lg md:text-xl leading-relaxed mb-6 text-foreground">
              "{testimonialsProp[currentIndex].quote}"
            </blockquote>

            {/* Results Badge */}
            {testimonialsProp[currentIndex].results && (
              <Badge 
                variant="outline" 
                className="mb-6 text-green-700 border-green-200 bg-green-50"
              >
                {testimonialsProp[currentIndex].results}
              </Badge>
            )}

            {/* Author */}
            <div className="text-center">
              <div className="font-semibold text-foreground">
                {testimonialsProp[currentIndex].role}
              </div>
              <div className="text-sm text-muted-foreground">
                {testimonialsProp[currentIndex].companySize}
              </div>
            </div>
          </motion.div>

          {/* Navigation Arrows */}
          <Button
            variant="outline"
            size="icon"
            onClick={goToPrevious}
            className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full"
            aria-label="Depoimento anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            onClick={goToNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full"
            aria-label="Próximo depoimento"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        {/* Dots Indicator */}
        <div className="flex justify-center gap-2 mt-8">
          {testimonialsProp.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-2 h-2 rounded-full transition-colors ${
                index === currentIndex 
                  ? 'bg-primary' 
                  : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
              }`}
              aria-label={`Ir para depoimento ${index + 1}`}
            />
          ))}
        </div>

        {/* Grid View for Desktop */}
        <div className="hidden lg:block mt-16">
          <div className="grid grid-cols-3 gap-6">
            {testimonialsProp.slice(0, 3).map((testimonial, index) => (
              <motion.div
                key={testimonial.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-card border rounded-xl p-6"
              >
                <div className="text-sm leading-relaxed mb-4 text-muted-foreground">
                  "{testimonial.quote.substring(0, 120)}..."
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-sm">{testimonial.role}</div>
                    <div className="text-xs text-muted-foreground">
                      {testimonial.companySize}
                    </div>
                  </div>
                  {testimonial.results && (
                    <Badge variant="outline" className="text-xs">
                      {testimonial.results}
                    </Badge>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center mt-12"
        >
          <div className="flex flex-wrap justify-center gap-8 text-sm text-muted-foreground">
            <div className="text-center">
              <div className="font-bold text-2xl text-foreground">500+</div>
              <div>Empresas Ativas</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-2xl text-foreground">4.8/5</div>
              <div>Satisfação Média</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-2xl text-foreground">99.9%</div>
              <div>Uptime</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-2xl text-foreground">24/7</div>
              <div>Suporte</div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
