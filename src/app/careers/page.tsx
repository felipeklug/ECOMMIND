import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Carreiras - ECOMMIND',
  description: 'Junte-se à equipe ECOMMIND e ajude a transformar o e-commerce brasileiro.',
}

export default function CareersPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-slate-950">
      <div className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-black text-white mb-8">Carreiras</h1>
          <p className="text-xl text-gray-400 mb-12">
            Junte-se à nossa missão de transformar o e-commerce brasileiro
          </p>
          
          <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-12">
            <div className="w-24 h-24 bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <span className="text-3xl">🚀</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-4">Estamos Crescendo!</h2>
            <p className="text-gray-400 leading-relaxed mb-8">
              A ECOMMIND está em expansão e buscamos talentos apaixonados por tecnologia e inovação. 
              Se você quer fazer parte de uma equipe que está revolucionando o e-commerce, fale conosco!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/contact"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300"
              >
                Enviar Currículo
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
