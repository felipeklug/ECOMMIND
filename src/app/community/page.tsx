import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Comunidade - ECOMMIND',
  description: 'Junte-se à comunidade ECOMMIND e conecte-se com outros empreendedores do e-commerce.',
}

export default function CommunityPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-slate-950">
      <div className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-black text-white mb-8">Comunidade ECOMMIND</h1>
          <p className="text-xl text-gray-400 mb-12">
            Conecte-se com outros empreendedores, compartilhe experiências e cresça junto
          </p>
          
          <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-12">
            <div className="w-24 h-24 bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <span className="text-3xl">👥</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-4">Em Construção</h2>
            <p className="text-gray-400 leading-relaxed mb-8">
              Estamos criando um espaço exclusivo para nossa comunidade de usuários. 
              Em breve você poderá se conectar com outros empreendedores, participar de 
              webinars exclusivos e acessar conteúdo premium.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/contact"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300"
              >
                Quero participar
              </a>
              <a
                href="https://linkedin.com/company/ecommind"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-purple-500 text-purple-400 px-6 py-3 rounded-xl font-semibold hover:bg-purple-500/10 transition-all duration-300"
              >
                Seguir no LinkedIn
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
