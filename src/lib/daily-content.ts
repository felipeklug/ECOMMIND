// Sistema de conteúdo rotativo diário para manter a página de login sempre fresca

export interface DailyMessage {
  text: string
  author?: string
}

export interface DailyFeature {
  icon: string
  title: string
  description: string
}

// Mensagens motivacionais focadas em e-commerce, superação e determinação
const motivationalMessages: DailyMessage[] = [
  {
    text: "Cada venda é uma vitória. Cada cliente satisfeito é um passo rumo ao sucesso.",
  },
  {
    text: "Sua determinação hoje constrói o império de amanhã. Continue vendendo!",
  },
  {
    text: "No e-commerce, quem persiste colhe os frutos. Sua hora chegou!",
  },
  {
    text: "Transforme cada 'não' em combustível para o próximo 'sim'. Venda mais!",
  },
  {
    text: "Sua dedicação está gerando resultados exponenciais. Continue assim!",
  },
  {
    text: "Grandes vendedores não nascem prontos, se fazem na persistência diária.",
  },
  {
    text: "Cada produto vendido é uma prova do seu potencial ilimitado.",
  },
  {
    text: "Sua loja online é o reflexo da sua determinação. Brilhe mais!",
  },
  {
    text: "No mundo digital, quem se adapta e persiste sempre vence.",
  },
  {
    text: "Sua jornada empreendedora inspira outros a nunca desistir.",
  },
  {
    text: "Cada meta batida é uma nova montanha conquistada. Siga em frente!",
  },
  {
    text: "Sua visão de negócio está transformando sonhos em realidade.",
  },
  {
    text: "No e-commerce, a consistência é a chave do sucesso extraordinário.",
  },
  {
    text: "Sua coragem de empreender está mudando sua história para sempre.",
  },
  {
    text: "Cada desafio superado te torna um vendedor mais forte e sábio.",
  },
  {
    text: "Sua paixão por vender é o combustível do seu crescimento imparável.",
  },
  {
    text: "No mercado digital, quem inova e persiste sempre se destaca.",
  },
  {
    text: "Sua dedicação ao cliente é o diferencial que te leva ao topo.",
  },
  {
    text: "Cada dia é uma nova oportunidade de superar suas próprias metas.",
  },
  {
    text: "Sua mentalidade vencedora está construindo um legado de sucesso.",
  },
  {
    text: "No e-commerce, a excelência não é um ato, mas um hábito diário.",
  },
  {
    text: "Sua estratégia de vendas está pavimentando o caminho da prosperidade.",
  },
  {
    text: "Cada cliente conquistado é uma vitória que merece ser celebrada.",
  },
  {
    text: "Sua resiliência no mercado digital é inspiração para muitos.",
  },
  {
    text: "No mundo das vendas online, quem se reinventa sempre prospera.",
  },
  {
    text: "Sua capacidade de adaptação é o segredo do seu sucesso contínuo.",
  },
  {
    text: "Cada inovação implementada te aproxima mais dos seus objetivos.",
  },
  {
    text: "Sua liderança no e-commerce está redefinindo o que é possível.",
  },
  {
    text: "No mercado competitivo, sua autenticidade é seu maior diferencial.",
  },
  {
    text: "Sua jornada de crescimento inspira uma nova geração de empreendedores.",
  },
  {
    text: "Cada obstáculo vencido fortalece sua marca e sua determinação.",
  }
]

// Features rotativas para mostrar diferentes aspectos da plataforma
const dailyFeatures: DailyFeature[][] = [
  [
    { icon: "🚀", title: "Automação Inteligente", description: "IA que vende 24/7 por você" },
    { icon: "📱", title: "WhatsApp Business Pro", description: "Atendimento profissional automatizado" },
    { icon: "🎯", title: "Análise Preditiva", description: "Antecipe tendências do mercado" }
  ],
  [
    { icon: "💬", title: "Chat Multicanal", description: "Unifique todas as conversas" },
    { icon: "🧠", title: "IA que Aprende", description: "Melhora com cada interação" },
    { icon: "⚡", title: "Respostas Instantâneas", description: "Nunca perca uma venda" }
  ],
  [
    { icon: "📊", title: "Dashboard Inteligente", description: "Insights em tempo real" },
    { icon: "🔄", title: "Sincronização Total", description: "Todos os marketplaces conectados" },
    { icon: "🛡️", title: "Suporte Especializado", description: "Time dedicado ao seu sucesso" }
  ],
  [
    { icon: "🎨", title: "Personalização Avançada", description: "Sua marca, seu jeito" },
    { icon: "📈", title: "Crescimento Acelerado", description: "Escale sem limites" },
    { icon: "🔐", title: "Segurança Máxima", description: "Dados protegidos sempre" }
  ],
  [
    { icon: "🌟", title: "Experiência Premium", description: "Atendimento de outro nível" },
    { icon: "🚀", title: "Lançamentos Rápidos", description: "Do produto à venda em minutos" },
    { icon: "💡", title: "Insights Estratégicos", description: "Decisões baseadas em dados" }
  ],
  [
    { icon: "🔥", title: "Performance Otimizada", description: "Máxima velocidade e eficiência" },
    { icon: "🎯", title: "Segmentação Inteligente", description: "Mensagem certa, hora certa" },
    { icon: "📱", title: "Mobile First", description: "Perfeito em qualquer dispositivo" }
  ],
  [
    { icon: "⚡", title: "Automação Completa", description: "Do lead ao pós-venda" },
    { icon: "🌐", title: "Integração Universal", description: "Conecta com tudo que você usa" },
    { icon: "🏆", title: "Resultados Garantidos", description: "ROI comprovado desde o dia 1" }
  ]
]

// Função para obter conteúdo baseado no dia do ano
export function getDailyContent() {
  const today = new Date()
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24))
  
  const messageIndex = dayOfYear % motivationalMessages.length
  const featureSetIndex = dayOfYear % dailyFeatures.length
  
  return {
    message: motivationalMessages[messageIndex],
    features: dailyFeatures[featureSetIndex]
  }
}

// Função para obter uma prévia dos próximos dias (útil para testes)
export function getContentPreview(days: number = 7) {
  const today = new Date()
  const preview = []
  
  for (let i = 0; i < days; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() + i)
    const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24))
    
    const messageIndex = dayOfYear % motivationalMessages.length
    const featureSetIndex = dayOfYear % dailyFeatures.length
    
    preview.push({
      date: date.toLocaleDateString('pt-BR'),
      message: motivationalMessages[messageIndex],
      features: dailyFeatures[featureSetIndex]
    })
  }
  
  return preview
}
