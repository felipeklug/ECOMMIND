import { z } from 'zod'

// Schema para dados da empresa
export const companySchema = z.object({
  name: z.string().min(2, 'Nome da empresa deve ter pelo menos 2 caracteres'),
  segment: z.string().min(1, 'Selecione um segmento'),
  size: z.enum(['micro', 'pequena', 'media', 'grande'], {
    errorMap: () => ({ message: 'Selecione o porte da empresa' })
  }),
  website: z.string().url('URL inválida').optional().or(z.literal('')),
  phone: z.string().min(10, 'Telefone deve ter pelo menos 10 dígitos'),
  cnpj: z.string().optional(),
  address: z.object({
    street: z.string().optional(),
    city: z.string().min(1, 'Cidade é obrigatória'),
    state: z.string().min(2, 'Estado é obrigatório'),
    zipCode: z.string().optional(),
  }),
})

// Schema para canais de venda
export const channelsSchema = z.object({
  whatsapp: z.boolean().default(false),
  mercadoLivre: z.boolean().default(false),
  shopee: z.boolean().default(false),
  amazon: z.boolean().default(false),
  website: z.boolean().default(false),
  instagram: z.boolean().default(false),
  facebook: z.boolean().default(false),
  outros: z.array(z.string()).optional().default([]),
}).refine(
  (data) => Object.values(data).some(value => value === true || (Array.isArray(value) && value.length > 0)),
  { message: 'Selecione pelo menos um canal de venda' }
)

// Schema para metas e alertas
export const goalsSchema = z.object({
  monthlyRevenue: z.number().min(0, 'Receita deve ser positiva'),
  growthTarget: z.number().min(0).max(1000, 'Meta deve estar entre 0% e 1000%'),
  priorities: z.array(z.enum(['vendas', 'atendimento', 'marketing', 'operacional']))
    .min(1, 'Selecione pelo menos uma prioridade'),
  alerts: z.object({
    lowStock: z.boolean().default(true),
    highDemand: z.boolean().default(true),
    priceChanges: z.boolean().default(false),
    competitorAnalysis: z.boolean().default(false),
    marginAlerts: z.boolean().default(true),
    salesGoals: z.boolean().default(true),
  }),
})

// Schema para preferências de IA
export const aiPrefsSchema = z.object({
  automationLevel: z.enum(['baixo', 'medio', 'alto'], {
    errorMap: () => ({ message: 'Selecione o nível de automação' })
  }),
  responseStyle: z.enum(['formal', 'casual', 'personalizado'], {
    errorMap: () => ({ message: 'Selecione o estilo de resposta' })
  }),
  languages: z.array(z.string()).min(1, 'Selecione pelo menos um idioma'),
  workingHours: z.object({
    start: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Formato de hora inválido'),
    end: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Formato de hora inválido'),
    timezone: z.string().default('America/Sao_Paulo'),
    weekends: z.boolean().default(false),
  }),
  customPrompts: z.object({
    greeting: z.string().optional(),
    closing: z.string().optional(),
    unavailable: z.string().optional(),
  }).optional(),
})

// Schema completo do onboarding
export const onboardingSchema = z.object({
  company: companySchema,
  channels: channelsSchema,
  goals: goalsSchema,
  aiPrefs: aiPrefsSchema,
  completedAt: z.date().optional(),
  currentStep: z.number().min(1).max(5).default(1),
})

// Schema para salvar step individual
export const saveStepSchema = z.object({
  step: z.number().min(1).max(5),
  data: z.record(z.any()),
  userId: z.string().optional(),
})

// Schema para completar onboarding
export const completeOnboardingSchema = z.object({
  data: onboardingSchema,
  userId: z.string().optional(),
})

// Types exportados
export type CompanyData = z.infer<typeof companySchema>
export type ChannelsData = z.infer<typeof channelsSchema>
export type GoalsData = z.infer<typeof goalsSchema>
export type AIPrefsData = z.infer<typeof aiPrefsSchema>
export type OnboardingData = z.infer<typeof onboardingSchema>
export type SaveStepData = z.infer<typeof saveStepSchema>
export type CompleteOnboardingData = z.infer<typeof completeOnboardingSchema>

// Constantes para o wizard
export const ONBOARDING_STEPS = [
  { id: 1, title: 'Perfil da Empresa', description: 'Informações básicas sobre seu negócio' },
  { id: 2, title: 'Canais de Venda', description: 'Onde você vende seus produtos' },
  { id: 3, title: 'Metas e Alertas', description: 'Objetivos e notificações importantes' },
  { id: 4, title: 'Preferências de IA', description: 'Como a IA deve se comportar' },
  { id: 5, title: 'Revisão', description: 'Confirme suas informações' },
] as const

export const COMPANY_SEGMENTS = [
  'Moda e Acessórios',
  'Eletrônicos',
  'Casa e Decoração',
  'Beleza e Cuidados',
  'Esportes e Lazer',
  'Livros e Mídia',
  'Alimentação',
  'Automotivo',
  'Saúde e Bem-estar',
  'Outros',
] as const

export const COMPANY_SIZES = [
  { value: 'micro', label: 'Microempresa (até R$ 360k/ano)' },
  { value: 'pequena', label: 'Pequena (R$ 360k - R$ 4.8M/ano)' },
  { value: 'media', label: 'Média (R$ 4.8M - R$ 300M/ano)' },
  { value: 'grande', label: 'Grande (acima de R$ 300M/ano)' },
] as const

export const PRIORITY_OPTIONS = [
  { value: 'vendas', label: 'Aumentar Vendas', icon: '📈' },
  { value: 'atendimento', label: 'Melhorar Atendimento', icon: '💬' },
  { value: 'marketing', label: 'Otimizar Marketing', icon: '🎯' },
  { value: 'operacional', label: 'Eficiência Operacional', icon: '⚙️' },
] as const

export const AUTOMATION_LEVELS = [
  { value: 'baixo', label: 'Baixo', description: 'IA sugere, você decide' },
  { value: 'medio', label: 'Médio', description: 'IA age em situações simples' },
  { value: 'alto', label: 'Alto', description: 'IA age automaticamente' },
] as const

export const RESPONSE_STYLES = [
  { value: 'formal', label: 'Formal', description: 'Linguagem profissional e cortês' },
  { value: 'casual', label: 'Casual', description: 'Linguagem amigável e descontraída' },
  { value: 'personalizado', label: 'Personalizado', description: 'Defina seu próprio estilo' },
] as const
