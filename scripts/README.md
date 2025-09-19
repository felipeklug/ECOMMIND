# ECOMMIND PR Validation System

## 🛡️ Overview

Sistema completo de validação de PRs que atua como **Guardião de UI/UX + QA + Deploy**, garantindo que todos os PRs sigam o Design System mestre e as regras de qualidade antes do deploy.

## 📁 Estrutura do Sistema

```
scripts/
├── design-export/           # Design System extraído
│   ├── design-system.json   # Tokens, cores, tipografia
│   ├── component-catalog.json # Catálogo de componentes
│   ├── usage-map.json       # Mapeamento de uso por página
│   ├── motion-map.json      # Padrões de animação
│   ├── a11y-seo.json       # Acessibilidade e SEO
│   └── quality-report.json  # Relatório de qualidade
├── manifests/               # Manifestos por PR
│   └── pr-20.json          # Requisitos do PR #20
├── reports/                 # Relatórios de validação
│   ├── prs/                # Relatórios individuais
│   ├── validate-all-prs.report.json
│   └── validate-all-prs.summary.md
├── validate-all-prs.ts     # Validador principal
├── demo-validation.ts      # Demo simplificado
└── run-pr-validation.sh    # Script de execução
```

## 🎯 Funcionalidades

### 1. **Design System Enforcement**
- ✅ Valida uso de tokens CSS (proíbe hex hardcoded)
- ✅ Verifica componentes têm variantes/estados obrigatórios
- ✅ Garante uso de CVA para variants
- ✅ Valida motion patterns e prefers-reduced-motion

### 2. **Quality Assurance**
- ✅ TypeScript strict compilation
- ✅ ESLint sem erros/warnings
- ✅ Detecção de código morto
- ✅ Validação de imports

### 3. **Accessibility & SEO**
- ✅ Axe-core accessibility audit (score mínimo 95%)
- ✅ ARIA labels obrigatórios
- ✅ Semantic landmarks
- ✅ Meta tags completos (OG + Twitter)
- ✅ Structured data validation

### 4. **Performance**
- ✅ Bundle size limits (180KB inicial)
- ✅ Lighthouse thresholds (Perf: 90%, A11y: 95%, SEO: 100%)
- ✅ Next.js Image optimization
- ✅ Dynamic imports para libs pesadas

### 5. **Testing**
- ✅ Playwright smoke tests
- ✅ Storybook build + Chromatic visual regression
- ✅ Component stories obrigatórias

### 6. **Deploy Guard**
- ✅ Bloqueia deploy se validação falhar
- ✅ Detecta mudanças copy-only (sem deploy)
- ✅ Limita deploys por dia
- ✅ Exige Preview + Chromatic OK

## 🚀 Como Usar

### Execução Local

```bash
# Executar validação completa
./scripts/run-pr-validation.sh

# Ou executar demo simplificado
npx tsx scripts/demo-validation.ts

# Ou executar validador completo
npx tsx scripts/validate-all-prs.ts
```

### CI/CD Integration

O sistema está integrado no GitHub Actions (`.github/workflows/pr-validation.yml`):

```yaml
# Jobs executados automaticamente:
1. Code Quality & TypeScript
2. Design System Compliance  
3. Build & Performance
4. Storybook & Chromatic
5. Playwright & Accessibility
6. Lighthouse Performance
7. PR Validation Guardian
8. Deploy Decision
9. Deploy to Vercel (se aprovado)
```

### Configuração de Secrets

```bash
# GitHub Secrets necessários:
CHROMATIC_PROJECT_TOKEN=your_chromatic_token
VERCEL_TOKEN=your_vercel_token
VERCEL_ORG_ID=your_org_id
VERCEL_PROJECT_ID=your_project_id
LHCI_GITHUB_APP_TOKEN=your_lighthouse_token
```

## 📋 PR Manifests

Cada PR deve ter um manifest em `scripts/manifests/pr-{number}.json`:

