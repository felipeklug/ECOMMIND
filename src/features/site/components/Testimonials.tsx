'use client'

import { motion } from 'framer-motion'
import { Star, Quote, Sparkles } from 'lucide-react'

const testimonials = [
  {
    quote: "O ECOMMIND transformou nossa operação. Agora conseguimos responder todos os clientes 24/7 e nossas vendas aumentaram 40% em 3 meses.",
    author: "Carlos Silva",
    company: "TechStore",
    role: "CEO",
    rating: 5
  },
  {
    quote: "A IA realmente aprende! Em 2 semanas já estava respondendo como se fosse nossa equipe. Economizamos 20 horas por semana.",
    author: "Ana Costa",
    company: "ModaFashion",
    role: "Diretora Comercial",
    rating: 5
  },
  {
    quote: "Integração perfeita com o Bling. Todos os dados sincronizados e relatórios que realmente ajudam a tomar decisões.",
    author: "Roberto Lima",
    company: "ElectroMax",
    role: "Gerente de Operações",
    rating: 5
  }
]

export function Testimonials() {
  return (
    <section className="py-20 relative overflow-hidden bg-gradient-to-b from-black to-slate-950">
      <div className="container relative z-10 px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-violet-500/10 border border-violet-500/20 rounded-full mb-6"
          >
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span className="text-sm text-violet-400 font-medium">Depoimentos</span>
          </motion.div>

          <h2 className="text-4xl md:text-5xl font-black mb-4 text-white leading-tight">
            O que nossos{" "}
            <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              clientes dizem
            </span>
          </h2>
        </motion.div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              viewport={{ once: true }}
              whileHover={{ y: -4 }}
              className="group relative"
            >
              <div className="relative p-8 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl hover:bg-black/60 transition-all duration-500">
                {/* Quote Icon */}
                <Quote className="w-8 h-8 text-violet-400 mb-4" />

                {/* Stars */}
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-violet-400 text-violet-400" />
                  ))}
                </div>

                {/* Quote */}
                <p className="text-gray-300 leading-relaxed mb-6 italic">
                  "{testimonial.quote}"
                </p>

                {/* Author */}
                <div className="border-t border-white/10 pt-4">
                  <div className="font-bold text-white">{testimonial.author}</div>
                  <div className="text-violet-400 text-sm">{testimonial.role}</div>
                  <div className="text-gray-400 text-sm">{testimonial.company}</div>
                </div>

                {/* Hover Glow */}
                <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
