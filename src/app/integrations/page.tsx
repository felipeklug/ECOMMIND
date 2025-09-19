import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Integrações - ECOMMIND',
  description: 'Conecte sua loja com os principais marketplaces e ferramentas do e-commerce brasileiro.',
}

const integrations = [
  { name: 'Bling ERP', status: 'Disponível', logo: '🔗' },
  { name: 'Mercado Livre', status: 'Disponível', logo: '🛒' },
  { name: 'Shopee', status: 'Disponível', logo: '🛍️' },
  { name: 'WhatsApp Business', status: 'Disponível', logo: '💬' },
  { name: 'Amazon', status: 'Em breve', logo: '📦' },
  { name: 'Magazine Luiza', status: 'Em breve', logo: '🏪' },
  { name: 'Americanas', status: 'Em breve', logo: '🛒' },
  { name: 'Casas Bahia', status: 'Em breve', logo: '🏠' },
]

export default function IntegrationsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-slate-950">
      <div className="container mx-auto px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-5xl font-black text-white mb-8">Integrações</h1>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Conecte sua loja com os principais marketplaces e ferramentas do e-commerce brasileiro. 
              Centralize tudo em uma única plataforma.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {integrations.map((integration, index) => (
              <div key={index} className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-6 text-center hover:bg-black/60 transition-all duration-300">
                <div className="text-4xl mb-4">{integration.logo}</div>
                <h3 className="text-lg font-bold text-white mb-2">{integration.name}</h3>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                  integration.status === 'Disponível' 
                    ? 'bg-green-500/20 text-green-400' 
                    : 'bg-yellow-500/20 text-yellow-400'
                }`}>
                  {integration.status}
                </span>
              </div>
            ))}
          </div>

          <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 mb-8">
            <h2 className="text-3xl font-bold text-white mb-6">Como Funcionam as Integrações</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🔌</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Conexão Simples</h3>
                <p className="text-gray-400">Configure em poucos cliques através de APIs oficiais e seguras</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🔄</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Sincronização Automática</h3>
                <p className="text-gray-400">Produtos, pedidos e estoque sincronizados em tempo real</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">📊</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Gestão Unificada</h3>
                <p className="text-gray-400">Controle tudo em um só lugar com relatórios consolidados</p>
              </div>
            </div>
          </div>

          <div className="text-center">
            <h2 className="text-3xl font-bold text-white mb-6">Precisa de uma integração específica?</h2>
            <p className="text-gray-400 mb-8">
              Nossa equipe pode desenvolver integrações customizadas para atender suas necessidades específicas.
            </p>
            <a
              href="/contact"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:shadow-lg transition-all duration-300"
            >
              Solicitar Integração
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
