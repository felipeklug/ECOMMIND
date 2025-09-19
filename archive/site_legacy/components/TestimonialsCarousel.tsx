/**
 * Testimonials Carousel - ECOMMIND Design System
 * Premium testimonials carousel with auto-play
 */

'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SectionHeader } from '@/components/primitives/SectionHeader';
import { testimonials, type Testimonial } from '@/features/site/data/testimonials';

interface TestimonialsCarouselProps {
  items?: Testimonial[];
  autoplay?: boolean;
  autoplayInterval?: number;
}

export function TestimonialsCarousel({ 
  items = testimonials,
  autoplay = true,
  autoplayInterval = 5000
}: TestimonialsCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Auto-play functionality
  useEffect(() => {
    if (!autoplay || isHovered) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, autoplayInterval);

    return () => clearInterval(interval);
  }, [autoplay, autoplayInterval, isHovered, items.length]);

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % items.length);
  };

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  return (
    <section className="py-20 bg-muted/50">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <SectionHeader
            eyebrow="Depoimentos"
            title="O que Nossos Clientes Dizem"
            description="Histórias reais de empresas que transformaram seus resultados com ECOMMIND"
            align="center"
          />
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
            className="bg-card border rounded-2xl p-8 md:p-12 text-center shadow-soft"
          >
            {/* Quote Icon */}
            <div className="w-12 h-12 rounded-full bg-primary-500/10 flex items-center justify-center mx-auto mb-6">
              <Quote className="w-6 h-6 text-primary-400" />
            </div>

            {/* Quote */}
            <blockquote className="text-lg md:text-xl leading-relaxed mb-6 text-foreground">
              "{items[currentIndex].quote}"
            </blockquote>

            {/* Results Badge */}
            {items[currentIndex].results && (
              <Badge 
                variant="success" 
                className="mb-6"
              >
                {items[currentIndex].results}
              </Badge>
            )}

            {/* Author */}
            <div className="text-center">
              <div className="font-semibold text-foreground">
                {items[currentIndex].role}
              </div>
              <div className="text-sm text-muted-foreground">
                {items[currentIndex].companySize}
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
          {items.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-2 h-2 rounded-full transition-colors ${
                index === currentIndex 
                  ? 'bg-primary-500' 
                  : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
              }`}
              aria-label={`Ir para depoimento ${index + 1}`}
            />
          ))}
        </div>

        {/* Grid View for Desktop */}
        <div className="hidden lg:block mt-16">
          <div className="grid grid-cols-3 gap-6">
            {items.slice(0, 3).map((testimonial, index) => (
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
      </div>
    </section>
  );
}
