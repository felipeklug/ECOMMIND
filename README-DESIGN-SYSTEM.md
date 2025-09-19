# ECOMMIND Design System

> Sistema de design premium para interfaces conversacionais de e-commerce com paleta Roxo/Fúcsia/Preto/Branco

## 🎨 Visão Geral

O ECOMMIND Design System é um conjunto abrangente de componentes, tokens e padrões criados especificamente para interfaces conversacionais de e-commerce. Combina a elegância do roxo premium com a funcionalidade de um sistema moderno.

### Características Principais

- **Paleta Premium**: Roxo/Fúcsia/Preto/Branco para transmitir sofisticação
- **Conversacional**: Otimizado para interfaces de chat e WhatsApp
- **Acessível**: WCAG 2.1 AA compliant
- **Responsivo**: Desktop-first com adaptação mobile
- **Performático**: Animações suaves com reduced motion support

## 🚀 Início Rápido

### Instalação

```bash
# Instalar dependências
pnpm install

# Executar servidor de desenvolvimento
pnpm dev

# Visualizar Design System
http://localhost:3001/design-system
```

### Uso Básico

```tsx
import { Button, Card, KPICard } from '@/components/ui'
import { PageHeader, EmptyState } from '@/components/core'
import { LogoLockup } from '@/components/brand'

function MyPage() {
  return (
    <div>
      <PageHeader 
        title="Dashboard"
        subtitle="E-commerce"
        description="Visão geral das suas vendas"
      />
      
      <KPICard
        label="Vendas Hoje"
        value="R$ 12.450"
        trend={{ value: 15.3, period: "ontem" }}
        variant="positive"
      />
    </div>
  )
}
```

## 🎯 Tokens de Design

### Cores

```css
/* Brand Colors */
--brand-950: #0C0714  /* preto-violeta profundo */
--brand-900: #140A24  /* preto-violeta escuro */
--brand-800: #1D0E33  /* violeta muito escuro */
--brand-700: #2A134D  /* violeta escuro */
--brand-600: #6D28D9  /* roxo principal */
--brand-500: #8B5CF6  /* roxo claro */
--brand-400: #C084FC  /* lavanda */
--brand-300: #E879F9  /* fúcsia suave */
--brand-200: #F0ABFC  /* fúcsia clara */
--brand-100: #F8F5FF  /* branco com leve lilás */

/* Accent Colors */
--accent-600: #DB2777  /* fúcsia vívido */
--accent-400: #F472B6  /* fúcsia médio */
```

### Tipografia

```css
/* Heading Utilities */
.text-h1 { font-size: 2.25rem; font-weight: 700; }
.text-h2 { font-size: 1.875rem; font-weight: 600; }
.text-h3 { font-size: 1.5rem; font-weight: 600; }
.text-h4 { font-size: 1.25rem; font-weight: 600; }

/* Body Text */
.text-body { font-size: 1rem; line-height: 1.5rem; }
.text-caption { font-size: 0.875rem; line-height: 1.25rem; }
```

### Espaçamento

```css
/* Grid base 8px */
--spacing-4: 0.25rem   /* 4px */
--spacing-8: 0.5rem    /* 8px */
--spacing-12: 0.75rem  /* 12px */
--spacing-16: 1rem     /* 16px */
--spacing-24: 1.5rem   /* 24px */
--spacing-32: 2rem     /* 32px */
--spacing-40: 2.5rem   /* 40px */
--spacing-48: 3rem     /* 48px */
```

## 🧩 Componentes

### UI Base (shadcn/ui)

#### Button
```tsx
<Button variant="default">Primary</Button>
<Button variant="accent">Accent</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button loading>Loading...</Button>
<Button leftIcon={<Plus />}>Com Ícone</Button>
```

#### Input
```tsx
<Input placeholder="Digite aqui..." />
<Input error success leftIcon={<Search />} />
```

#### Card
```tsx
<Card variant="default">
  <CardHeader>
    <CardTitle>Título</CardTitle>
    <CardDescription>Descrição</CardDescription>
  </CardHeader>
  <CardContent>Conteúdo</CardContent>
</Card>
```

#### Badge
```tsx
<Badge variant="success">Sucesso</Badge>
<Badge variant="warning">Aviso</Badge>
<Badge variant="danger">Erro</Badge>
```

### Core Components

#### PageHeader
```tsx
<PageHeader
  subtitle="Dashboard"
  title="Vendas E-commerce"
  description="Acompanhe suas métricas em tempo real"
  breadcrumbs={[
    { label: "Home", href: "/" },
    { label: "Dashboard" }
  ]}
  actions={[
    { label: "Exportar", variant: "outline" },
    { label: "Novo", variant: "default" }
  ]}
/>
```

#### KPICard
```tsx
<KPICard
  label="Vendas Hoje"
  value="R$ 12.450"
  trend={{ value: 15.3, period: "ontem" }}
  variant="positive"
  icon={<DollarSign />}
  description="Meta: R$ 15.000"
  onClick={() => console.log('Clicked')}
/>
```

#### EmptyState
```tsx
<EmptyState
  icon={<Search />}
  title="Nenhum resultado"
  description="Tente ajustar os filtros"
  action={{
    label: "Limpar Filtros",
    onClick: clearFilters
  }}
/>
```

#### FormField
```tsx
<TextField
  label="Email"
  type="email"
  placeholder="seu@email.com"
  hint="Usaremos para notificações"
  required
/>

<FormSection title="Dados Pessoais">
  <FieldGroup>
    <TextField label="Nome" required />
    <TextField label="Sobrenome" required />
  </FieldGroup>
</FormSection>
```

### Brand Components

