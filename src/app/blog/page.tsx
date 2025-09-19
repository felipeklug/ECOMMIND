import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Blog - ECOMMIND',
  description: 'Artigos, dicas e insights sobre e-commerce, inteligência artificial e automação de vendas.',
}

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-slate-950">
      <div className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-black text-white mb-8">Blog ECOMMIND</h1>
          <p className="text-xl text-gray-400 mb-12">
            Em breve: artigos, dicas e insights sobre e-commerce e inteligência artificial
          </p>
          
          <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-12">
            <div className="w-24 h-24 bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <span className="text-3xl">📝</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-4">Conteúdo em Desenvolvimento</h2>
            <p className="text-gray-400 leading-relaxed mb-8">
              Estamos preparando conteúdo exclusivo sobre e-commerce, automação e inteligência artificial. 
              Em breve você encontrará aqui artigos valiosos para impulsionar seu negócio.
            </p>
            <a
              href="/contact"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300"
            >
              Fique por dentro das novidades
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
