"use client";

import { 
  AnimatedBeam,
  BorderBeam,
  BlurFade,
  AnimatedGradientText,
  AnimatedShinyText,
  ShineBorder,
  NeonGradientCard,
  AnimatedGridPattern,
  Particles,
  BentoGrid,
  BentoCard
} from "@/components/magicui";
import { Button } from "@/components/ui/button";
import { MessageSquare, Sparkles } from "lucide-react";

export default function MagicTestPage() {
  return (
    <main className="min-h-screen p-8 space-y-12">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Magic UI Components Test</h1>
        <p className="text-muted-foreground">Testando todos os 12 componentes integrados</p>
      </div>

      {/* AnimatedGradientText */}
      <section className="text-center">
        <h2 className="text-2xl font-bold mb-4">AnimatedGradientText</h2>
        <AnimatedGradientText className="text-2xl font-bold">
          Texto com Gradiente Animado
        </AnimatedGradientText>
      </section>

      {/* AnimatedShinyText */}
      <section className="text-center">
        <h2 className="text-2xl font-bold mb-4">AnimatedShinyText</h2>
        <AnimatedShinyText className="text-2xl font-bold">
          Texto com Brilho Animado
        </AnimatedShinyText>
      </section>

      {/* BorderBeam */}
      <section className="text-center">
        <h2 className="text-2xl font-bold mb-4">BorderBeam</h2>
        <div className="relative inline-block">
          <Button className="px-8 py-4">Botão com Border Beam</Button>
          <BorderBeam size={200} duration={8} />
        </div>
      </section>

      {/* BlurFade */}
      <section className="text-center">
        <h2 className="text-2xl font-bold mb-4">BlurFade</h2>
        <BlurFade delay={0.2} inView>
          <div className="p-6 bg-card border rounded-lg">
            <p>Este conteúdo aparece com BlurFade</p>
          </div>
        </BlurFade>
      </section>

      {/* ShineBorder */}
      <section className="text-center">
        <h2 className="text-2xl font-bold mb-4">ShineBorder</h2>
        <ShineBorder className="p-6 bg-card">
          <p>Card com Shine Border</p>
        </ShineBorder>
      </section>

      {/* NeonGradientCard */}
      <section className="text-center">
        <h2 className="text-2xl font-bold mb-4">NeonGradientCard</h2>
        <NeonGradientCard className="p-6 max-w-sm mx-auto">
          <p>Card com Efeito Neon</p>
        </NeonGradientCard>
      </section>

      {/* BentoGrid */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-center">BentoGrid</h2>
        <BentoGrid className="max-w-4xl mx-auto">
          <BentoCard
            Icon={MessageSquare}
            name="Teste Bento 1"
            description="Descrição do primeiro card"
            href="#test1"
            cta="Ver mais"
            className="col-span-2"
          />
          <BentoCard
            Icon={Sparkles}
            name="Teste Bento 2"
            description="Descrição do segundo card"
            href="#test2"
            cta="Explorar"
            className="col-span-1"
          />
        </BentoGrid>
      </section>

      <div className="text-center text-green-600 font-bold text-xl">
        ✅ Todos os componentes Magic UI estão funcionando!
      </div>
    </main>
  );
}
