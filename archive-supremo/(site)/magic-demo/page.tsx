import { HeroMagic } from "@/features/site/components/hero-magic";
import { FeaturesBento } from "@/features/site/components/features-bento";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Magic UI Demo - ECOMMIND",
  description: "Demonstração dos componentes premium Magic UI integrados ao ECOMMIND",
};

export default function MagicDemoPage() {
  return (
    <main className="min-h-screen">
      <HeroMagic />
      <FeaturesBento />
    </main>
  );
}