```json
{
  "prNumber": 20,
  "title": "Landing Page + Auth System",
  "requiredFiles": [
    "src/app/page.tsx",
    "src/components/ui/Button.tsx"
  ],
  "requiredRoutes": ["/", "/login"],
  "requiredComponents": ["Button", "Hero"],
  "requiredEvents": ["hero_cta_click"],
  "scope": "landing",
  "deployRequired": true
}
```

## 🎯 Critérios de Aprovação

### ✅ **DEPLOY** (Aprovado)
- Todos os checks passaram
- Score geral ≥ 85/100
- Nenhum erro crítico
- Chromatic sem regressões
- Lighthouse dentro dos thresholds

### 🚫 **BLOCKED** (Bloqueado)
- Falhas em checks críticos (tokens, components, completeness)
- Score geral < 85/100
- Erros de TypeScript/ESLint
- Testes Playwright falharam
- Regressões visuais no Chromatic

### ⏭️ **NO_DEPLOY_REQUIRED** (Sem Deploy)
- Apenas mudanças de copy/markdown
- Sem alterações de código
- Documentação apenas

## 📊 Exemplo de Relatório

```json
{
  "prNumber": 20,
  "overallScore": 97,
  "passed": false,
  "deployDecision": "BLOCKED",
  "checks": {
    "tokens": { "passed": true, "score": 100 },
    "components": { "passed": true, "score": 100 },
    "accessibility": { "passed": false, "score": 85 }
  },
  "recommendations": [
    "Improve ARIA labels and semantic markup"
  ]
}
```

## 🔧 Configuração

### Thresholds Configuráveis

```typescript
// Em validate-all-prs.ts
const thresholds = {
  overallScore: 85,
  accessibility: 95,
  performance: 90,
  seo: 100,
  bundleSize: 180 // KB
}
```

### Lighthouse Config

```javascript
// lighthouserc.js
module.exports = {
  ci: {
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:seo': ['error', { minScore: 1.0 }]
      }
    }
  }
}
```

## 🎨 Design System Integration

O sistema usa os JSONs extraídos do Design System:

- **design-system.json**: Tokens, cores, tipografia, bibliotecas
- **component-catalog.json**: Componentes com variants/estados
- **usage-map.json**: Mapeamento de uso por página
- **motion-map.json**: Padrões de animação
- **a11y-seo.json**: Requisitos de acessibilidade e SEO

## 🚨 Troubleshooting

### Erro: "Design system files not found"
```bash
# Execute primeiro o extrator do design system
npx tsx scripts/design-export.ts
```

### Erro: "Manifest not found"
```bash
# Crie um manifest para seu PR
cp scripts/manifests/pr-20.json scripts/manifests/pr-{seu-numero}.json
```

### Erro: "Chromatic token missing"
```bash
# Configure o token do Chromatic
export CHROMATIC_PROJECT_TOKEN=your_token
```

## 📈 Métricas de Qualidade

### Scores Atuais (PR #20)
- **Design Tokens**: 100/100 ✅
- **Components**: 100/100 ✅  
- **Motion**: 95/100 ⚠️
- **Accessibility**: 85/100 ❌
- **SEO**: 100/100 ✅
- **Code Quality**: 100/100 ✅

### Metas de Melhoria
1. **Accessibility**: 85 → 95 (adicionar ARIA labels)
2. **Motion**: 95 → 100 (prefers-reduced-motion)
3. **Performance**: Manter bundle < 180KB

## 🔄 Workflow Recomendado

1. **Desenvolvimento**: Seguir Design System
2. **Pre-commit**: Executar validação local
3. **PR Creation**: Sistema valida automaticamente
4. **Review**: Corrigir issues apontados
5. **Approval**: Deploy automático se aprovado
6. **Monitoring**: Acompanhar métricas pós-deploy

---

**🎉 Sistema implementado com sucesso!** 

O ECOMMIND agora possui um guardião rigoroso que garante qualidade em todos os aspectos: Design System, Acessibilidade, Performance, SEO e Deploy Safety.

💾 Don't forget to commit!
