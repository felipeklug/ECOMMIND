import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Política de Cookies - ECOMMIND',
  description: 'Saiba como utilizamos cookies para melhorar sua experiência na plataforma ECOMMIND.',
}

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-slate-950">
      <div className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl font-black text-white mb-8">Política de Cookies</h1>
          <p className="text-gray-400 mb-12">Última atualização: Janeiro de 2025</p>
          
          <div className="prose prose-invert max-w-none">
            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">O que são Cookies?</h2>
              <p className="text-gray-400 leading-relaxed">
                Cookies são pequenos arquivos de texto armazenados em seu dispositivo quando você visita nosso site. 
                Eles nos ajudam a melhorar sua experiência, lembrar suas preferências e analisar como você usa nossa plataforma.
              </p>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">Tipos de Cookies que Utilizamos</h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold text-purple-300 mb-2">Cookies Essenciais</h3>
                  <p className="text-gray-400">Necessários para o funcionamento básico do site, como autenticação e segurança.</p>
                </div>
                
                <div>
                  <h3 className="text-xl font-semibold text-purple-300 mb-2">Cookies de Performance</h3>
                  <p className="text-gray-400">Coletam informações sobre como você usa nosso site para melhorarmos a experiência.</p>
                </div>
                
                <div>
                  <h3 className="text-xl font-semibold text-purple-300 mb-2">Cookies de Funcionalidade</h3>
                  <p className="text-gray-400">Lembram suas preferências e configurações para personalizar sua experiência.</p>
                </div>
                
                <div>
                  <h3 className="text-xl font-semibold text-purple-300 mb-2">Cookies de Marketing</h3>
                  <p className="text-gray-400">Utilizados para exibir anúncios relevantes e medir a eficácia de campanhas.</p>
                </div>
              </div>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">Como Gerenciar Cookies</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                Você pode controlar e gerenciar cookies de várias maneiras:
              </p>
              <ul className="text-gray-400 space-y-2">
                <li>• Configurações do navegador para bloquear ou deletar cookies</li>
                <li>• Nossas configurações de privacidade na plataforma</li>
                <li>• Ferramentas de opt-out de terceiros</li>
                <li>• Modo privado/incógnito do navegador</li>
              </ul>
            </div>

            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-4">Contato</h2>
              <p className="text-gray-400 leading-relaxed">
                Para dúvidas sobre nossa política de cookies, entre em contato: privacidade@ecommind.com.br
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