#### LogoLockup
```tsx
<LogoLockup 
  size="lg" 
  variant="gradient" 
  orientation="horizontal"
  showTagline 
/>

<LogoLockupCompact href="/" />
<LogoLockupHero variant="gradient" />
```

## 🎭 Animações

### Motion Presets
```tsx
import { motion } from 'framer-motion'
import { fadeInUp, staggerContainer, hoverLift } from '@/lib/motion'

<motion.div variants={fadeInUp}>
  Conteúdo com animação
</motion.div>

<motion.div variants={staggerContainer}>
  {items.map(item => (
    <motion.div key={item.id} variants={staggerItem}>
      {item.content}
    </motion.div>
  ))}
</motion.div>
```

### Hover Effects
```tsx
<Card className="hover-lift">
  Card com efeito hover
</Card>
```

## ♿ Acessibilidade

### Focus Management
```tsx
import { useFocusTrap, useKeyboardNavigation } from '@/lib/a11y'

function Modal({ isOpen }) {
  const containerRef = useFocusTrap(isOpen)
  
  return (
    <div ref={containerRef} role="dialog">
      Conteúdo do modal
    </div>
  )
}
```

### Screen Reader Support
```tsx
import { announceToScreenReader } from '@/lib/a11y'

function handleSuccess() {
  announceToScreenReader("Dados salvos com sucesso", "polite")
}
```

## 🌙 Temas

### ThemeProvider
```tsx
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider'

function App() {
  return (
    <ThemeProvider defaultTheme="dark">
      <YourApp />
    </ThemeProvider>
  )
}

function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  
  return (
    <Button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      Alternar Tema
    </Button>
  )
}
```

## 📱 Responsividade

### Breakpoints
```css
/* Mobile First */
.container {
  padding: 1rem;
}

/* Tablet */
@media (min-width: 768px) {
  .container {
    padding: 2rem;
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .container {
    padding: 3rem;
  }
}
```

### Grid System
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  <KPICard />
  <KPICard />
  <KPICard />
  <KPICard />
</div>
```

## 🔧 Customização

### Extending Components
```tsx
import { Button, ButtonProps } from '@/components/ui/button'

interface CustomButtonProps extends ButtonProps {
  special?: boolean
}

export function CustomButton({ special, ...props }: CustomButtonProps) {
  return (
    <Button 
      className={cn(special && "bg-gradient-to-r from-purple-600 to-pink-600")}
      {...props} 
    />
  )
}
```

### Custom Variants
```tsx
const customButtonVariants = cva(
  "base-classes",
  {
    variants: {
      variant: {
        ...buttonVariants.variants.variant,
        custom: "bg-custom text-custom-foreground"
      }
    }
  }
)
```

## 📊 Performance

### Bundle Size
- Core components: ~45KB gzipped
- Motion library: ~12KB gzipped
- Total: ~57KB gzipped

### Optimization Tips
```tsx
// Lazy load heavy components
const HeavyChart = lazy(() => import('./HeavyChart'))

// Use skeleton loading
{loading ? <KPICardSkeleton /> : <KPICard />}

// Optimize images
<Image src="/logo.png" alt="Logo" width={200} height={100} />
```

## 🧪 Testing

### Component Testing
```tsx
import { render, screen } from '@testing-library/react'
import { Button } from '@/components/ui/button'

test('renders button with text', () => {
  render(<Button>Click me</Button>)
  expect(screen.getByRole('button')).toHaveTextContent('Click me')
})
```

### Accessibility Testing
```tsx
import { axe, toHaveNoViolations } from 'jest-axe'

test('should not have accessibility violations', async () => {
  const { container } = render(<MyComponent />)
  const results = await axe(container)
  expect(results).toHaveNoViolations()
})
```

## 📚 Recursos

- [Storybook](http://localhost:6006) - Documentação interativa
- [Figma](https://figma.com/ecommind-design-system) - Design tokens
- [GitHub](https://github.com/ecommind/design-system) - Código fonte

## 🤝 Contribuição

1. Fork o repositório
2. Crie uma branch: `git checkout -b feature/nova-funcionalidade`
3. Commit: `git commit -m 'Adiciona nova funcionalidade'`
4. Push: `git push origin feature/nova-funcionalidade`
5. Abra um Pull Request

## 🔄 Migração

### De Sistema Anterior

```tsx
// ❌ Antes
<div className="bg-gray-900 text-white p-4 rounded-lg">
  <h2 className="text-xl font-bold">Vendas</h2>
  <p className="text-2xl">R$ 12.450</p>
</div>

// ✅ Depois
<KPICard
  label="Vendas"
  value="R$ 12.450"
  variant="positive"
  trend={{ value: 15.3, period: "ontem" }}
/>
```

### Checklist de Migração

- [ ] Instalar dependências (`framer-motion`, `class-variance-authority`)
- [ ] Configurar `tailwind.config.js` com tokens
- [ ] Importar `globals.css` atualizado
- [ ] Adicionar `ThemeProvider` no layout
- [ ] Substituir componentes antigos pelos novos
- [ ] Testar acessibilidade
- [ ] Validar responsividade

## 🚨 Breaking Changes

### v1.0.0
- Paleta de cores completamente nova
- Componentes Button e Input redesenhados
- Sistema de tipografia atualizado
- Novos tokens de espaçamento

### Guia de Atualização
```bash
# Backup do projeto atual
git checkout -b backup-before-design-system

# Aplicar mudanças
git checkout main
git pull origin design-system-v1

# Resolver conflitos e testar
pnpm dev
```

## 📄 Licença

MIT License - veja [LICENSE](LICENSE) para detalhes.
