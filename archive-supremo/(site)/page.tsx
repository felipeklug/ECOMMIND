/**
 * Home Page - ECOMMIND Design System
 * Landing page with all sections
 */

import { Metadata } from 'next';
import { Hero } from '@/features/site/components/Hero';
import { DifferentialsGrid } from '@/features/site/components/DifferentialsGrid';
import { ModulesGrid } from '@/features/site/components/ModulesGrid';
import { HowItWorks } from '@/features/site/components/HowItWorks';
import { ResultsShowcase } from '@/features/site/components/ResultsShowcase';
import { NumbersThatMatter } from '@/features/site/components/NumbersThatMatter';
import { Testimonials } from '@/features/site/components/Testimonials';
import { PricingSection } from '@/features/site/components/PricingSection';
import { SecuritySection } from '@/features/site/components/SecuritySection';
import { FAQSection } from '@/features/site/components/FAQSection';
import { FinalCTA } from '@/features/site/components/FinalCTA';

export const metadata: Metadata = {
  title: 'ECOMMIND — Nunca mais perca venda por falta de resposta',
  description: 'Unifique atendimentos, automatize respostas com IA e venda mais. WhatsApp, Shopee e Mercado Livre em um só lugar.',
  openGraph: {
    title: 'ECOMMIND — Nunca mais perca venda por falta de resposta',
    description: 'Unifique atendimentos, automatize respostas com IA e venda mais. WhatsApp, Shopee e Mercado Livre em um só lugar.',
    url: 'https://ecommind.com',
    images: [
      {
        url: '/og/cover.png',
        width: 1200,
        height: 630,
        alt: 'ECOMMIND - Plataforma de atendimento com IA',
      },
    ],
  },
};

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <Hero />

      {/* Differentials Grid - #funcionalidades */}
      <DifferentialsGrid />

      {/* Modules Grid */}
      <ModulesGrid />

      {/* How It Works - #como-funciona */}
      <HowItWorks />

      {/* Results Showcase - #resultados */}
      <ResultsShowcase />

      {/* Numbers That Matter */}
      <NumbersThatMatter />

      {/* Testimonials */}
      <Testimonials />

      {/* Pricing Section - #precos */}
      <PricingSection />

      {/* Security & Compliance */}
      <SecuritySection />

      {/* FAQ Section - #faq */}
      <FAQSection />

      {/* Final CTA */}
      <FinalCTA />
    </>
  );
}
