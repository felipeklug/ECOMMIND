import { Hero } from "@/features/site/components/Hero"
import { DifferentialsGrid } from "@/features/site/components/DifferentialsGrid"
import { ModulesGrid } from "@/features/site/components/ModulesGrid"
import { HowItWorks } from "@/features/site/components/HowItWorks"
import { ResultsShowcase } from "@/features/site/components/ResultsShowcase"
import { NumbersThatMatter } from "@/features/site/components/NumbersThatMatter"
import { Testimonials } from "@/features/site/components/Testimonials"
import { PricingSection } from "@/features/site/components/PricingSection"
import { SecuritySection } from "@/features/site/components/SecuritySection"
import { FAQSection } from "@/features/site/components/FAQSection"
import { FinalCTA } from "@/features/site/components/FinalCTA"

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section data-hero data-section="hero">
        <Hero />
      </section>

      {/* Modules Section */}
      <section id="modulos" data-section="modulos" className="scroll-mt-20">
        <ModulesGrid />
      </section>

      {/* Differentials */}
      <section data-section="differentials">
        <DifferentialsGrid />
      </section>

      {/* How It Works */}
      <section id="como-funciona" data-section="como-funciona" className="scroll-mt-20">
        <HowItWorks />
      </section>

      {/* Results Showcase */}
      <section data-section="results">
        <ResultsShowcase />
      </section>

      {/* Numbers That Matter */}
      <section data-section="numbers">
        <NumbersThatMatter />
      </section>

      {/* Testimonials */}
      <section data-section="testimonials">
        <Testimonials />
      </section>

      {/* Pricing */}
      <section id="precos" data-section="precos" data-pricing className="scroll-mt-20">
        <PricingSection />
      </section>

      {/* Security */}
      <section data-section="security">
        <SecuritySection />
      </section>

      {/* FAQ */}
      <section id="faq" data-section="faq" className="scroll-mt-20">
        <FAQSection />
      </section>

      {/* Final CTA */}
      <section data-section="final-cta">
        <FinalCTA />
      </section>
    </>
  )
}
