# Magic UI Components - ECOMMIND Integration

## 🎯 Overview

Componentes premium da Magic UI integrados ao ECOMMIND, adaptados para usar nosso design system (tokens de cor roxo/fúcsia) e compatíveis com Shadcn UI + Radix.

## 🎨 Design System Integration

Todos os componentes foram adaptados para usar nossos tokens de cor:
- `hsl(var(--brand-400))` - Roxo claro
- `hsl(var(--brand-600))` - Roxo principal
- `hsl(var(--brand-800))` - Roxo escuro
- `hsl(var(--accent-600))` - Fúcsia

## 📦 Componentes Disponíveis

### Layout & Grid
- **BentoGrid** - Grid moderno para layouts de funcionalidades
- **BentoCard** - Cards para o Bento Grid

### Animações
- **AnimatedBeam** - Conexões animadas entre elementos
- **BorderBeam** - Bordas animadas com gradiente
- **BlurFade** - Animações de entrada com blur

### Texto & Tipografia
- **AnimatedGradientText** - Texto com gradiente animado
- **AnimatedShinyText** - Texto com efeito brilhante

### Efeitos Visuais
- **ShineBorder** - Bordas com efeito de brilho
- **NeonGradientCard** - Cards com efeito neon
- **AnimatedGridPattern** - Padrão de grid animado
- **Particles** - Sistema de partículas

### Mídia
- **HeroVideoDialog** - Modal de vídeo para hero sections

## 🚀 Exemplos de Uso

### Hero Section com Magic UI
```tsx
import { AnimatedGradientText, BorderBeam, BlurFade } from "@/components/magicui";

export function Hero() {
  return (
    <section className="min-h-screen flex items-center justify-center">
      <BlurFade delay={0.1} inView>
        <AnimatedGradientText>
          ECOMMIND - Inteligência que Vende
        </AnimatedGradientText>
      </BlurFade>
      
      <div className="relative">
        <Button>Começar Grátis</Button>
        <BorderBeam size={250} duration={12} />
      </div>
    </section>
  );
}
```

### Bento Grid de Funcionalidades
```tsx
import { BentoGrid, BentoCard } from "@/components/magicui";

const features = [
  {
    Icon: MessageSquare,
    name: "WhatsApp IA",
    description: "Converse com seus dados",
    className: "col-span-2",
  },
  // ... mais features
];

export function Features() {
  return (
    <BentoGrid>
      {features.map((feature, idx) => (
        <BentoCard key={idx} {...feature} />
      ))}
    </BentoGrid>
  );
}
```

## 🎭 Animações CSS

As seguintes animações foram adicionadas ao `globals.css`:

```css
/* Magic UI Animations */
.animate-gradient { animation: gradient 8s linear infinite; }
.animate-shine { animation: shine 2s linear infinite; }
.animate-beam { animation: beam 2s linear infinite; }
.animate-border-beam { animation: border-beam 6s linear infinite; }
.animate-shiny-text { animation: shiny-text 8s infinite; }
```

## 📁 Estrutura de Arquivos

```
src/components/magicui/
├── index.ts                    # Exports principais
├── bento-grid.tsx             # Grid moderno
├── animated-beam.tsx          # Conexões animadas
├── border-beam.tsx            # Bordas animadas
├── blur-fade.tsx              # Animações de entrada
├── animated-gradient-text.tsx # Texto gradiente
├── animated-shiny-text.tsx    # Texto brilhante
├── shine-border.tsx           # Bordas brilhantes
├── neon-gradient-card.tsx     # Cards neon
├── animated-grid-pattern.tsx  # Grid animado
├── particles.tsx              # Sistema partículas
└── hero-video-dialog.tsx      # Modal de vídeo
```

## 🔧 Configuração

### Dependências
- ✅ `framer-motion` - Animações
- ✅ `@radix-ui/react-*` - Componentes base
- ✅ `lucide-react` - Ícones
- ✅ `tailwind-variants` - Variantes CSS

### Tokens de Cor
Definidos em `src/app/globals.css`:
```css
:root {
  --brand-400: 147 51 234; /* Roxo claro */
  --brand-600: 109 40 217; /* Roxo principal */
  --brand-800: 88 28 135;  /* Roxo escuro */
  --accent-600: 236 72 153; /* Fúcsia */
}
```

## 🎯 Demo

Acesse `/magic-demo` para ver todos os componentes em ação!

## ⚡ Performance

- Todos os componentes usam `"use client"` apenas quando necessário
- Animações otimizadas com `transform-gpu`
- Suporte a `prefers-reduced-motion`
- Bundle size otimizado

## 🔒 Acessibilidade

- Componentes baseados em Radix UI (A11y nativo)
- Suporte a navegação por teclado
- Contraste de cores WCAG AA
- Semântica HTML adequada

---

**Integração completa realizada com sucesso! 🎉**
