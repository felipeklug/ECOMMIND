export const motivationalMessages = [
  {
    id: 1,
    title: "Transforme seu negócio",
    subtitle: "Cada login é um passo em direção ao sucesso",
    description: "Sua jornada para automatizar vendas e maximizar lucros começa aqui.",
    gradient: "from-purple-600 via-violet-600 to-indigo-600",
    icon: "🚀"
  },
  {
    id: 2,
    title: "O futuro é agora",
    subtitle: "Inteligência artificial trabalhando para você",
    description: "Enquanto você dorme, nossa IA está vendendo e otimizando seu negócio.",
    gradient: "from-blue-600 via-cyan-600 to-teal-600",
    icon: "🤖"
  },
  {
    id: 3,
    title: "Seja imparável",
    subtitle: "Automatize, escale, domine",
    description: "Transforme conversas em vendas automáticas e deixe a concorrência para trás.",
    gradient: "from-emerald-600 via-green-600 to-lime-600",
    icon: "⚡"
  },
  {
    id: 4,
    title: "Maximize seus lucros",
    subtitle: "Cada segundo conta no e-commerce",
    description: "Pare de perder dinheiro com estoque parado e vendas perdidas.",
    gradient: "from-orange-600 via-red-600 to-pink-600",
    icon: "💰"
  },
  {
    id: 5,
    title: "Lidere a revolução",
    subtitle: "Seja pioneiro na automação inteligente",
    description: "Junte-se aos empreendedores que já descobriram o poder da IA.",
    gradient: "from-fuchsia-600 via-purple-600 to-violet-600",
    icon: "👑"
  },
  {
    id: 6,
    title: "Conquiste a liberdade",
    subtitle: "Trabalhe menos, venda mais",
    description: "Tenha tempo para o que realmente importa enquanto seu negócio cresce sozinho.",
    gradient: "from-indigo-600 via-blue-600 to-cyan-600",
    icon: "🌟"
  },
  {
    id: 7,
    title: "Supere seus limites",
    subtitle: "Não há teto para quem usa IA",
    description: "Escale seu negócio além do que você imaginou ser possível.",
    gradient: "from-cyan-600 via-teal-600 to-emerald-600",
    icon: "🎯"
  },
  {
    id: 8,
    title: "Domine o mercado",
    subtitle: "Inteligência competitiva em tempo real",
    description: "Monitore concorrentes, otimize preços e sempre saia na frente.",
    gradient: "from-red-600 via-orange-600 to-yellow-600",
    icon: "🔥"
  }
]

export function getRandomMessage() {
  return motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)]
}

export function getMessageById(id: number) {
  return motivationalMessages.find(msg => msg.id === id) || motivationalMessages[0]
}
