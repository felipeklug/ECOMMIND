'use client'

import { motion } from 'framer-motion'
import { Plus, Minus, HelpCircle } from 'lucide-react'
import { useState } from 'react'

const faqs = [
  {
    question: "Como funciona a integração com o Bling?",
    answer: "A integração é automática e segura. Conectamos via API oficial do Bling para sincronizar produtos, pedidos e estoque em tempo real. Todo o processo é guiado e nossa equipe oferece suporte completo."
  },
  {
    question: "Quanto tempo leva para configurar?",
    answer: "A configuração básica leva cerca de 15 minutos. Nossa equipe oferece suporte completo durante todo o processo, incluindo onboarding personalizado e treinamento da sua equipe."
  },
  {
    question: "A IA realmente aprende com meu negócio?",
    answer: "Sim! Nossa IA analisa seu histórico de atendimento e aprende seus padrões de resposta para automatizar com precisão. Em poucas semanas, ela estará respondendo como se fosse você."
  },
  {
    question: "Posso cancelar a qualquer momento?",
    answer: "Sim, você pode cancelar a qualquer momento sem multas ou taxas adicionais. Acreditamos na transparência total e não fazemos contratos de fidelidade."
  },
  {
    question: "Há limite de mensagens no WhatsApp?",
    answer: "Não há limite de mensagens. Você paga apenas pelo plano escolhido, independente do volume de conversas. Quanto mais você usar, melhor será o ROI."
  },
  {
    question: "Como funciona o suporte técnico?",
    answer: "Oferecemos suporte via WhatsApp, email e chat ao vivo. Planos Professional e Scale incluem suporte prioritário com SLA de resposta garantido."
  },
  {
    question: "Meus dados ficam seguros?",
    answer: "Absolutamente! Utilizamos criptografia AES-256, somos 100% LGPD compliant e temos certificações ISO 27001. Seus dados são tratados com segurança militar."
  },
  {
    question: "Posso testar antes de pagar?",
    answer: "Sim! Oferecemos 14 dias grátis em todos os planos, sem cartão de crédito. Você pode testar todas as funcionalidades sem compromisso."
  }
]

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <section className="py-16 relative overflow-hidden bg-gradient-to-b from-black to-slate-950">
      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(168,85,247,0.1),transparent_70%)]" />

      <div className="container relative z-10 px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/20 rounded-full mb-6">
            <HelpCircle className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-purple-400 font-medium">Dúvidas Frequentes</span>
          </div>

          <h2 className="text-4xl md:text-6xl font-black text-white mb-4 leading-tight">
            Perguntas{" "}
            <span className="bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
              Frequentes
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Tudo que você precisa saber sobre o ECOMMIND
          </p>
        </motion.div>

        {/* FAQ List */}
        <div className="max-w-4xl mx-auto">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="mb-4"
            >
              <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl overflow-hidden hover:bg-black/60 transition-all duration-300">
                {/* Question */}
                <button
                  onClick={() => toggleFAQ(index)}
                  className="w-full p-6 text-left flex items-center justify-between hover:bg-white/5 transition-colors duration-300"
                >
                  <h3 className="text-xl font-bold text-white hover:text-purple-300 transition-colors duration-300 pr-4">
                    {faq.question}
                  </h3>
                  <div className="flex-shrink-0">
                    {openIndex === index ? (
                      <Minus className="w-6 h-6 text-purple-400" />
                    ) : (
                      <Plus className="w-6 h-6 text-gray-400 hover:text-purple-400 transition-colors" />
                    )}
                  </div>
                </button>

                {/* Answer */}
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-6 border-t border-white/10">
                      <p className="text-gray-400 leading-relaxed pt-4">
                        {faq.answer}
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          viewport={{ once: true }}
          className="text-center mt-20"
        >
          <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 max-w-2xl mx-auto">
            <h3 className="text-2xl font-black text-white mb-4">
              Ainda tem dúvidas?
            </h3>
            <p className="text-gray-400 mb-6 leading-relaxed">
              Nossa equipe está pronta para ajudar você a escolher o melhor plano e configurar sua conta.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="mailto:contato@ecommind.com.br"
                className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white font-semibold rounded-xl hover:shadow-purple-500/25 transition-all duration-300"
              >
                Enviar Email
              </a>
              <a
                href="https://wa.me/5511999999999"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-6 py-3 bg-white/10 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/20 transition-all duration-300"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
